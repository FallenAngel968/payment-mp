import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  Req,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { MercadoPagoDigybotService } from './mercado-pago-digybot.service';
import { CreateMercadoPagoCredentialDto } from './dto/create-mercado-pago-credential.dto';
import { UpdateMercadoPagoCredentialDto } from './dto/update-mercado-pago-credential.dto';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';
import { RequestWithUserAndSettings } from 'src/requestTypes';
import { MercadoPagoDigybotConnectionService } from './mercado-pago-digybot-connection/mercado-pago-digybot-connection.service';

@UseInterceptors(IsAuthInterceptor)
@Controller('mercado-pago-digybot')
export class MercadoPagoDigybotController {
  constructor(
    private readonly mercadoPagoDigybotService: MercadoPagoDigybotService,
    private readonly mercadoPagoConnectionService: MercadoPagoDigybotConnectionService,
  ) {}

  //#region CRUD Endpoints para credenciales de Mercado Pago
  // Crear credenciales de Mercado Pago
  @Post('credentials')
  async createCredentials(
    @Body() createMercadoPagoCredentialDto: CreateMercadoPagoCredentialDto,
    @Req() req,
  ) {
    const { id, organizacion, profile } = req.user;
    createMercadoPagoCredentialDto.organizationId = organizacion;

    return this.mercadoPagoConnectionService.create(createMercadoPagoCredentialDto);
  }

  // Obtener una credencial de Mercado Pago por ID
  @Get('credentials/:id')
  async findOneCredential(@Param('id', ParseIntPipe) id: number) {
    return this.mercadoPagoConnectionService.findOne(id);
  }

  // Actualizar credenciales de Mercado Pago por ID
  @Put('credentials/:id')
  async updateCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMercadoPagoCredentialDto: UpdateMercadoPagoCredentialDto,
  ) {
    return this.mercadoPagoConnectionService.update(
      id,
      updateMercadoPagoCredentialDto,
    );
  }

  // Eliminar credenciales de Mercado Pago por ID
  @Delete('credentials/:id')
  async removeCredentials(@Param('id', ParseIntPipe) id: number) {
    await this.mercadoPagoConnectionService.remove(id);
    return { message: 'Credenciales de Mercado Pago eliminadas correctamente' };
  }

  // Listar credenciales de Mercado Pago por organizationId
  @Get('credentials')
  async findByOrganization(@Req() req: RequestWithUserAndSettings) {
    const organizationId = req.user.organizacion;

    return this.mercadoPagoConnectionService.findByOrganization(
      organizationId,
    );
  }
  //#endregion

  @Post('create-checkout-link')
  async createCheckoutLink(
    @Req() req: RequestWithUserAndSettings,
    @Body()
    data: {
      order: {
        id: number;
        total: number;
        contactId: number;
        contact: {
          name: string;
          email: string;
          phone: string;
        };
      };
      products: Array<{
        id: number;
        productId: number;
        quantity: number;
        price: string;
        currency: string;
        billingType: 'puntual' | 'recurrente';
        interval?: 'day' | 'week' | 'month' | 'year';
        product: {
          name: string;
          description: string;
        };
      }>;
    },
  ): Promise<any> {
    const orgId = req.user.organizacion;

    const cleanedPhone = data.order.contact.phone.replace(/\+|\s/g, '');

    const payload = {
      order: {
        ...data.order,
        contact: { ...data.order.contact, phone: cleanedPhone },
        orgId,
      },
      products: data.products,
    };

    const response = await this.mercadoPagoDigybotService.createCheckoutLinkFromOrder(
      payload,
    );

    return response;
  }
}
