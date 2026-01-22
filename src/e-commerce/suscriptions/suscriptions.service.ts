import { Injectable, UseInterceptors } from '@nestjs/common';
import { CreateSuscriptionDto } from './dto/create-suscription.dto';
import { UpdateSuscriptionDto } from './dto/update-suscription.dto';
import CustomFieldsData from 'src/databases/sequelize/modelsDigybot/CustomFieldsData';
import { Sequelize } from 'sequelize';
import { Op } from 'sequelize';
import sequelize from 'sequelize';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import ShoppingSuscription from 'src/databases/sequelize/modelsDigybot/ShoppingSuscription';
import User from 'src/databases/sequelize/modelsDigybot/User';
import Accounts from 'src/databases/sequelize/modelsDigybot/Accounts';
import ShoppingProducts from 'src/databases/sequelize/modelsDigybot/ShoppingProducts';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';
import ShoppingPayments from 'src/databases/sequelize/modelsDigybot/ShoppingPayments';
import ListAccountsService  from 'src/DataServices/ListAccountsService';
import CustomFields from 'src/databases/sequelize/modelsDigybot/CustomFields';


@Injectable()
export class SuscriptionsService {
  async getSubscriptions(
      organizacionId: number,
      page: number = 1,
      pageSize: number = 50,
      status: string[] = [],
      nameAccount: string,
      startDate: string,
      endDate: string,
      userIdCreated: number[] = [],
      idList?: number,
  ) {
    const offset = (page - 1) * pageSize;
    const pageSizeInt = parseInt(pageSize as any, 10) || 100;
    const offsetInt = parseInt(offset as any, 10) || 0;

    console.log(`Consultando suscripciones para: ${startDate} - ${endDate}`);
    console.log(`Esto incluye suscripciones anuales, mensuales, etc. que estuvieron activas durante este rango`);

   
      const cuentas = await ListAccountsService({
          searchParams: {
          name: nameAccount || '',
          },
          pageNumber: 1,
          pageSize: 3000,
          orderBy: 'name',
          sortOrder: 'asc',
          idList: idList,
          organizacionId: organizacionId,
          timezoneOffset: 6,
          idUser: 456,
          profile: 'admin',
          attributesPersonaliced: [],
      }, null, true);
    const count = await ShoppingSuscription.findAll({
      where: {
        [Op.and]: [
          {
            status: {
              [Op.in]: status.length > 0
                ? status
                : [
                  'incomplete',
                  'incomplete_expired',
                  'trialing',
                  'active',
                  'past_due',
                  'canceled',
                  'unpaid',
                ],
            },
            organizationId: organizacionId,
          },
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingSuscription.subscriptionEnd'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),

        ],
      },
      include: [
        {
          model: Accounts,
          as: 'account',
          required: true,
          attributes: ['id', 'name', 'phone'],
          where: { id: cuentas.rows.map(c=>c.id) },
        },
        {
          model: User,
          as: 'user',
          required: userIdCreated.length > 0,
          attributes: ['id', 'name', 'email'],
          where: userIdCreated.length > 0
            ? {
              id: {
                [Op.in]: userIdCreated,
              },
            }
            : { id: { [Op.ne]: null } },
        },
      ],
    });

    const suscription = await ShoppingSuscription.findAll({
      limit: pageSizeInt,
      offset: offsetInt,
      where: {
        [Op.and]: [
          {
            status: {
              [Op.in]: status.length > 0
                ? status
                : [
                  'incomplete',
                  'incomplete_expired',
                  'trialing',
                  'active',
                  'past_due',
                  'canceled',
                  'unpaid',
                ],
            },
            organizationId: organizacionId,
          },
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingSuscription.subscriptionEnd'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
        ],
      },
      include: [
        {
          model: Accounts,
          as: 'account',
          required: true,
          attributes: ['id', 'name', 'phone'],
          where: { id: cuentas.rows.map(c=>c.id) },
            include: [
                          {
                          model: CustomFieldsData,
                          required: false,
                          attributes: ['idCustomFieldsData', 'value'],
                          where: { idModule:3 },
                          include: [
                            {
                              model: CustomFields,
                              attributes: ['idCustomField', 'name', 'type'],
                            }
                          ]
                          }
                        ]
        },
        {
          model: User,
          as: 'user',
          required: userIdCreated.length > 0,
          attributes: ['id', 'name', 'email'],
          where: userIdCreated.length > 0
            ? {
              id: {
                [Op.in]: userIdCreated,
              },
            }
            : { id: { [Op.ne]: null } },
        },
      ],
      order: [['subscriptionEnd', 'DESC']],
    });

    const totalPages = Math.ceil(count.length / pageSize);
    const hasNextPage = page < totalPages;

    const totalPayments = count.reduce(
      (sum, payment) => sum + Number(payment.total || 0),
      0,
    );

    return {
      suscription,
      total: count.length,
      total_suscription: suscription.length,
      page,
      pageSize,
      totalPages,
      hasNextPage,
      suscriptionAmount: totalPayments,
      period: {
        startDate,
        endDate,
        dateRange: `${startDate} - ${endDate}`
      }
    };
  }

  async extendSubscription(subscriptionId: number, organizacionId: number, userId: number, paymentMethod: string) {
    // Buscar la suscripción con sus productos relacionados
    const subscription = await ShoppingSuscription.findOne({
      where: { id: subscriptionId },
      include: [
        {
          model: Accounts,
          as: 'account',
          attributes: ['id', 'name', 'phone'],
        },
      ],
    });

    if (!subscription) {
      throw new Error(`Suscripción con ID ${subscriptionId} no encontrada`);
    }

    if (!subscription.subscriptionEnd) {
      throw new Error('La suscripción no tiene una fecha de finalización definida');
    }

    const billingPeriod = subscription.interval;

    if (!billingPeriod) {
      throw new Error('El producto no tiene un período de facturación definido');
    }

    // Calcular la nueva fecha de finalización según el billingPeriod
    const currentEndDate = new Date(subscription.subscriptionEnd);
    let newEndDate: Date;

    switch (billingPeriod) {
      case 'weekly':
        newEndDate = new Date(currentEndDate);
        newEndDate.setDate(currentEndDate.getDate() + 7);
        break;
      case 'monthly':
        newEndDate = new Date(currentEndDate);
        newEndDate.setMonth(currentEndDate.getMonth() + 1);
        break;
      case 'quarterly':
        newEndDate = new Date(currentEndDate);
        newEndDate.setMonth(currentEndDate.getMonth() + 3);
        break;
      case 'semiannual':
        newEndDate = new Date(currentEndDate);
        newEndDate.setMonth(currentEndDate.getMonth() + 6);
        break;
      case 'annual':
        newEndDate = new Date(currentEndDate);
        newEndDate.setFullYear(currentEndDate.getFullYear() + 1);
        break;
      default:
        throw new Error(`Período de facturación no válido: ${billingPeriod}`);
    }

    // Actualizar la fecha de finalización de la suscripción
    subscription.updatedAt = new Date();
    subscription.status = 'active';
    subscription.subscriptionStart = currentEndDate;
    subscription.subscriptionEnd = newEndDate;
    await subscription.save();


    await ShoppingPayments.create({
      stripeIdSuscription: subscription.stripeIdSuscription,
      amount: subscription.total,
      paymentDate: new Date(),
      paymentMethod,
      status: 'completed',
      orderId: subscription.orderId,
      notes: `Extensión de suscripción ID ${subscriptionId} por período ${billingPeriod}`,
      userId
    });

    return {
      success: true,
      message: `Suscripción extendida exitosamente`,
      subscription: {
        id: subscription.id,
        updatedAt: subscription.updatedAt,
        stripeIdSuscription: subscription.stripeIdSuscription,
        previousEndDate: currentEndDate,
        newEndDate: newEndDate,
        billingPeriod: billingPeriod,
        status: subscription.status,
      },
    };
  }

  async getSubscriptionById(subscriptionId: number) {
    const subscription = await ShoppingSuscription.findOne({
      where: { id: subscriptionId },
      include: [
        {
          model: Accounts,
          as: 'account',
          attributes: ['id', 'name', 'phone'],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name'],
        },
      ],
    });

    if (!subscription) {
      throw new Error(`Suscripción con ID ${subscriptionId} no encontrada`);
    }

    // Obtener los productos asociados a la suscripción
    const products = await ShoppingProducts.findAll({
      where: { subscriptionId: subscription.stripeIdSuscription },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'description', 'productType', 'billingPeriod'],
        },
      ],
    });

    // Obtener los pagos asociados a la suscripción
    const payments = await ShoppingPayments.findAll({
      where: { stripeIdSuscription: subscription.stripeIdSuscription },
      attributes: ['id', 'amount', 'status', 'paymentMethod', 'createdAt', 'paymentDate'],
      order: [['createdAt', 'DESC']],
    });

    return {
      subscription: {
        id: subscription.id,
        stripeIdSuscription: subscription.stripeIdSuscription,
        organizationId: subscription.organizationId,
        contactId: subscription.contactId,
        accountId: subscription.accountId,
        userId: subscription.userId,
        orderId: subscription.orderId,
        subscriptionStart: subscription.subscriptionStart,
        subscriptionEnd: subscription.subscriptionEnd,
        status: subscription.status,
        total: subscription.total,
        createdAt: subscription.createdAt,
        updatedAt: subscription.updatedAt,
        account: subscription.account,
        user: subscription.user,
        contact: subscription.contact,
      },
      products: products.map(p => ({
        id: p.id,
        productId: p.productId,
        quantity: p.quantity,
        price: p.price,
        discount: p.discount,
        product: p.product,
      })),
      payments: payments.map(payment => ({
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        paymentDate: payment.paymentDate || null,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
      })),
      summary: {
        totalProducts: products.length,
        totalPayments: payments.length,
        totalAmount: subscription.total,
        billingPeriod: products[0]?.product?.billingPeriod || null,
      },
    };
  }

  //metodo para cambiar estado de suscripcion
  async updateSubscriptionStatus(subscriptionId: number, status: "incomplete" | "incomplete_expired" | "trialing" | "active" | "past_due" | "canceled" | "unpaid") {
    const subscription = await ShoppingSuscription.findOne({
      where: { id: subscriptionId },
    });

    if (!subscription) {
      throw new Error(`Suscripción con ID ${subscriptionId} no encontrada`);
    }

    subscription.status = status;
    await subscription.save();

    return {
      success: true,
      message: `Estado de la suscripción actualizado a ${status}`,
      subscription: {
        id: subscription.id,
        status: subscription.status,
      },
    };
  }

}

