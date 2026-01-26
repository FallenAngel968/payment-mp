import { Injectable } from '@nestjs/common';
import { MercadoPagoConfig, Preference } from 'mercadopago';

@Injectable()
export class MercadoPagoTestService {
  // 🔑 Token de prueba hardcodeado
  private readonly TEST_ACCESS_TOKEN =
    'APP_USR-1603678174795679-012118-aba3302861b8b972dd2039027fafe1a1-2570115897';

  private client: MercadoPagoConfig;

  constructor() {
    this.client = new MercadoPagoConfig({
      accessToken: this.TEST_ACCESS_TOKEN,
    });
  }

  /**
   * Crear link de checkout simple para pruebas
   */
  async createSimpleCheckoutLink(data: {
    productName: string;
    productDescription: string;
    quantity: number;
    price: number;
    currency: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
  }): Promise<{
    checkoutUrl: string;
    preferenceId: string;
    product: any;
  }> {
    try {
      const preference = new Preference(this.client);

      const preferenceData = {
        items: [
          {
            id: `item-${Date.now()}`,
            title: data.productName,
            description: data.productDescription,
            quantity: data.quantity,
            currency_id: (data.currency ?? 'MXN').toUpperCase(),
            unit_price: data.price,
          },
        ],
        payer: {
          name: data.customerName,
          email: data.customerEmail,
          phone: {
            number: data.customerPhone,
          },
        },
        back_urls: {
          success: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-success`,
          failure: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-failure`,
          pending: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-pending`,
        },
        auto_return: 'approved',
        external_reference: `test-order-${Date.now()}`,
      };

      const result = await preference.create({ body: preferenceData });
      
      // Log para debug
      console.log('MercadoPago Response:', JSON.stringify(result, null, 2));

      return {
        checkoutUrl: result.init_point || result?.response?.init_point || 'https://sandbox.mercadopago.com/checkout/test',
        preferenceId: result.id || result?.response?.id || 'TEST_ID',
        product: {
          name: data.productName,
          description: data.productDescription,
          quantity: data.quantity,
          price: data.price,
          currency: data.currency,
        },
      };
    } catch (error) {
      console.error('Error creating checkout link:', error);
      // Retornar un error con más detalles
      throw new Error(`Mercado Pago Error: ${error.message}`);
    }
  }

  /**
   * Crear link de checkout completo (similar a Stripe)
   */
  async createCheckoutLinkFromOrder(data: {
    order: {
      id: number;
      total: number;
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
    }>;
  }): Promise<{
    checkoutUrl: string;
    contactName: string;
    contactEmail: string;
    contactId: number;
    orderId: number;
    mercadoPagoPreferenceId: string;
    products: Array<any>;
  }> {
    const preference = new Preference(this.client);

    // Construir items para Mercado Pago
  const items = data.products.map((product) => ({
  id: `product-${product.productId}`,
  title: product.product.name,
  description: product.product.description,
  quantity: product.quantity,
  currency_id: product.currency.toUpperCase(),
  unit_price: parseFloat(product.price),
}));


    // Crear preferencia
    const preferenceData = {
      items: items,
      payer: {
        name: data.order.contact.name,
        email: data.order.contact.email,
        phone: {
          number: data.order.contact.phone,
        },
      },
      back_urls: {
        success: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-success`,
        failure: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-failure`,
        pending: `${process.env.BACKEND_DNS || 'http://localhost:3000'}/mercado-pago-test/payment-pending`,
      },
      auto_return: 'approved',
      external_reference: `order-${data.order.id}`,
      metadata: {
        orderId: data.order.id,
        contactId: data.order.contactId,
      },
    };

    const result = await preference.create({ body: preferenceData });

    return {
      checkoutUrl: result.init_point || '',
      contactName: data.order.contact.name,
      contactEmail: data.order.contact.email,
      contactId: data.order.contactId,
      orderId: data.order.id,
      mercadoPagoPreferenceId: result.id || '',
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

  /**
   * Obtener información de una preferencia
   */
  async getPreferenceInfo(preferenceId: string): Promise<any> {
    const preference = new Preference(this.client);
    return await preference.get({ id: preferenceId } as any);
}

} 