import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  Query,
} from '@nestjs/common';
import { WalletProductsService } from './wallet-products.service';
import { CreateWalletProductDto } from './dto/create-wallet-product.dto';
import { UpdateWalletProductDto } from './dto/update-wallet-product.dto';

// @UseInterceptors(IsAuthInterceptor)
@Controller('wallet-products')
export class WalletProductsController {
  constructor(private readonly walletProductsService: WalletProductsService) {}

  @Post()
  create(@Body() createWalletProductDto: CreateWalletProductDto) {
    return this.walletProductsService.create(createWalletProductDto);
  }

  @Get()
  findAll() {
    return this.walletProductsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.walletProductsService.findOne(+id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateWalletProductDto: UpdateWalletProductDto,
  ) {
    return this.walletProductsService.update(+id, updateWalletProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.walletProductsService.remove(+id);
  }

  @Get('/coins-equivalence/:currencyId')
  findCoinPrice(@Param('currencyId') currencyId: number) {
    return this.walletProductsService.findCoinPrice(+currencyId);
  }
}
