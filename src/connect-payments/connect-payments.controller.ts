import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Redirect,
  Req,
  Res,
} from '@nestjs/common';
import { ConnectPaymentsService } from './connect-payments.service';
import { MakePaymentDto } from 'src/stripe_accounts/dto/create-stripe-account.dto';

@Controller('connect-payments')
export class ConnectPaymentsController {
  constructor(
    private readonly connectPaymentsService: ConnectPaymentsService,
  ) {}

  @Post()
  makePayment(@Req() req, @Body() body: MakePaymentDto) {
    const { idPreloadedFile, phone } = body;

    return this.connectPaymentsService.makePayment(idPreloadedFile, phone);
  }

  @Get('/payment-success/:paymentId')
  paymentSuccess(
    @Req() req,
    @Param('paymentId') paymentId: number,
    @Res() res,
  ) {
    this.connectPaymentsService.paymentCompleted(paymentId);
    res.sendFile(
      'paymentSuccess.html',
      { root: './src/views' },
      function (err) {
        if (err) {
          console.log('error---->', err);
        } else {
          console.log('Sent: enviado correctamente');
        }
      },
    );
  }

  @Get('/payment-canceled')
  paymentCanceled(@Req() req) {
    console.log('req', req);
    // return this.connectPaymentsService.makePayment(productId, contactId);
  }
}
