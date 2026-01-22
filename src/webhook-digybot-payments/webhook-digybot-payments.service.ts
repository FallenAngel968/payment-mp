import { Injectable } from '@nestjs/common';
import { CreateWebhookDigybotPaymentDto } from './dto/create-webhook-digybot-payment.dto';
import { UpdateWebhookDigybotPaymentDto } from './dto/update-webhook-digybot-payment.dto';
import { StripeDigybotService } from '../stripe-digybot/stripe-digybot.service';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import StripeCredential from 'src/databases/sequelize/modelsDigybot/StripeCredential';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import ShoppingSuscription from 'src/databases/sequelize/modelsDigybot/ShoppingSuscription';
import ShoppingPayments from 'src/databases/sequelize/modelsDigybot/ShoppingPayments';
import ShoppingProducts from 'src/databases/sequelize/modelsDigybot/ShoppingProducts';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductVariants from 'src/databases/sequelize/modelsDigybot/ProductVariants';
import ProductVariantGroups from 'src/databases/sequelize/modelsDigybot/ProductVariantGroups';

@Injectable()
export class WebhookDigybotPaymentsService {
  constructor(private readonly stripeService: StripeDigybotService) {}

  async findAllByIdentifier(
    identifier: string,
  ): Promise<{ organizationId: number } | null> {
    // Simulación de consulta a base de datos, reemplaza con tu ORM o lógica real
    // Por ejemplo, usando un repositorio de TypeORM:
    // const record = await this.repository.findOne({ where: { identifier } });

    // Aquí solo un ejemplo simulado:
    const record = await StripeCredential.findOne({
      where: { webhookDigybot: identifier },
    });

    return record ? { organizationId: record.organizationId } : null;
  }

  async recibeEvents(identifier: string, data: any): Promise<any> {
    const organization = await this.findAllByIdentifier(identifier);
    if (!organization) {
      console.log(`Identificador no válido: ${identifier}`);
      return { message: `Identificador no válido: ${identifier}` };
    }

    const organizationId = organization.organizationId;
    console.log(`Evento recibido para la organización: ${organizationId}`);

    const eventType = data.type;

    switch (eventType) {
      case 'invoice_payment.paid':
        console.log('Pago de factura marcado como pagado.');
        // Lógica para manejar el evento de factura pagada
        await this.handleInvoicePaid(data.data.object);
        break;

      case 'customer_subscription.created':
        console.log('Suscripción recurrente creada.');
        // Lógica para manejar la creación de una suscripción
        await this.handleSubscriptionCreated(data.data.object);
        break;

      case 'payment_intent.succeeded':
        console.log('Pago exitoso procesado.');
        // Lógica para verificar y generar la transacción
        await this.handlePaymentSuccess(data.data.object);
        break;

      case 'checkout.session.completed':
        console.log('Sesión de checkout completada.');

        this.handleCheckoutSessionCompleted(data, organizationId);

        break;

      default:
        console.log(`Evento no manejado: ${eventType}`);
    }

    return { message: `Evento procesado para ${identifier}` };
  }

  private async handlePaymentSuccess(paymentIntent: any): Promise<void> {
    console.log('Procesando pago exitoso:', paymentIntent);
    // Aquí puedes verificar si la transacción ya existe y crearla si es necesario
    // Por ejemplo, guardar en la base de datos
  }

  private async handleInvoicePaid(invoice: any): Promise<void> {
    console.log('Procesando evento de factura pagada:', invoice);
    // Aquí puedes manejar la lógica para cuando una factura es marcada como pagada
    // Por ejemplo, actualizar el estado de la factura en la base de datos
  }

  private async handleSubscriptionCreated(subscription: any): Promise<void> {
    console.log('Procesando suscripción creada:', subscription);
    // Aquí puedes manejar la lógica para suscripciones recurrentes
    // Por ejemplo, guardar la suscripción en la base de datos
  }

  private async handleCheckoutSessionCompleted(
    data: any,
    organizationId: number,
  ): Promise<void> {
    // Aquí puedes manejar la lógica para cuando una sesión de checkout es completada
    // Por ejemplo, guardar el Payment Link en la base de datos

    const paymentLink = data.data.object.payment_link;
    const invoiceId = data.data.object.invoice;
    const subscriptionId = data.data.object.subscription;

    console.log('Payment Link asociado:', paymentLink);
    console.log('Invoice ID asociado:', invoiceId);
    console.log('Subscription ID asociado:', subscriptionId);

    // Si existe contactId en metadata, buscar y actualizar el stripeCustomerId en Contact
    const contactId = data.data.object.metadata?.contactId;
    const stripeCustomerId = data.data.object.customer;

    const digybotOrderId = data.data.object.metadata?.orderId
      ? parseInt(data.data.object.metadata?.orderId)
      : null;

    if (contactId && stripeCustomerId) {
      const contact = await Contact.findOne({ where: { id: contactId } });
      if (contact) {
        await contact.update({ stripeCustomerId });
        console.log(
          `Actualizado stripeCustomerId para Contact ID: ${contactId}`,
        );
      } else {
        console.log(`No se encontró Contact con ID: ${contactId}`);
      }
    }

    // actualizar en la base de datos el Payment Link asociado

    await this.updatePreliminaryRecord({
      organizationId,
      digybotOrderId,
      status: data.data.object.payment_status,
    });

    // Crear suscripción si existe
    if (subscriptionId) {
      console.log('Creando registro de suscripción...');

      // Obtener detalles completos de la suscripción desde Stripe
      const subscriptionDetails =
        await this.stripeService.getSubscriptionDetails(
          organizationId,
          subscriptionId,
        );

      // Extraer las fechas de la suscripción
      const startDate = subscriptionDetails.current_period_start
        ? new Date(subscriptionDetails.current_period_start * 1000)
        : new Date();

      const endDate = subscriptionDetails.current_period_end
        ? new Date(subscriptionDetails.current_period_end * 1000)
        : null;

        // Extraer el monto de la suscripción
        const subscriptionAmount = subscriptionDetails.items?.data?.[0]?.price?.unit_amount
          ? subscriptionDetails.items.data[0].price.unit_amount / 100
          : 0;

      console.log(subscriptionDetails, subscriptionAmount, startDate, 'start date', endDate, 'end date');

      await this.createSubscriptionRecord(
        organizationId,
        subscriptionId,
        data.data.object.metadata?.contactId,
        digybotOrderId,
        subscriptionDetails.status || 'active', // Estado real de la suscripción
        startDate, // Fecha de inicio
        endDate, // Fecha de fin
        subscriptionAmount
      );
    }

    //Verificar el estado del invoice mediante la API de Stripe
    if (invoiceId) {
      const invoice = await this.stripeService.verifyInvoiceStatus(
        organizationId,
        invoiceId,
      );
      if (invoice.status === 'paid') {
        await this.createPaymentRecord(invoice, organizationId, digybotOrderId);
      }
    }
  }

  private async updatePreliminaryRecord(data: {
    organizationId: number;
    digybotOrderId: number | null;
    status: string;
  }): Promise<void> {
    await ShoppingOrders.update(
      {
        statusId: data.status === 'paid' ? 4 : 11,
      },
      { where: { id: data.digybotOrderId, orgId: data.organizationId } },
    );

    console.log('Actualizando registro en la base de datos');
  }

  public async createPaymentRecord(
    invoice: any,
    organizationId: number,
    digybotOrderId?: number,
  ): Promise<void> {

    console.log(digybotOrderId, 'digybot order id');
    const { userIdCreated,accountId } = await ShoppingOrders.findOne({
      where: { id: digybotOrderId },
    });

    if (invoice) {
      const order = await ShoppingPayments.create({
        amount: invoice.amount_paid / 100, // Convertir de centavos a la unidad principal
        status: 'completed',
        paymentMethod: 'credit_card',
        transactionId: invoice.hosted_invoice_url,
        stripeIdInvoice: invoice.id,
        paymentDate: new Date(invoice.status_transitions.paid_at * 1000),
        orderId: digybotOrderId,
        userId: userIdCreated,
      });

      // Enviar notificación de pago
      if (userIdCreated) {
        await this.sendPaymentNotification(
          userIdCreated,
          invoice.amount_paid / 100,
          invoice.currency,
        );
      }

      this.processLineItems(invoice.lines.data, organizationId, digybotOrderId);
    }

  }

  public async createSubscriptionRecord(
    organizacionId: number,
    subscriptionId: string,
    contactId?: number,
    digybotOrderId?: number,
    subscriptionStatus?:
      | 'incomplete'
      | 'incomplete_expired'
      | 'trialing'
      | 'active'
      | 'past_due'
      | 'canceled'
      | 'unpaid', // Nuevo parámetro para el estado
    startDate?: Date,
    endDate?: Date,
    subscriptionAmount?: number,

  ): Promise<void> {

    console.log(digybotOrderId);
    const { userIdCreated, accountId } = await ShoppingOrders.findOne({
      where: { id: digybotOrderId },
    });

      try {
           const subscription = await ShoppingSuscription.create({
          stripeIdSuscription: subscriptionId,
          organizationId: organizacionId,
          contactId: contactId,
          accountId: accountId,
          orderId: digybotOrderId,
          status: subscriptionStatus || 'active', // Guardar el estado de la suscripción
          userId: userIdCreated,
          total: subscriptionAmount || 0,
          subscriptionStart: startDate,
          subscriptionEnd: endDate,
        });
    console.log('Registro de suscripción creada:', subscription);
      } catch (error) {
        console.error('Error al crear registro de suscripción:', error);
      }

  }

  async processLineItems(
    lineItems: any[],
    organizationId: number,
    digybotOrderId: number | null,
  ): Promise<void> {
    for (const item of lineItems) {
      // Primero buscar el producto en la tabla Product usando el price.product
      let product = await Product.findOne({
        where: {
          stripeIdProduct: item.price.product,
          organizacionId: organizationId,
        },
        attributes: ['id'], // Obtener el ID del producto
      });

      let variantInfo = null;

      // Si no se encuentra en Product, buscar en ProductVariants
      if (!product) {
        const variant = await ProductVariants.findOne({
          where: {
            stripeIdProduct: item.price.product,
          },
          attributes: ['id', 'variantGroupId', 'value'],
          include: [{
            model: ProductVariantGroups,
            as: 'variantGroup',
            attributes: ['productId'],
          }],
        });

        if (variant && variant.variantGroup) {
          // Obtener el producto padre de la variante
          product = await Product.findOne({
            where: {
              id: variant.variantGroup.productId,
              organizacionId: organizationId,
            },
            attributes: ['id'],
          });

          if (product) {
            variantInfo = {
              variantGroupId: variant.variantGroupId,
              variantValue: variant.value,
            };
          }
        }
      }

      if (!product) {
        console.log(
          `Producto no encontrado para stripeIdProduct: ${item.price.product}`,
        );
        continue; // Si no se encuentra el producto, pasar al siguiente
      }

      if (digybotOrderId) {
        // Actualizar el registro en ShoppingProducts
        await ShoppingProducts.update(
          {
            orderId: digybotOrderId,
            paymentId: item.invoice,
            productId: product.id, // ID del producto encontrado
            quantity: item.quantity, // Cantidad del producto
            price: item.amount / 100, // Convertir de centavos a la unidad principal
            ...(variantInfo && {
              variantGroupId: variantInfo.variantGroupId,
              variantValue: variantInfo.variantValue,
            }),
            ...(item.type === 'subscription' && {
              subscriptionId: item.subscription,
            }),
          },
          {
            where: {
              orderId: digybotOrderId,
              productId: product.id,
              ...(variantInfo && {
                variantGroupId: variantInfo.variantGroupId,
                variantValue: variantInfo.variantValue,
              }),
            },
          },
        );

         console.log(
        `Registro ACTUALIZADO ShoppingProducts para productId: ${product.id}${variantInfo ? ` con variante: ${variantInfo.variantValue}` : ''}`,
      );
      } else {
        // Crear el registro en ShoppingProducts
        await ShoppingProducts.create({
          productId: product.id, // ID del producto encontrado
          quantity: item.quantity, // Cantidad del producto
          price: item.amount / 100, // Convertir de centavos a la unidad principal
          paymentId: item.invoice, // ID de la factura
          ...(variantInfo && {
            variantGroupId: variantInfo.variantGroupId,
            variantValue: variantInfo.variantValue,
          }),
          ...(item.type === 'subscription' && {
            subscriptionId: item.subscription,
          }),
        });

         console.log(
        `Registro CREADO en ShoppingProducts para productId: ${product.id}${variantInfo ? ` con variante: ${variantInfo.variantValue}` : ''}`,
      );
      }

     
    }
  }

  private async sendPaymentNotification(
    userId: number,
    amount: number,
    currency: string = 'usd',
  ): Promise<void> {
    try {
      const notificationData = {
        userId: userId,
        type: 'newPayment',
        title: 'Pago realizado',
        message: `Pago por ${amount} ${currency} pagado`,
        data: null,
        priority: 'normal',
      };

      const response = await fetch(`${process.env.BACKEND_DNS}/action-api/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(notificationData),
      });

      if (!response.ok) {
        throw new Error(`Error al enviar notificación: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Notificación enviada exitosamente:', result);
    } catch (error) {
      console.error('Error al enviar notificación de pago:', error);
    }
  }
}
