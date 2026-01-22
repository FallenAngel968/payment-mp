import { Controller, Get, Param, Res } from '@nestjs/common';
import { WalletPaymentsService } from './wallet-payments.service';

@Controller('wallet-payments')
export class WalletPaymentsController {
  constructor(private readonly walletPaymentsService: WalletPaymentsService) {}

  @Get(':id')
  async paymentSuccess(@Param('id') id: string, @Res() res) {
    await this.walletPaymentsService.paymentSuccess(+id);
    res.sendFile(
      'coinPurchaseCompleted.html',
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
}
