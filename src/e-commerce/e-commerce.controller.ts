import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ECommerceService } from './e-commerce.service';
import {
  AddProductsDto,
  FrecuentProductsDto,
  NewOrderDto,
} from './dto/orders.dto';
import { FrecuentProductsService } from './frecuent-products.service';

@Controller('e-commerce')
export class ECommerceController {
  constructor(
    private readonly eCommerceService: ECommerceService,
    private readonly frecuentProductsService: FrecuentProductsService,
  ) {}

  @Get('/categories/:organizationId')
  getCategories(@Req() req, @Param('organizationId') organizationId: number) {
    return this.eCommerceService.getCategories(organizationId);
  }

  @Get('/products/:categoryId')
  getProducts(
    @Req() req,
    @Param('categoryId') categoryId: number,
    @Query('currencyId') currencyId: number,
  ) {
    return this.eCommerceService.getProducts(categoryId, currencyId);
  }

  @Post('/orders')
  newShoppingOrder(@Body() newOrderDto: NewOrderDto) {
    return this.eCommerceService.newShoppingOrder(newOrderDto);
  }

  @Get('/pending-orders/:contactId')
  getPendingOrders(@Param('contactId') contactId: number) {
    return this.eCommerceService.getPendingOrders(contactId);
  }

  @Get('/orders/:orderId')
  getOrderDetails(@Param('orderId') orderId: number) {
    return this.eCommerceService.getOrderDetails(orderId);
  }

  @Delete('/orders/:orderId')
  cancelOrder(@Param('orderId') orderId: number) {
    return this.eCommerceService.cancelOrder(orderId);
  }

  @Post('/products')
  saveProducts(@Body() addProducts: AddProductsDto) {
    return this.eCommerceService.saveProducts(addProducts);
  }

  @Get('/orders-history/:contactId')
  getOrdersHistory(@Param('contactId') contactId: number) {
    return this.eCommerceService.getOrdersHistory(contactId);
  }

  @Get('/orders-history-bot/:contactId')
  getOrdersHistoryBot(
    @Param('contactId') contactId: number,
    @Query('page') page: number,
  ) {
    return this.eCommerceService.getOrdersHistoryBot(contactId, page);
  }

  @Get('/orders-bot/:orderId')
  getBotOrderDetails(@Param('orderId') orderId: number) {
    return this.eCommerceService.getBotOrderDetails(orderId);
  }

  @Post('/orders-edit-products')
  editProductsOrder(@Body() data: { orderId: string; products: any }) {
    return this.eCommerceService.editProductsOrder(data.orderId, data.products);
  }

  @Get('/frecuent-products/:contactId')
  getFrecuentProducts(@Param('contactId') contactId: number) {
    return this.frecuentProductsService.getFrecuentProducts(contactId);
  }

  @Get('/frecuent-products-bot/:contactId')
  hasFrecuentProducts(@Param('contactId') contactId: number) {
    return this.frecuentProductsService.hasFrecuentProducts(contactId);
  }
  @Post('/frecuent-products')
  saveFrecuentProducts(@Body() frecuentProductsDto: FrecuentProductsDto) {
    return this.frecuentProductsService.saveFrecuentProducts(
      frecuentProductsDto,
    );
  }

  @Get('/order-data/:orderId')
  getOrderCompleteDetails(@Param('orderId') orderId: number) {
    return this.eCommerceService.getOrderCompleteDetails(orderId);
  }

  @Get('/search-products/:orderId')
  searchProducts(
    @Param('orderId') orderId: number,
    @Query('searchParam') searchParam: string,
  ) {
    return this.eCommerceService.searchProducts(orderId, searchParam);
  }


  @Get('payments/analytics/:organizationId')
  getPaymentsAnalytics(
    @Param('organizationId') organizacionId: number,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    console.log(startDate,endDate);
    return this.eCommerceService.getPaymentsAnalytics(
      organizacionId,
      startDate || '2025-09-01', // valor por defecto
      endDate || '2025-09-12', // valor por defecto
    );
  }
}
