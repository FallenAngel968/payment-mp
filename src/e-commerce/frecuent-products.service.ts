import { HttpException, Injectable, Logger } from '@nestjs/common';
import Category from 'src/databases/sequelize/modelsDigybot/Category';
import PreloadedFile from 'src/databases/sequelize/modelsDigybot/PreloadedFile';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductPrice from 'src/databases/sequelize/modelsDigybot/ProductPrices';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import {
  AddProductsDto,
  FrecuentProductsDto,
  NewOrderDto,
} from './dto/orders.dto';
import * as crypto from 'crypto';
import ShoppingStatus from 'src/databases/sequelize/modelsDigybot/ShoppingStatus';
import Whatsapp from 'src/databases/sequelize/modelsDigybot/Whatsapp';
import Ticket from 'src/databases/sequelize/modelsDigybot/Ticket';
import { Organizacion } from 'src/databases/sequelize/modelsDigybot/Organizacion';
import { Op } from 'sequelize';
import ShoppingProducts from 'src/databases/sequelize/modelsDigybot/ShoppingProducts';
import { UpdatedAt } from 'sequelize-typescript';
import { MessagesDigybotApiService } from 'src/shared/digybot/messages-digybot-api.service';
import Setting from 'src/databases/sequelize/modelsDigybot/Setting';
import * as moment from 'moment-timezone';
import { ShoppingFrecuentProducts } from 'src/databases/sequelize/modelsDigybot/ShoppingFrecuentProducts';

@Injectable()
export class FrecuentProductsService {
  private readonly logger = new Logger(FrecuentProductsService.name);

  constructor() {}

  async hasFrecuentProducts(contactId: number, currencyId = 2) {
    const { rows: products, count } =
      await ShoppingFrecuentProducts.findAndCountAll({
        limit: 3,
        where: { contactId },
        include: [
          {
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'description'],
            include: [
              {
                model: ProductPrice,
                as: 'prices',
                attributes: ['price'],
                where: { currencyId: currencyId },
                required: true,
              },
            ],
          },
        ],
        order: [['quantity', 'DESC']],
      });

    let message = '';
    let totalPrice = 0;
    for (const frecuentProduct of products) {
      message += `\n🛒*Producto:* ${frecuentProduct.product.name}\n📝 *Descripción:* ${frecuentProduct.product.description}\n🔢 *Cantidad:* 1\n💲 *Precio:* $${frecuentProduct.product.prices[0].price} \n`;
      totalPrice += frecuentProduct.product.prices[0].price;
    }
    message += `\n💰 *Total:* $${totalPrice}`;

    return { products, count, message };
  }

  async getFrecuentProducts(contactId: number) {
    const products = await ShoppingFrecuentProducts.findAll({
      where: { contactId },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });

    return products;
  }

  async saveFrecuentProducts(productsDto: FrecuentProductsDto) {
    for (const product of productsDto.products) {
      console.log('product', product);
      const existingProduct = await ShoppingFrecuentProducts.findOne({
        where: {
          contactId: productsDto.contactId,
          productId: product.productId,
        },
      });

      console.log('existingProduct', existingProduct);

      if (existingProduct) {
        console.log('if');
        existingProduct.quantity += product.quantity;
        await existingProduct.save();
      } else {
        console.log('else');
        try {
          console.log('else', productsDto.contactId);
          console.log('else', product.productId);
          console.log('else', product.quantity);
          await ShoppingFrecuentProducts.create({
            contactId: productsDto.contactId,
            productId: product.productId,
            quantity: product.quantity,
          });
        } catch (error) {
          console.log('error', error);
        }
      }
    }

    return { message: 'Products added' };
  }
}
