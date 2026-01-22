import { HttpException, Injectable, Logger } from '@nestjs/common';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import { Organizacion } from 'src/databases/sequelize/modelsDigybot/Organizacion';
import PreloadedFile from 'src/databases/sequelize/modelsDigybot/PreloadedFile';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductPayments from 'src/databases/sequelize/modelsDigybot/ProductPayments';
import ProductPrice from 'src/databases/sequelize/modelsDigybot/ProductPrices';
import StripeAccounts from 'src/databases/sequelize/modelsDigybot/StripeAccounts';
import StripeCommissions from 'src/databases/sequelize/modelsDigybot/StripeCommisions';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
const Stripe = require('stripe');

@Injectable()
export class ConnectPaymentsService {
  private readonly logger = new Logger(ConnectPaymentsService.name);

  async makePayment(fileId: number, phone: string) {
    if (isNaN(fileId)) {
      throw new HttpException('idPreloadedFile must be a number', 400);
    }

    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

    console.log('idPreloadedFile', fileId, 'phone', phone);
    const product = await Product.findOne({
      where: { fileId },
      include: [
        {
          model: ProductPrice,
          as: 'prices',
          include: [
            {
              model: SuscriptionCurrencies,
              as: 'currency',
            },
          ],
        },
        {
          model: Organizacion,
          as: 'organizacion',
          include: [
            {
              model: StripeAccounts,
              as: 'stripeAccount',
              // include: [{
              //     model: SuscriptionCurrencies,
              //     as: 'currency'
              // }]
            },
          ],
        },
        {
          model: PreloadedFile,
          as: 'preloadedFile',
        },
      ],
    });
    // console.log("prod", product?.organizacion?.stripeAccount)
    console.log('product', product.prices);

    if (!product?.organizacion?.stripeAccount) {
      throw new HttpException('Account not found', 404);
    }

    const productPrice = product.prices.find(
      (price) =>
        price.currencyId == product?.organizacion?.stripeAccount?.currencyId,
    )
      ? product.prices.find(
          (price) =>
            price.currencyId ==
            product?.organizacion?.stripeAccount?.currencyId,
        )
      : product.prices[0];

    const contact = await Contact.findOne({
      where: { number: phone, organizacionId: product?.organizacion?.id },
    });

    console.log('currency', productPrice.currencyId);
    const currencyDB = await SuscriptionCurrencies.findOne({
      where: { id: productPrice.currencyId },
    });
    // console.log("currency---->", currencyDB)

    if (!currencyDB) {
      throw new HttpException('Currency not found', 404);
    }

    const commision = await StripeCommissions.findOne({
      where: { currencyId: product?.organizacion?.stripeAccount?.currencyId },
    });
    const percentCommission =
      productPrice.currencyId ==
      product?.organizacion?.stripeAccount?.currencyId
        ? commision.percentCommission / 100
        : (commision.percentCommission +
            commision.aditionalCurrencyCommission) /
          100;

    const price =
      productPrice.price +
      (productPrice.price * product?.organizacion.stripeAccount.comissionRate) /
        100;

    const fixedComissionConversion =
      product?.organizacion?.stripeAccount?.currencyId == 1
        ? currencyDB.dollarExchangeRate
        : currencyDB.mexicanPesosExchangeRate;

    console.log('conversionConversion--->', fixedComissionConversion);

    let stripeComision =
      price * percentCommission +
      commision.fixedCommission / fixedComissionConversion;
    stripeComision =
      stripeComision + (stripeComision * commision.taxCommission) / 100;
    stripeComision = Math.round((stripeComision + Number.EPSILON) * 100) / 100;

    console.log('price', price);
    console.log('sc', stripeComision);

    const stripe_product = {
      name: product.name,
      default_price_data: {
        currency: productPrice.currency.currencyISO.toLowerCase(),
        unit_amount: Math.round((price + stripeComision) * 1000) / 10,
      },
    };

    if (product.description) {
      stripe_product['description'] = product.description;
    }

    if (product.preloadedFile) {
      stripe_product['images'] = [product.preloadedFile.url];
    }
    const stripeProduct = await stripe.products.create(stripe_product);

    const payment = await ProductPayments.create({
      contactId: contact.id,
      accountId: product?.organizacion.stripeAccount.id,
      productId: product.id,
      price: price + stripeComision,
      comission: product?.organizacion.stripeAccount.comissionRate,
      currencyId: currencyDB.id,
      status: 'created',
      organizationId: product?.organizacion?.id,
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price: stripeProduct.default_price,
          quantity: 1,
        },
      ],
      // payment_intent_data: {
      //     application_fee_amount: Math.round(((productPrice.price * product?.organizacion.stripeAccount.comissionRate / 100) + stripeComision) * 1000) / 10,
      //     transfer_data: {
      //         destination: product?.organizacion?.stripeAccount.accountId,
      //     },
      // },
      success_url: `${process.env.BACKEND_DNS}connect-payments/payment-success/${payment.id}`,
      cancel_url: `${process.env.BACKEND_DNS}connect-payments/payment-canceled`,
    });

    return {
      currencyId: currencyDB.id,
      price: session.amount_total / 100,
      url: session.url,
      currency: productPrice.currency.currencyISO.toLowerCase(),
    };
  }

  async paymentCompleted(paymentId: number) {
    if (isNaN(paymentId)) {
      throw new HttpException('paymentId must be a number', 400);
    }

    console.log('paymentId', paymentId);

    const payment = await ProductPayments.update(
      {
        status: 'paid',
      },
      {
        where: { id: paymentId },
      },
    );

    return true;
  }
}
