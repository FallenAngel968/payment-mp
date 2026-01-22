import { HttpException, Injectable } from '@nestjs/common';
import { CreateWalletProductDto } from './dto/create-wallet-product.dto';
import { UpdateWalletProductDto } from './dto/update-wallet-product.dto';
import WalletProducts from 'src/databases/sequelize/modelsDigybot/WalletProducts';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import CoinsWalletEquivalences from 'src/databases/sequelize/modelsDigybot/CoinsWalletEquivalences';
const Stripe = require('stripe');

@Injectable()
export class WalletProductsService {
  async create(createWalletProductDto: CreateWalletProductDto) {
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    const currency = await SuscriptionCurrencies.findByPk(
      createWalletProductDto.currencyId,
    );

    const stripe_product = {
      name: createWalletProductDto.name,
      default_price_data: {
        currency: currency.currencyISO.toLowerCase(),
        unit_amount: Math.round(createWalletProductDto.amount * 1000) / 10,
      },
    };

    if (createWalletProductDto.description) {
      stripe_product['description'] = createWalletProductDto.description;
    }

    if (createWalletProductDto.imageUrl) {
      stripe_product['images'] = [createWalletProductDto.imageUrl];
    }
    const stripeProduct = await stripe.products.create(stripe_product);

    return await WalletProducts.create({
      name: createWalletProductDto.name,
      description: createWalletProductDto.description,
      imageUrl: createWalletProductDto.imageUrl,
      amount: createWalletProductDto.amount,
      currencyId: createWalletProductDto.currencyId,
      coins: createWalletProductDto.coins,
      discountId: createWalletProductDto.discountId,
      stripeProductId: stripeProduct.id,
      active: true,
    });
  }

  async findAll() {
    return await WalletProducts.findAll();
  }

  async findOne(id: number) {
    return await WalletProducts.findByPk(id);
  }

  async update(id: number, updateWalletProductDto: UpdateWalletProductDto) {
    return await WalletProducts.update(
      {
        amount: updateWalletProductDto.amount,
        currencyId: updateWalletProductDto.currencyId,
        coins: updateWalletProductDto.coins,
        discountId: updateWalletProductDto.discountId,
        active: updateWalletProductDto.active,
      },
      {
        where: { id },
      },
    );
  }

  async remove(id: number) {
    return await WalletProducts.destroy({ where: { id } });
  }

  async findCoinPrice(currencyId: number) {
    if (!currencyId) {
      throw new HttpException('currencyId must be a number', 400);
    }
    return await CoinsWalletEquivalences.findOne({
      where: { currencyId },
      attributes: ['price'],
    });
  }
}
