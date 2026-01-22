import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import { ShoppingPaymentsService } from './shopping-payments.service';
import { CreateShoppingPaymentDto } from './dto/CreateShoppingPaymentDto';
import { UpdateShoppingPaymentDto } from './dto/UpdateShoppingPaymentDto';
import { GetShoppingPaymentsDto } from './dto/GetShoppingPaymentsDto';

@Controller('shopping-payments')
export class ShoppingPaymentsController {
  constructor(
    private readonly shoppingPaymentsService: ShoppingPaymentsService,
  ) {}

  // POST - Crear un nuevo pago
  @Post()
  async createPayment(@Body() data: CreateShoppingPaymentDto) {
    return await this.shoppingPaymentsService.createPayment(data);
  }

  // GET - Obtener pagos con filtros
  @Get()
  async getPayments(@Query() filters: GetShoppingPaymentsDto) {
    return await this.shoppingPaymentsService.getPayments(filters);
  }

  // GET - Obtener un pago por ID
  @Get(':paymentId')
  async getPaymentById(@Param('paymentId') paymentId: number) {
    return await this.shoppingPaymentsService.getPaymentById(paymentId);
  }

  // PUT - Actualizar un pago
  @Put(':paymentId')
  async updatePayment(
    @Param('paymentId') paymentId: number,
    @Body() data: UpdateShoppingPaymentDto,
  ) {
    return await this.shoppingPaymentsService.updatePayment(paymentId, data);
  }

  // DELETE - Eliminar un pago
  @Delete(':paymentId')
  async deletePayment(@Param('paymentId') paymentId: number) {
    return await this.shoppingPaymentsService.deletePayment(paymentId);
  }

  // GET - Obtener pagos por orden específica
  @Get('order/:orderId')
  async getPaymentsByOrderId(@Param('orderId') orderId: string) {
    return await this.shoppingPaymentsService.getPaymentsByOrderId(orderId);
  }

  // GET - Obtener estadísticas de pagos
  @Get('stats/summary')
  async getPaymentStats() {
    return await this.shoppingPaymentsService.getPaymentStats();
  }

  @Get('preset/:paymentId')
  async presetPaymentById(@Param('paymentId') paymentId: number) {
    return await this.shoppingPaymentsService.presetPaymentById(paymentId);
  }

  // GET - Obtener estadísticas de pagos
  @Post('load-preset')
  async loadFilePreset(@Res() res: any, @Body() body: { key: string }) {
    try {
      const pdfBuffer = await this.shoppingPaymentsService.loadFilePreset(
        body.key,
      );
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="documento.pdf"');
      res.send(pdfBuffer.buffer);
    } catch (error) {
      console.error('Error al enviar PDF:', error);
      res.status(500).send('Error al descargar el PDF');
    }
  }

  // GET - Obtener estadísticas de pagos
  @Post('cb-products/paquetes')
  async getPaquetesCb(@Body() body: { key: string }) {
    try {
      const productos = await this.shoppingPaymentsService.getPaquetesCb();
      return productos;
    } catch (error) {
      return { error: 'Error al obtener los paquetes' };
    }
  }

  @Get('presets-pdf/presets/:id')
  async getAllPresetsPdf(@Param('id') orgId: number) {
    try {
      const productos = await this.shoppingPaymentsService.getAllPresetsPdf(
        orgId,
      );
      return productos;
    } catch (error) {
      return { error: 'Error al obtener los paquetes' };
    }
  }

  @Post('presets-pdf/save')
  async savePresetsPdf(
    @Body()
    body: {
      organizacionId: number;
      name: string;
      elements: object;
      pdfPreset: object;
      idSourceInformation: number;
      dataSource: object;
    },
  ) {
    try {
      const productos = await this.shoppingPaymentsService.savePresetPdf(body);
      return productos;
    } catch (error) {
      return { error: 'Error al guardar el preset PDF' };
    }
  }

  @Put('presets-pdf/update')
  async updatePresetPdf(
    @Body()
    body: {
      id: number;
      organizacionId: number;
      name: string;
      elements: object;
      pdfPreset: object;
      idSourceInformation: number;
      dataSource: object;
    },
  ) {
    try {
      const productos = await this.shoppingPaymentsService.updatePresetPdf(
        body,
      );
      return productos;
    } catch (error) {
      return { error: 'Error al guardar el preset PDF' };
    }
  }

  @Delete('presets-pdf/delete/:id/:orgId')
  async deletePresetPdf(
    @Param('id') id: number,
    @Param('orgId') orgId: number,
  ) {
    try {
      const result = await this.shoppingPaymentsService.deletePresetPdf(
        id,
        orgId,
      );
      return result;
    } catch (error) {
      return { error: 'Error al eliminar el preset PDF' };
    }
  }
}
