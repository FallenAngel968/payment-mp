import { Injectable } from '@nestjs/common';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductVariants from 'src/databases/sequelize/modelsDigybot/ProductVariants';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import MercadoPagoCredential from 'src/databases/sequelize/modelsDigybot/MercadoPagoCredential';
import { MercadoPagoConfig, Preference } from 'mercadopago';


@Injectable()
export class MercadoPagoDigybotService {
  // ✅ Tokens actualizados - 26/01/2026
  private readonly MERCADO_PAGO_TEST_TOKEN =
    'APP_USR-1603678174795679-012118-aba3302861b8b972dd2039027fafe1a1-2570115897';
  private readonly MERCADO_PAGO_TEST_PUBLIC_KEY =
    'APP_USR-5fb5658d-3298-4f3b-82e8-37b5ef0f149f';

  private client: MercadoPagoConfig;

  constructor() {
    this.client = new MercadoPagoConfig({
      accessToken: this.MERCADO_PAGO_TEST_TOKEN,
    });
  }

  async getAccessToken(organizationId: number): Promise<string> {
    // TODO: TESTING - Cambiar para buscar en BD cuando tengas credenciales reales
    return this.MERCADO_PAGO_TEST_TOKEN;
  }

  async getPublicKey(organizationId: number): Promise<string> {
    // TODO: TESTING - Cambiar para buscar en BD cuando tengas credenciales reales
    return this.MERCADO_PAGO_TEST_PUBLIC_KEY;
  }

  async createCheckoutLink(
    accessToken: string,
    preferences: any,
  ): Promise<any> {
    const client = new MercadoPagoConfig({
      accessToken: accessToken,
    });

    const preference = new Preference(client);
    return await preference.create({ body: preferences });
  }

  async createCheckoutLinkFromOrder(data: { 
    order: {
      id: number;
      total: number;
      orgId: number;
      contactId: number;
      contact: {
        name: string;
        email: string;
        phone: string;
      };
    };
    products: Array<{
      id: number;
      productId: number;
      quantity: number;
      price: string;
      currency: string;
      billingType: 'puntual' | 'recurrente';
      interval?: 'day' | 'week' | 'month' | 'year';
      product: {
        name: string;
        description: string;
      };
      variantGroupId?: string;
      variantValue?: string;
    }>;
  }): Promise<{
    checkoutUrl: string;
    contactName: string;
    contactEmail: string;
    contactId: number;
    orgId: number;
    orderId: number;
    mercadoPagoPreferenceId: string;
    products: Array<{
      name: string;
      description: string;
      quantity: number;
      price: string;
      currency: string;
      billingType: 'puntual' | 'recurrente';
      interval?: 'day' | 'week' | 'month' | 'year';
    }>;
  }> {
    const accessToken = await this.getAccessToken(data.order.orgId);

    // Construir items para Mercado Pago
    const items = [];

    for (const product of data.products) {
      items.push({
        id: `product-${product.productId}`,
        title: product.product.name,
        description: product.product.description,
        quantity: product.quantity,
        currency_id: product.currency.toUpperCase(),
        unit_price: parseFloat(product.price),
      });
    }

    // Crear preferencia de pago
    const preferences = {
      items: items,
      payer: {
        name: data.order.contact.name,
        email: data.order.contact.email,
        phone: {
          number: data.order.contact.phone,
        },
      },
      back_urls: {
        success: `${process.env.FRONTEND_DNS}payment-success`,
        failure: `${process.env.FRONTEND_DNS}payment-failure`,
        pending: `${process.env.FRONTEND_DNS}payment-pending`,
      },
      auto_return: 'approved',
      external_reference: `order-${data.order.id}`,
      metadata: {
        orderId: data.order.id,
        organizationId: data.order.orgId,
        contactId: data.order.contactId,
      },
    };

    const result = await this.createCheckoutLink(accessToken, preferences);

    return {
      checkoutUrl: result.body?.init_point || result.init_point,
      contactName: data.order.contact.name,
      contactEmail: data.order.contact.email,
      contactId: data.order.contactId,
      orgId: data.order.orgId,
      orderId: data.order.id,
      mercadoPagoPreferenceId: result.body?.id || result.id,
      products: data.products.map((p) => ({
        name: p.product.name,
        description: p.product.description,
        quantity: p.quantity,
        price: p.price,
        currency: p.currency,
        billingType: p.billingType,
        interval: p.interval,
      })),
    };
  }

  async getPreferenceInfo(preferenceId: string, accessToken: string): Promise<any> {
    const client = new MercadoPagoConfig({
      accessToken: accessToken,
    });

    const preference = new Preference(client);
    return await preference.get({ id: preferenceId } as any);

  }
}
