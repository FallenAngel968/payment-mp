import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req
} from '@nestjs/common';
import { EComeerceOrdersService } from './e-comeerce-orders.service';
import { CreateOrderDto } from './dto/CreateOrderDto';

@Controller('e-commerce-vsl/admin-orders')
export class EComeerceOrdersVSLController {
  constructor(
    private readonly eComeerceOrdersService: EComeerceOrdersService,
  ) { }
  @Post('create')
  async createOrder(
    @Body() data: CreateOrderDto,
  ) {
    const user = await this.eComeerceOrdersService.searchUser();
    const order = await this.eComeerceOrdersService.createOrder(data, user.id);
    return await this.eComeerceOrdersService.getOrder(order.order.id);
  }
}
