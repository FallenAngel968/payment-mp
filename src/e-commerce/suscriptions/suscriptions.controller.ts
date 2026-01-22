import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UseInterceptors } from '@nestjs/common';
import { SuscriptionsService } from './suscriptions.service';
import { CreateSuscriptionDto } from './dto/create-suscription.dto';
import { UpdateSuscriptionDto } from './dto/update-suscription.dto';
import { RequestWithUserAndSettings } from 'src/requestTypes';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';

@UseInterceptors(IsAuthInterceptor)
@Controller('e-commerce/suscriptions')
export class SuscriptionsController {
  constructor(private readonly suscriptionsService: SuscriptionsService) {}

 // CRUD methods orders eccomerce
   @Post('')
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
     return await this.suscriptionsService.getSubscriptions(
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

   @Get('details/:subscriptionId')
   async getSubscriptionById(
     @Param('subscriptionId') subscriptionId: number,
   ) {
     return await this.suscriptionsService.getSubscriptionById(subscriptionId);
   }

   @Patch('extend/:subscriptionId/:paymentMethod')
   async extendSubscription(
     @Param('subscriptionId') subscriptionId: number,
     @Req() req: RequestWithUserAndSettings,
     @Param('paymentMethod') paymentMethod: string
   ) {
     return await this.suscriptionsService.extendSubscription(subscriptionId, 
      req.user.organizacion,parseInt(req.user.id),paymentMethod);
   }

   @Patch('update-status/:subscriptionId/:status')
   async updateSubscriptionStatus(
     @Param('subscriptionId') subscriptionId: number,
     @Param('status') status: "incomplete" | "incomplete_expired" | "trialing" | "active" | "past_due" | "canceled" | "unpaid"
   ) {
     return await this.suscriptionsService.updateSubscriptionStatus(subscriptionId, status);
   }


}

