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
import { StripeDigybotService } from './stripe-digybot.service';
import { CreateStripeCredentialDto } from './dto/create-stripe-credential.dto';
import { UpdateStripeCredentialDto } from './dto/update-stripe-credential.dto';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';
import { RequestWithUserAndSettings } from 'src/requestTypes';
import { StripeDigybotConectionService } from './stripe-digybot-conection/stripe-digybot-conection.service';

@UseInterceptors(IsAuthInterceptor)
@Controller('stripe-digybot')
export class StripeDigybotController {
  constructor(
    private readonly stripeDigybotService: StripeDigybotService,
    private readonly stripeDigybotConectionService: StripeDigybotConectionService,
  ) {}

  //#region CRUD Endpoints para credenciales de Stripe
  // Crear credenciales de Stripe
  @Post('credentials')
  async createCredentials(
    @Body() createStripeCredentialDto: CreateStripeCredentialDto,
    @Req() req,
  ) {
    const { id, organizacion, profile } = req.user;
    createStripeCredentialDto.organizationId = organizacion;

    return this.stripeDigybotConectionService.create(createStripeCredentialDto);
  }

  // Obtener una credencial de Stripe por ID
  @Get('credentials/:id')
  async findOneCredential(@Param('id', ParseIntPipe) id: number) {
    return this.stripeDigybotConectionService.findOne(id);
  }

  // Actualizar credenciales de Stripe por ID
  @Put('credentials/:id')
  async updateCredentials(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStripeCredentialDto: UpdateStripeCredentialDto,
  ) {
    return this.stripeDigybotConectionService.update(
      id,
      updateStripeCredentialDto,
    );
  }

  // Eliminar credenciales de Stripe por ID
  @Delete('credentials/:id')
  async removeCredentials(@Param('id', ParseIntPipe) id: number) {
    await this.stripeDigybotConectionService.remove(id);
    return { message: 'Credenciales de Stripe eliminadas correctamente' };
  }

  // Listar credenciales de stripe por organizationId
  @Get('credentials')
  async findByOrganization(@Req() req: RequestWithUserAndSettings) {
    const organizationId = req.user.organizacion;
    return this.stripeDigybotConectionService.findByOrganization(
      organizationId,
    );
  }
  //#endregion

  @Post('create-payment-link')
  async createPaymentLink(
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
          phone: string; // Agregar el número de teléfono del contacto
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
    const orgId = req.user.organizacion; // Obtener orgId desde Req.user.organizacion
    const cleanedPhone = data.order.contact.phone.replace(/\+|\s/g, ''); // Limpiar el número de teléfono

    const payload = {
      order: {
        ...data.order,
        contact: { ...data.order.contact, phone: cleanedPhone },
        orgId,
      },
      products: data.products,
    };

    const response = await this.stripeDigybotService.createPaymentLinkFromOrder(
      payload,
    );

    return response;
  }
}
