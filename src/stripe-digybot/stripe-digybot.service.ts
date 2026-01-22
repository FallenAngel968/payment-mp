import { Injectable } from '@nestjs/common';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductVariants from 'src/databases/sequelize/modelsDigybot/ProductVariants';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import StripeCredential from 'src/databases/sequelize/modelsDigybot/StripeCredential';
import Stripe from 'stripe';

@Injectable()
export class StripeDigybotService {
  private async fetchSecretKeyFromDatabase(
    organizationId: number,
  ): Promise<string> {
    // Aquí iría la lógica para consultar la base de datos
    const credential = await StripeCredential.findOne({
      where: { organizationId: organizationId },
      attributes: ['secretKey'],
    });
    if (!credential) {
      throw new Error(
        `No se encontró StripeCredential para la cuenta ${organizationId}`,
      );
    }
    return credential.secretKey;
  }

  async getSecretKey(organizationId: number): Promise<string> {
    // Simulación de consulta a la base de datos para obtener la clave secreta
    // Reemplaza esto con la lógica real para consultar la clave secreta
    const secretKey = await this.fetchSecretKeyFromDatabase(organizationId);
    if (!secretKey) {
      throw new Error(
        `No se encontró la clave secreta para la cuenta ${organizationId}`,
      );
    }
    return secretKey;
  }

  async createProduct(
    secretKey: string,
    name: string,
    description: string,
  ): Promise<Stripe.Product> {
    const stripe = new Stripe(secretKey);
    return await stripe.products.create({
      name,
      description,
    });
  }

  async createPrice(
    secretKey: string,
    productId: string,
    unitAmount: number,
    currency: string,
  ): Promise<Stripe.Price> {
    const stripe = new Stripe(secretKey);
    return await stripe.prices.create({
      product: productId,
      unit_amount: unitAmount,
      currency,
    });
  }

  async createPaymentLink(
    secretKey: string,
    priceId: string,
  ): Promise<Stripe.PaymentLink> {
    const stripe = new Stripe(secretKey);
    return await stripe.paymentLinks.create({
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
    });
  }

  async createPaymentLinkFromOrder(data: {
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
    paymentLinkUrl: string;
    contactName: string;
    contactEmail: string;
    contactId: number;
    orgId: number;
    orderId: number;
    stripePaymentLinkId: string;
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
    const secretKey = await this.getSecretKey(data.order.orgId);
    const stripe = new Stripe(secretKey);

    const lineItems = [];

    for (const product of data.products) {
      let stripeProductId: string;

      console.log(`[DEBUG] Procesando producto ID: ${product.productId}, variantGroupId: ${product.variantGroupId}, variantValue: ${product.variantValue}`);

      // Verificar si el producto tiene variantes
      if (product.variantGroupId && product.variantValue) {
        console.log(`[DEBUG] Producto con variantes detectado`);
        // Si tiene variantes, buscar el stripeIdProduct en la variante
        const existingVariant = await ProductVariants.findOne({
          where: { 
            variantGroupId: parseInt(product.variantGroupId, 10),
            value: product.variantValue 
          },
          attributes: ['stripeIdProduct'],
        });

        if (existingVariant?.stripeIdProduct) {
          // Si la variante ya tiene un stripeIdProduct, usarlo
          console.log(`[DEBUG] Usando stripeIdProduct existente de variante: ${existingVariant.stripeIdProduct}`);
          stripeProductId = existingVariant.stripeIdProduct;
        } else {
          // Crear el producto en Stripe para la variante
          console.log(`[DEBUG] Creando nuevo producto en Stripe para variante`);
          const createdProduct = await stripe.products.create({
            name: `${product.product.name} - ${product.variantValue}`,
            description: product.product.description,
          });

          stripeProductId = createdProduct.id;
          console.log(`[DEBUG] Producto creado en Stripe con ID: ${stripeProductId}`);

          // Actualizar el stripeIdProduct en la variante
          await ProductVariants.update(
            { stripeIdProduct: stripeProductId },
            { 
              where: { 
                variantGroupId: parseInt(product.variantGroupId, 10),
                value: product.variantValue 
              } 
            },
          );
          console.log(`[DEBUG] stripeIdProduct actualizado en variante`);
        }
      } else {
        console.log(`[DEBUG] Producto sin variantes detectado`);
        // Si no tiene variantes, usar la lógica original (producto)
        const existingProduct = await Product.findOne({
          where: { id: product.productId },
          attributes: ['stripeIdProduct'],
        });

        if (existingProduct?.stripeIdProduct) {
          // Si ya existe el stripeIdProduct, usarlo directamente
          console.log(`[DEBUG] Usando stripeIdProduct existente de producto: ${existingProduct.stripeIdProduct}`);
          stripeProductId = existingProduct.stripeIdProduct;
        } else {
          // Crear el producto en Stripe
          console.log(`[DEBUG] Creando nuevo producto en Stripe para producto base`);
          const createdProduct = await stripe.products.create({
            name: product.product.name,
            description: product.product.description,
          });

          stripeProductId = createdProduct.id;
          console.log(`[DEBUG] Producto creado en Stripe con ID: ${stripeProductId}`);

          // Actualizar el stripeIdProduct en la base de datos
          await Product.update(
            { stripeIdProduct: stripeProductId },
            { where: { id: product.productId } },
          );
          console.log(`[DEBUG] stripeIdProduct actualizado en producto`);
        }
      }

      // Crear precio asociado al producto
      const createdPrice = await stripe.prices.create({
        product: stripeProductId,
        unit_amount: parseFloat(product.price) * 100,
        currency: product.currency,
        recurring:
          product.billingType === 'recurrente'
            ? { interval: product.interval }
            : undefined,
      });

      // Agregar a los line items
      lineItems.push({
        price: createdPrice.id,
        quantity: product.quantity,
      });
    }

    // Crear un único enlace de pago para todos los productos
    const paymentLink = await stripe.paymentLinks.create({
      line_items: lineItems,
      metadata: {
        contactId: data.order.contactId,
        orgId: data.order.orgId,
        orderId: data.order.id,
      },
    });

    await ShoppingOrders.update(
      { plink: paymentLink.id, stripePaymentLink: paymentLink.url },
      { where: { id: data.order.id } },
    );

    return {
      paymentLinkUrl: paymentLink.url,
      contactName: data.order.contact.name,
      contactEmail: data.order.contact.email,
      contactId: data.order.contactId,
      orgId: data.order.orgId,
      orderId: data.order.id,
      stripePaymentLinkId: paymentLink.id,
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

  // Verificar el estado del invoice mediante la API de Stripe
  async verifyInvoiceStatus(
    organizationId: number,
    invoiceId: string,
  ): Promise<Stripe.Invoice> {
    const secretKey = await this.getSecretKey(organizationId);
    const stripe = new Stripe(secretKey);
    const invoice = await stripe.invoices.retrieve(invoiceId);
    return invoice;
  }

  async getSubscriptionDetails(organizationId: number, subscriptionId: string): Promise<any> {
  const secretKey = await this.getSecretKey(organizationId);
  const stripe = new Stripe(secretKey);

  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error al obtener detalles de suscripción:', error);
    throw error;
  }
}



}
