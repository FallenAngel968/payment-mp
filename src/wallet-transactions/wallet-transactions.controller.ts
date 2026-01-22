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
  Query,
} from '@nestjs/common';
import { WalletTransactionsService } from './wallet-transactions.service';
import {
  CreateSPEIPurchaseDto,
  CreateWalletTransactionDto,
} from './dto/create-wallet-transaction.dto';
import { UpdateWalletTransactionDto } from './dto/update-wallet-transaction.dto';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';

@UseInterceptors(IsAuthInterceptor)
@Controller('wallet-transactions')
export class WalletTransactionsController {
  constructor(
    private readonly walletTransactionsService: WalletTransactionsService,
  ) {}

  @Post()
  create(
    @Body() createWalletTransactionDto: CreateWalletTransactionDto,
    @Req() req,
  ) {
    const { organizacion, id } = req.user;
    return this.walletTransactionsService.coinPurchaseByStripe(
      createWalletTransactionDto,
      organizacion,
      id,
    );
  }

  @Post('/spei')
  createBySPEI(
    @Body() createSPEITransactionDto: CreateSPEIPurchaseDto,
    @Req() req,
  ) {
    const { organizacion, id } = req.user;
    return this.walletTransactionsService.coinPurchaseBySPEI(
      createSPEITransactionDto,
      organizacion,
      id,
    );
  }

  @Get()
  findAll(@Req() req) {
    const { organizacion } = req.user;
    return this.walletTransactionsService.findAll(organizacion);
  }

  @Get('/by-period')
  findByPeriod(
    @Query('month') month: number,
    @Query('year') year: number,
    @Query('orgId') orgId: number,
    @Req() req,
  ) {
    const { organizacion } = req.user;
    orgId = orgId || organizacion;
    return this.walletTransactionsService.findByPeriod(month, year, orgId);
  }

  @Get(':transactionId')
  findOne(@Param('transactionId') transactionId: string, @Req() req) {
    const { organizacion } = req.user;
    return this.walletTransactionsService.findOne(+transactionId, organizacion);
  }

  @Patch(':transactionId')
  updateSPEIPayment(
    @Param('transactionId') transactionId: string,
    @Body() updateWalletTransactionDto: UpdateWalletTransactionDto,
  ) {
    return this.walletTransactionsService.updateSPEIPayment(
      +transactionId,
      updateWalletTransactionDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.walletTransactionsService.remove(+id);
  }
}
