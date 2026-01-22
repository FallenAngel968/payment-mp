import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { EComeerceOrdersService } from './e-comeerce-orders.service';
import { GetOrdersDto } from './dto/GetOrdersDto';
import { UpdateOrderDto } from './dto/UpdateOrderDto';
import { CreateOrderDto } from './dto/CreateOrderDto';
import { RequestWithUserAndSettings } from 'src/requestTypes';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';
import ListAccountsService from 'src/DataServices/ListAccountsService';

@UseInterceptors(IsAuthInterceptor)
@Controller('e-commerce/admin-orders')
export class EComeerceOrdersController {
  constructor(
    private readonly eComeerceOrdersService: EComeerceOrdersService,
  ) {}


  @Post('payments/get')
  getPayments(
   @Req() req: RequestWithUserAndSettings,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Body()
    body?: {
      status: string[];
      nameAccount: string;
      userIdCreated: number[];
      idList: number;
    },
  ) {
    console.log(body);
    return this.eComeerceOrdersService.getPayments(
      req.user.organizacion,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 50,
      body?.status,
      body?.nameAccount,
      startDate,
      endDate,
      body?.userIdCreated,
      body?.idList,
    );

  }

  // CRUD methods orders eccomerce
  @Post('/org')
  async getOrders(
  @Req() req: RequestWithUserAndSettings,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Body()
    body?: {
      status: string[];
      nameAccount: string;
      userIdCreated: number[];
      idList: number;
    },
  ) {
    return await this.eComeerceOrdersService.getOrders(
      req.user.organizacion,
      page ? Number(page) : 1,
      pageSize ? Number(pageSize) : 50,
      body?.status,
      body?.nameAccount,
      startDate,
      endDate,
      body?.userIdCreated,
      body?.idList,
    );
  }

  // GET para obtener ordenes por ID de una cuenta
  @Get('account/:accountId')
  async getOrdersByAccountId(
    @Param('accountId') accountId: number,
    @Query() query: GetOrdersDto,
  ) {
    return await this.eComeerceOrdersService.getOrdersByAccountId(
      accountId,
      query,
    );
  }

  // GET para obtener pagos por ID de una cuentasubscriptions
  @Get('account/payments/:accountId')
  async getPaymentsByAccountId(
    @Param('accountId') accountId: number,
  ) {
    return await this.eComeerceOrdersService.getPaymentsByAccountId(accountId);
  }

  // GET para obtener suscripciones por ID de una cuenta
  @Get('account/subscriptions/:accountId')
  async getSubscriptionsByAccountId(
    @Param('accountId') accountId: number,
  ) {
    return await this.eComeerceOrdersService.getSubscriptionsByAccountId(
      accountId,
    );
  }

  // GET para obtener ordenes por ID de un contacto
  @Get('contact/:contactId')
  async getOrdersByContactId(
    @Param('contactId') contactId: number,
    @Query() query: GetOrdersDto,
  ) {
    return await this.eComeerceOrdersService.getOrdersByContactId(
      contactId,
      query,
    );
  }

  // POST para crear una nueva orden
  @Post('create')
  async createOrder(
    @Body() data: CreateOrderDto,
    @Req() req: RequestWithUserAndSettings,
  ) {
    const userId = req.user.id;
    return await this.eComeerceOrdersService.createOrder(data, +userId);
  }

  // Get para obtener los estatus disponibles
  @Get('status')
  async getStatus() {
    return await this.eComeerceOrdersService.getStatus();
  }

  // PUT para actualizar el estatus de una orden
  @Put('order/:orderId')
  async updateOrder(
    @Body() data: UpdateOrderDto,
    @Param('orderId') orderId: string,
  ) {
    return await this.eComeerceOrdersService.updateOrder(data, Number(orderId));
  }

  // Get para obtener los productos de una orden
  @Get('order/:orderId')
  async getOrder(@Param('orderId') orderId: string) {
    return await this.eComeerceOrdersService.getOrder(Number(orderId));
  }

   // Get para obtener los productos de una orden
  @Get('payments/monthly-report')
  async getMonthlyReport(@Param('orderId') orderId: number, @Req() req: RequestWithUserAndSettings) {
    return await this.eComeerceOrdersService.getMonthlyReport(req.user.organizacion);
  }

  // Get para obtener los ingresos por agente en un rango de fechas
  @Get('payments/agents-report')
  async getPaymentsByAgent(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Req() req: RequestWithUserAndSettings
  ) {
    return await this.eComeerceOrdersService.getPaymentsByAgent(
      req.user.organizacion,
      startDate,
      endDate
    );
  }

  // Get para obtener los ingresos por método de pago en un rango de fechas
  @Get('payments/methods-report')
  async getPaymentsByMethod(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Req() req: RequestWithUserAndSettings
  ) {
    return await this.eComeerceOrdersService.getPaymentsByMethod(
      req.user.organizacion,
      startDate,
      endDate
    );
  }

  // Get para obtener el MMR (Monthly Recurring Revenue)
  @Get('payments/mmr-report')
  async getMMR(@Req() req: RequestWithUserAndSettings) {
    return await this.eComeerceOrdersService.getSubscriptionRevenueByMonth(req.user.organizacion);
  }

  // Get para obtener la distribución de estados de pedidos
  @Get('payments/orders-distribution-report')
  async getOrderStatusDistribution(@Req() req: RequestWithUserAndSettings) {
    return await this.eComeerceOrdersService.getOrderStatusDistribution(req.user.organizacion);
  }

  // Get para obtener estadísticas del dashboard
  @Get('payments/dashboard-stats-report')
  async getDashboardStats(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Req() req: RequestWithUserAndSettings
  ) {
    return await this.eComeerceOrdersService.getDashboardStats(req.user.organizacion, startDate, endDate);
  }
}
