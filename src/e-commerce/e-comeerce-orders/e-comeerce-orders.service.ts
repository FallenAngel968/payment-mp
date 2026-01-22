import { Injectable, HttpException } from '@nestjs/common';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import ShoppingStatus from 'src/databases/sequelize/modelsDigybot/ShoppingStatus';
import ShoppingPayments from 'src/databases/sequelize/modelsDigybot/ShoppingPayments';
import Ticket from 'src/databases/sequelize/modelsDigybot/Ticket';
import { GetOrdersDto } from './dto/GetOrdersDto';
import { UpdateOrderDto } from './dto/UpdateOrderDto';
import { CreateOrderDto } from './dto/CreateOrderDto';
import ShoppingProducts from 'src/databases/sequelize/modelsDigybot/ShoppingProducts';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import { Op, or, where } from 'sequelize';
import PreloadedFile from 'src/databases/sequelize/modelsDigybot/PreloadedFile';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import { StripeDigybotService } from 'src/stripe-digybot/stripe-digybot.service';
import User from 'src/databases/sequelize/modelsDigybot/User';
import sequelize from 'sequelize';
import CustomFieldsData from 'src/databases/sequelize/modelsDigybot/CustomFieldsData';
import Accounts from 'src/databases/sequelize/modelsDigybot/Accounts';
import ShoppingSuscription from 'src/databases/sequelize/modelsDigybot/ShoppingSuscription';
import moment from 'moment';
import ProductCategory from 'src/databases/sequelize/modelsDigybot/ProductCategory';
import Category from 'src/databases/sequelize/modelsDigybot/Category';
import ProductVariants from 'src/databases/sequelize/modelsDigybot/ProductVariants';
import ProductVariantGroups from 'src/databases/sequelize/modelsDigybot/ProductVariantGroups';
import ListAccountsService  from 'src/DataServices/ListAccountsService';
import CustomFields from 'src/databases/sequelize/modelsDigybot/CustomFields';
import ListDataContactsOrLeadService from 'src/DataServices/ListDataService';

@Injectable()
export class EComeerceOrdersService {
  constructor(private readonly _stripeDigybotService: StripeDigybotService) {}

  async getMonthlyReport(organizacionId: number) {
    // 1. Ingreso por mes del año actual
    const currentYear = new Date().getFullYear();
    const monthlyPayments = await ShoppingPayments.findAll({
      attributes: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.createdAt'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'month',
        ],
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'monto',
        ],
        [sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')), 'count'],
      ],
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'YEAR',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            currentYear,
          ),
          { status: 'completed' }, // Solo pagos completados
        ],
      },
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          where: { orgId: organizacionId },
        },
      ],
      group: [
        sequelize.fn(
          'MONTH',
          sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.createdAt'),
            sequelize.literal('INTERVAL 6 HOUR'),
          ),
        ),
      ],
      order: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.createdAt'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'ASC',
        ],
      ],
    });

    // Crear array de 12 meses con valores por defecto en 0
    const monthsData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      monto: 0,
      count: 0,
      monthName: moment().month(index).format('MMMM'),
    }));

    // Llenar con datos reales donde existan
    monthlyPayments.forEach((payment) => {
      const monthIndex = Number(payment.get('month')) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        monthsData[monthIndex] = {
          month: Number(payment.get('month')),
          monto: Number(payment.get('monto')),
          count: Number(payment.get('count')),
          monthName: moment().month(monthIndex).format('MMMM'),
        };
      }
    });

    // Extraer solo los montos en un array de 12 posiciones
    const paymentsByMonth = monthsData.map((month) => month.monto);

    return {
      data: {
        payments: paymentsByMonth,
        monthsName: monthsData.map((m) =>
          moment()
            .month(m.month - 1)
            .format('MMM'),
        ),
      },
    };
  }

  async getPaymentsByAgent(
    organizacionId: number,
    startDate: string,
    endDate: string,
  ) {
    const agentPayments = await ShoppingPayments.findAll({
      attributes: [
        [sequelize.col('order.user.id'), 'userId'],
        [sequelize.col('order.user.name'), 'userName'],
        [sequelize.col('order.user.email'), 'userEmail'],
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'totalAmount',
        ],
        [
          sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')),
          'totalPayments',
        ],
      ],
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
          { status: 'completed' }, // Solo pagos completados
        ],
      },
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          where: { orgId: organizacionId },
          required: true,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name', 'email'],
              required: true, // Solo órdenes que tengan usuario asignado
            },
          ],
        },
      ],
      group: [sequelize.col('order.user.id')],
      order: [
        [sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')), 'DESC'],
      ],
    });

    // Formatear los datos para el gráfico
    const chartData = agentPayments.map((payment) => ({
      x: String(payment.get('userName')),
      y: Number(payment.get('totalAmount')),
    }));

    // Calcular totales generales
    const totalRevenue = chartData.reduce((sum, agent) => sum + agent.y, 0);
    const totalPaymentsCount = agentPayments.reduce(
      (sum, payment) => sum + Number(payment.get('totalPayments')),
      0,
    );

    return chartData;
  }

  async getPaymentsByMethod(
    organizacionId: number,
    startDate: string,
    endDate: string,
  ) {
    const paymentsByMethod = await ShoppingPayments.findAll({
      attributes: [
        'paymentMethod',
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'totalAmount',
        ],
        [
          sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')),
          'totalPayments',
        ],
      ],
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
          { status: 'completed' }, // Solo pagos completados
        ],
      },
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          where: { orgId: organizacionId },
          required: true,
        },
      ],
      group: ['paymentMethod'],
      order: [
        [sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')), 'DESC'],
      ],
    });

    // Formatear los datos para el gráfico
    const chartData = paymentsByMethod.map((payment) => ({
      method: String(payment.get('paymentMethod')) || 'No especificado',
      amount: Number(payment.get('totalAmount')),
      count: Number(payment.get('totalPayments')),
    }));

    // Calcular totales generales
    const totalRevenue = chartData.reduce(
      (sum, method) => sum + method.amount,
      0,
    );
    const totalPaymentsCount = chartData.reduce(
      (sum, method) => sum + method.count,
      0,
    );

    return {
      data: chartData,
      summary: {
        totalRevenue,
        totalPaymentsCount,
        totalMethods: chartData.length,
      },
    };
  }

  async getSubscriptionRevenueByMonth(organizacionId: number) {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1; // getMonth() devuelve 0-11, necesitamos 1-12

    // Consulta para meses anteriores al actual (todos los pagos completados)
    const previousMonthsRevenue = await ShoppingPayments.findAll({
      attributes: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.paymentDate'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'month',
        ],
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'totalAmount',
        ],
        [
          sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')),
          'totalPayments',
        ],
      ],
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'YEAR',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.paymentDate'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            currentYear,
          ),
          sequelize.where(
            sequelize.fn(
              'MONTH',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.paymentDate'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.lt]: currentMonth }, // Solo meses anteriores
          ),
          {
            status: 'completed',
          },
        ],
      },
      include: [
        {
          model: ShoppingSuscription,
          as: 'suscription',
          where: {
            organizationId: organizacionId,
          },
          required: true,
        },
      ],
      group: [
        sequelize.fn(
          'MONTH',
          sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.paymentDate'),
            sequelize.literal('INTERVAL 6 HOUR'),
          ),
        ),
      ],
      order: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.paymentDate'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'ASC',
        ],
      ],
    });

    // Consulta para el mes actual (solo suscripciones activas)
    const currentMonthRevenue = await ShoppingPayments.findAll({
      attributes: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.paymentDate'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'month',
        ],
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'totalAmount',
        ],
        [
          sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')),
          'totalPayments',
        ],
      ],
      where: {
        [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'YEAR',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.paymentDate'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            currentYear,
          ),
          sequelize.where(
            sequelize.fn(
              'MONTH',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingPayments.paymentDate'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            currentMonth, // Solo el mes actual
          ),
          {
            status: 'completed',
          },
        ],
      },
      include: [
        {
          model: ShoppingSuscription,
          as: 'suscription',
          where: {
            organizationId: organizacionId,
            status: 'active', // Solo suscripciones activas para el mes actual
          },
          required: true,
        },
      ],
      group: [
        sequelize.fn(
          'MONTH',
          sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.paymentDate'),
            sequelize.literal('INTERVAL 6 HOUR'),
          ),
        ),
      ],
      order: [
        [
          sequelize.fn(
            'MONTH',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingPayments.paymentDate'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          'ASC',
        ],
      ],
    });

    // Combinar ambas consultas
    const monthlySubscriptionRevenue = [
      ...previousMonthsRevenue,
      ...currentMonthRevenue,
    ];

    // Crear array de 12 meses con valores por defecto en 0
    const monthsData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      amount: 0,
      count: 0,
      monthName: moment().month(index).format('MMMM'),
    }));

    // Llenar con datos reales donde existan
    monthlySubscriptionRevenue.forEach((payment) => {
      const monthIndex = Number(payment.get('month')) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        monthsData[monthIndex] = {
          month: Number(payment.get('month')),
          amount: Number(payment.get('totalAmount')),
          count: Number(payment.get('totalPayments')),
          monthName: moment().month(monthIndex).format('MMMM'),
        };
      }
    });

    // Formatear la respuesta como solicitas: "Enero: 20000, Feb: 3000"
    const subscriptionsByMonth = monthsData.map((month) => ({
      month: moment()
        .month(month.month - 1)
        .format('MMM'),
      amount: month.amount,
      count: month.count,
    }));

    return {
      data: {
        subscriptions: subscriptionsByMonth, // Array con datos mensuales de suscripciones
        summary: {
          totalRevenue: monthsData.reduce(
            (sum, month) => sum + month.amount,
            0,
          ), // Suma total de ingresos del año
          totalPayments: monthsData.reduce(
            (sum, month) => sum + month.count,
            0,
          ), // Suma total de pagos del año
          averageMonthlyRevenue:
            monthsData.reduce((sum, month) => sum + month.amount, 0) / 12, // Promedio mensual de ingresos
        },
      },
    };
  }

  async getOrderStatusDistribution(organizacionId: number) {
    const currentYear = new Date().getFullYear();

    const orderStatusDistribution = await ShoppingOrders.findAll({
      attributes: [
        'statusId',
        [sequelize.col('status.name'), 'statusName'],
        [sequelize.fn('COUNT', sequelize.col('ShoppingOrders.id')), 'count'],
        [
          sequelize.fn('SUM', sequelize.col('ShoppingOrders.total')),
          'totalAmount',
        ],
      ],
      where: {
        [Op.and]: [
          { orgId: organizacionId },
          sequelize.where(
            sequelize.fn(
              'YEAR',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingOrders.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            currentYear,
          ),
        ],
      },
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['id', 'name'],
          required: true,
        },
      ],
      group: ['statusId', 'status.id', 'status.name'],
      order: [
        [sequelize.fn('COUNT', sequelize.col('ShoppingOrders.id')), 'DESC'],
      ],
    });

    // Formatear los datos para el gráfico
    const chartData = orderStatusDistribution.map((order) => ({
      statusId: Number(order.get('statusId')),
      statusName: String(order.get('statusName')),
      count: Number(order.get('count')),
      totalAmount: Number(order.get('totalAmount')) || 0,
      percentage: 0, // Se calculará después
    }));

    // Calcular el total de órdenes para obtener porcentajes
    const totalOrders = chartData.reduce(
      (sum, status) => sum + status.count,
      0,
    );
    const totalRevenue = chartData.reduce(
      (sum, status) => sum + status.totalAmount,
      0,
    );

    // Calcular porcentajes
    chartData.forEach((status) => {
      status.percentage =
        totalOrders > 0 ? (status.count / totalOrders) * 100 : 0;
    });

    return {
      data: chartData,
      summary: {
        totalOrders,
        totalRevenue,
        totalStatuses: chartData.length,
        mostCommonStatus: chartData[0]?.statusName || 'N/A',
        mostCommonStatusCount: chartData[0]?.count || 0,
      },
    };
  }

  async getDashboardStats(
    organizacionId: number,
    startDate: string,
    endDate: string,
  ) {
    // 1. Clientes nuevos (órdenes completadas - statusId = 4) del rango de fechas específico
    const newCustomers = await ShoppingOrders.count({
      distinct: true,
      col: 'accountId', // Agrupa por id para contar clientes únicos
      where: {
        [Op.and]: [
          { orgId: organizacionId },
          { statusId: 4 }, // Solo órdenes completadas
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingOrders.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
        ],
      },
    });

    // 2. Agentes activos (usuarios activos de la organización)
    const activeAgents = await User.count({
      where: {
        organizacionId: organizacionId,
        active: true, // Solo usuarios activos
      },
    });

    // 3. Total de productos de la organización
    const totalProducts = await Product.count({
      where: {
        organizacionId: organizacionId,
      },
    });

    return {
      data: {
        newCustomers,
        activeAgents,
        totalProducts,
      },
      period: {
        startDate,
        endDate,
      },
    };
  }

  setPaymentStatusDetails = (status: string) => {
    switch (status) {
      case 'pending':
        return { icono: 'schedule', color: '#FFA726' }; // Orange
      case 'to_review':
        return { icono: 'rate_review', color: '#42A5F5' }; // Blue
      case 'completed':
        return { icono: 'check_circle', color: '#66BB6A' }; // Green
      case 'failed':
        return { icono: 'error', color: '#EF5350' }; // Red
      case 'cancelled':
        return { icono: 'cancel', color: '#78909C' }; // Grey
      case 'refunded':
        return { icono: 'undo', color: '#AB47BC' }; // Purple
      case 'incomplete':
        return { icono: 'hourglass_empty', color: '#FF9800' }; // Amber
      case 'incomplete_expired':
        return { icono: 'hourglass_disabled', color: '#F44336' }; // Red
      case 'trialing':
        return { icono: 'free_breakfast', color: '#2196F3' }; // Blue
      case 'active':
        return { icono: 'verified', color: '#4CAF50' }; // Green
      case 'past_due':
        return { icono: 'access_time', color: '#FF5722' }; // Deep Orange
      case 'canceled':
        return { icono: 'block', color: '#607D8B' }; // Blue Grey
      case 'unpaid':
        return { icono: 'money_off', color: '#E91E63' }; // Pink
      default:
        return { icono: 'help', color: '#9E9E9E' }; // Default grey
    }
  };


  async processLineItems(
    lineItems: any[],
    organizationId: number,
    digybotOrderId: number | null,
  ): Promise<void> {
    for (const item of lineItems) {
      // Buscar el producto en la tabla Product usando el price.product
      const product = await Product.findOne({
        where: {
          id: item.id,
          organizacionId: organizationId,
        },
        attributes: ['id'], // Obtener el ID del producto
      });

      if (!product) {
        console.log(`Producto no encontrado para id: ${item.id}`);
        continue; // Si no se encuentra el producto, pasar al siguiente
      }

      if (digybotOrderId) {
        // Actualizar el registro en ShoppingProducts
        await ShoppingProducts.update(
          {
            price: item.amount / 100, // Convertir de centavos a la unidad principal
            ...(item.type === 'subscription' && {
              subscriptionId: item.subscription,
            }),
          },
          {
            where: {
              orderId: digybotOrderId,
              productId: product.id,
            },
          },
        );
      } else {
        // Crear el registro en ShoppingProducts
        await ShoppingProducts.create({
          productId: product.id, // ID del producto encontrado
          quantity: item.quantity, // Cantidad del producto
          price: item.amount / 100, // Convertir de centavos a la unidad principal
          paymentId: item.invoice, // ID de la factura
          ...(item.type === 'subscription' && {
            subscriptionId: item.subscription,
          }),
        });
      }

      console.log(
        `Registro creado en ShoppingProducts para productId: ${product.id}`,
      );
    }
  }

async getOrders(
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

    const pageSizeInt = parseInt(pageSize as any, 10) || 100; // Asegúrate de que sea un número entero
    const offsetInt = parseInt(offset as any, 10) || 0; // Asegúrate de que sea un número entero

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

    const count = await ShoppingOrders.findAll({
      where: {
        [Op.and]: [
          {
            statusId: {
              [Op.in]:
                status.length > 0
                  ? status
                  : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
            },
            orgId: organizacionId,
          },
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingOrders.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
        ],
      },
      include: [
        {
          model: ShoppingStatus,
          required: false,
          attributes: ['id', 'name'],
        },
        {
          model: Accounts,
          as: 'account',
          required: true,
          attributes: ['id', 'name','phone'],
           where: { id: cuentas.rows.map(c=>c.id) }
        },
        {
          model: User,
          as: 'user',
          required: userIdCreated.length > 0,
          attributes: ['id', 'name', 'email'],
          where:
            userIdCreated.length > 0
              ? {
                  id: {
                    [Op.in]: userIdCreated,
                  },
                }
              : { id: { [Op.ne]: null } },
        },
      ],
    });

    const orders = await ShoppingOrders.findAll({
      limit: pageSizeInt,
      offset: offsetInt,
      where: {
        [Op.and]: [
          {
            statusId: {
              [Op.in]:
                status.length > 0
                  ? status
                  : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
            },
            orgId: organizacionId,
          },
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingOrders.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
        ],
      },
      include: [
        {
          model: SuscriptionCurrencies,
          required: false,
        },
        {
          model: ShoppingStatus,
          required: false,
          attributes: ['id', 'name'],
        },
        {
          model: Accounts,
          as: 'account',
          required: true,
          attributes: ['id', 'name','phone'],
           where: { id: cuentas.rows.map(c=>c.id) },
              include: [
                {
                model: CustomFieldsData,
                required: false,
                attributes: ['idCustomFieldsData', 'value'],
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
          where:
            userIdCreated.length > 0
              ? {
                  id: {
                    [Op.in]: userIdCreated,
                  },
                }
              : { id: { [Op.ne]: null } },
        },
      ],
      order: [['createdAt', 'DESC']],
    });


    const totalPages = Math.ceil(count.length / pageSize);
    const hasNextPage = page < totalPages;

    const totalPayments = count.reduce(
      (sum, payment) => sum + Number(payment.total || 0),
      0,
    );

    return {
      orders,
      total: count.length,
      total_orders: orders.length,
      page,
      pageSize,
      totalPages,
      hasNextPage,
      ordersAmount: totalPayments,
    };
  }




    async getPayments(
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
      // Construir condición para CustomFieldsData según 'condition'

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


      console.log("PASO CUENTAS");

        const count = await ShoppingPayments.findAll({
        where: {
        [Op.and]: [
          {
          status: {
            [Op.in]: status.length > 0
            ? status
            : [
              'pending',
              'to_review',
              'completed',
              'failed',
              'cancelled',
              'refunded',
              ],
          },
          },
          sequelize.where(
          sequelize.fn(
            'DATE',
            sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.paymentDate'),
            sequelize.literal('INTERVAL 6 HOUR')
            )
          ),
          { [Op.between]: [startDate, endDate] }
          ),
            ...(userIdCreated.length > 0 ? [{ userId: { [Op.in]: userIdCreated } }] : []),
        ],
        },
        include: [
        {
          model: ShoppingOrders,
          as: 'order',
          attributes: ['id', 'accountId',],
          where: { orgId: organizacionId },
          required:true,
          include: [
          {
           model: Accounts,
            as: 'account',
            required: true,
            attributes: ['id', 'name','phone'],
              where: { id: cuentas.rows.map(c=>c.id) },
          },
           
          ],
        },
         {
                  model: User,
                  as: 'user',
                  required: false,
                  attributes: ['id', 'name', 'email'],
                  
         }
        ],
  
      });
  
  
      const payments = await ShoppingPayments.findAll({
        limit: pageSize,
        offset,
        where: {
        [Op.and]: [
          {
          status: {
            [Op.in]: status.length > 0
            ? status
            : [
              'pending',
              'to_review',
              'completed',
              'failed',
              'cancelled',
              'refunded',
              ],
          },
          },
          sequelize.where(
          sequelize.fn(
            'DATE',
            sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.paymentDate'),
            sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          { [Op.between]: [startDate, endDate] },
          ),
          ...(userIdCreated.length > 0 ? [{ userId: { [Op.in]: userIdCreated } }] : []),
        ],
        },
        include: [
        {
          model: ShoppingOrders,
          as: 'order',
          attributes: ['id', 'accountId',],
          where: { orgId: organizacionId },
          include: [
          {
            model: Accounts,
            as: 'account',
            required: true,
            attributes: ['id', 'name','phone'],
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
          }
          ],
        },
         {
                  model: User,
                  as: 'user',
                  required: false,
                  attributes: ['id', 'name', 'email'],
                 
                }
        ],
        order: [['paymentDate', 'DESC']],
      });
  
  
      const totalPages = Math.ceil(count.length / pageSize);
      const hasNextPage = page < totalPages;
  
      const totalPayments = count.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  
      return {
        payments,
        total: count.length,
        total_payments: payments.length,
        page,
        pageSize,
        totalPages,
        hasNextPage,
        totalPayments
      };
    }




  async getStatus() {
    return await ShoppingStatus.findAll();
  }

  // Obtener órdenes por ID de cuenta
  async getOrdersByAccountId(accountId: number, query: GetOrdersDto) {
    const baseFilter: any = { accountId };

    if (query?.orgId) baseFilter.orgId = query.orgId as any;
    if (query?.idShoppingStatus)
      baseFilter.statusId = query.idShoppingStatus as any;

    const andWhere: any[] = [baseFilter];

    if (query?.startDate && query?.endDate) {
      andWhere.push(
        sequelize.where(
          sequelize.fn(
            'DATE',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingOrders.createdAt'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          { [Op.between]: [query.startDate, query.endDate] },
        ),
      );
    }

    const orders = await ShoppingOrders.findAll({
      where: { [Op.and]: andWhere },
      include: [
        { model: Contact, as: 'contact', attributes: ['id', 'name', 'number'] },
        { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          attributes: ['id', 'currencyISO'],
        },
        {
          model: Accounts,
          as: 'account',
          required: true,
          attributes: ['id', 'name', 'organizacionId'],
        },
        {
          model: User,
          as: 'user',
          required: false,
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const total = orders.length;
    const ordersAmount = orders.reduce(
      (sum, o) => sum + Number((o as any).total || 0),
      0,
    );

    return { orders, total, ordersAmount };
  }

  // Obtener pagos por ID de cuenta
  async getPaymentsByAccountId(accountId: number) {
    const payments = await ShoppingPayments.findAll({
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          required: true,
          where: { accountId },
          attributes: ['id', 'accountId', 'orgId', 'contactId', 'userIdCreated', 'currencyId', 'statusId'],
          include: [
            { model: Contact, as: 'contact', attributes: ['id', 'name', 'number', 'email'] },
            { model: Accounts, as: 'account', attributes: ['id', 'name'] },
            { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
            { model: SuscriptionCurrencies, as: 'currency', attributes: ['id', 'currencyISO'] },
          ],
        },
        {
          model: User,
          as: 'user',
          required: false,
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    // DTO plano para tabla
    const items = payments.map((p) => ({
      id: p.id,
      amount: Number((p as any).amount),
      status: (p as any).status,
      paymentMethod: (p as any).paymentMethod,
      transactionId: (p as any).transactionId,
      paymentDate: (p as any).paymentDate,
      createdAt: (p as any).createdAt,
      orderId: (p as any).order?.id || null,
      accountId: (p as any).order?.accountId || null,
      contact: (p as any).order?.contact
        ? {
            id: (p as any).order.contact.id,
            name: (p as any).order.contact.name,
            number: (p as any).order.contact.number,
            email: (p as any).order.contact.email,
          }
        : null,
      account: (p as any).order?.account
        ? { id: (p as any).order.account.id, name: (p as any).order.account.name }
        : null,
      currencyISO: (p as any).order?.currency?.currencyISO || null,
      statusName: (p as any).order?.status?.name || null,
      user: (p as any).user
        ? { id: (p as any).user.id, name: (p as any).user.name, email: (p as any).user.email }
        : null,
    }));

    return { items, total: items.length };
  }

  // Obtener suscripciones por ID de cuenta (ss.*, p.* por cada producto suscrito)
  async getSubscriptionsByAccountId(accountId: number) {
    const items = await ShoppingProducts.findAll({
      where: {
        // Solo productos asociados a una suscripción
        subscriptionId: { [Op.ne]: null },
      },
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          required: true,
          include: [{
            model: SuscriptionCurrencies,
            as: 'currency',
            attributes: ['id', 'currencyISO'],
          }],
          where: { accountId },
          attributes: ['id', 'accountId', 'orgId', 'contactId', 'userIdCreated'],
        },
        {
          model: ShoppingSuscription,
          as: 'suscription',
          required: true,
          include: [
            { model: Contact, as: 'contact', attributes: ['id', 'name', 'number', 'email'] },
            { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
          ],
        },
        {
          model: Product,
          as: 'product',
          required: true,
          attributes: ['id', 'name', 'description', 'productType', 'billingPeriod'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Agrupar por subscriptionId para una fila por suscripción
    const grouped = new Map<string, any>();
    for (const it of items) {
      const ss = (it as any).suscription;
      const key = ss?.stripeIdSuscription;
      if (!key) continue;

      if (!grouped.has(key)) {
        grouped.set(key, {
          id: ss.id,
          subscriptionId: key,
          status: ss.status,
          total: Number(ss.total || 0),
          subscriptionStart: ss.subscriptionStart,
          subscriptionEnd: ss.subscriptionEnd,
          organizationId: ss.organizationId,
          currencyISO: (it as any).order?.currency?.currencyISO || null,
          contact: ss.contact
            ? { id: ss.contact.id, name: ss.contact.name, number: ss.contact.number, email: ss.contact.email }
            : null,
          user: ss.user ? { id: ss.user.id, name: ss.user.name, email: ss.user.email } : null,
          products: [] as Array<{ productId: number; name: string; description: string; quantity: number; price: number }>,
        });
      }

      const row = grouped.get(key);
      row.products.push({
        productId: (it as any).product.id,
        name: (it as any).product.name,
        description: (it as any).product.description,
        quantity: Number((it as any).quantity),
        price: Number((it as any).price),
      });
    }

    const subscriptions = Array.from(grouped.values())
      .map((s) => ({
        ...s,
        productsCount: s.products.length,
        productNames: s.products.map((p) => p.name).join(', '),
      }))
      // Ordenar por inicio de suscripción desc si existe, sino por subscriptionId
      .sort((a, b) => {
        const da = a.subscriptionStart ? new Date(a.subscriptionStart).getTime() : 0;
        const db = b.subscriptionStart ? new Date(b.subscriptionStart).getTime() : 0;
        return db - da;
      });

    return { items: subscriptions, total: subscriptions.length };
  }

  // Obtener órdenes por ID de contacto
  async getOrdersByContactId(contactId: number, query: GetOrdersDto) {
    const baseFilter: any = { contactId };

    if (query?.orgId) baseFilter.orgId = query.orgId as any;
    if (query?.idShoppingStatus)
      baseFilter.statusId = query.idShoppingStatus as any;

    const andWhere: any[] = [baseFilter];

    if (query?.startDate && query?.endDate) {
      andWhere.push(
        sequelize.where(
          sequelize.fn(
            'DATE',
            sequelize.fn(
              'DATE_SUB',
              sequelize.col('ShoppingOrders.createdAt'),
              sequelize.literal('INTERVAL 6 HOUR'),
            ),
          ),
          { [Op.between]: [query.startDate, query.endDate] },
        ),
      );
    }

    const orders = await ShoppingOrders.findAll({
      where: { [Op.and]: andWhere },
      include: [
        {
          model: Contact,
          as: 'contact',
          attributes: ['id', 'name', 'number', 'email'],
        },
        { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          attributes: ['id', 'currencyISO'],
        },
        {
          model: User,
          as: 'user',
          required: false,
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    const total = orders.length;
    const ordersAmount = orders.reduce(
      (sum, o) => sum + Number((o as any).total || 0),
      0,
    );

    return { orders, total, ordersAmount };
  }

  async updateOrder(data: UpdateOrderDto, orderId: number) {
    let order = await ShoppingOrders.findByPk(orderId);
    if (!order) {
      throw new HttpException('Order not found', 404);
    }

    const contact = await Contact.findByPk(order.contactId);
    if (!contact) {
      throw new HttpException('Contact not found', 404);
    }

    if (data.statusId === 4) {

    

      
      const paymentOrder = await ShoppingPayments.create({
        amount: order.total,
        status: 'completed',
        paymentMethod: 'cash',
        transactionId: 'N/A',
        paymentDate: new Date(),
        orderId: orderId,
        userId: order.userIdCreated,
        stripeIdInvoice: `inv_digybot_${Date.now()}`,
      });

      const productsOrder = await ShoppingProducts.findAll({
        where: { orderId },
        include: [{ model: Product, as: 'product' }],
      });

      await ShoppingProducts.update(
        { paymentId: paymentOrder.stripeIdInvoice },
        { where: { orderId } },
      );

      console.log(productsOrder.length, 'HSHSHSH');

      // meter a una constante la suma total de los productos recurrentes
      const recurringProductsByPeriod = productsOrder.reduce((acc, item) => {
        if (item.product && item.product.productType === 'recurring') {
          const period = item.product.billingPeriod || 'monthly';
          if (!acc[period]) {
            acc[period] = [];
          }
          acc[period].push(item);
        }
        return acc;
      }, {} as Record<string, typeof productsOrder>);

      console.log(recurringProductsByPeriod);

      const recurringTotalsByPeriod = Object.entries(
        recurringProductsByPeriod,
      ).reduce((acc, [period, items]) => {
        acc[period] = items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );
        return acc;
      }, {} as Record<string, number>);

      const recurringTotal = Object.values(recurringTotalsByPeriod).reduce(
        (sum, total) => sum + total,
        0,
      );

      console.log(recurringProductsByPeriod, recurringTotalsByPeriod);

      // Crear suscripciones por cada período si existen productos recurrentes
      for (const [period, items] of Object.entries(recurringProductsByPeriod)) {
        if (items.length > 0) {
          console.log(items, 'JSJSJJS');
          const periodTotal = recurringTotalsByPeriod[period];

          if (period === 'weekly') {
            const suscriptionCreate = await ShoppingSuscription.create({
              interval: period,
              orderId: order.id,
              stripeIdSuscription: `sub_digybot_${Date.now()}`,
              organizationId: order.orgId,
              accountId: order.accountId,
              status: 'active',
              userId: order.userIdCreated,
              total: periodTotal || 0,
              subscriptionStart: order.startDate || new Date(),
              subscriptionEnd: this.calculateEndDate(
                order.startDate || new Date(),
                'weekly',
              ),
            });
            await this.relationateProducts(
              `${suscriptionCreate.stripeIdSuscription}`,
              `${paymentOrder.stripeIdInvoice}`,
              items,
            );
            console.log(suscriptionCreate, 'SUSCRIPCION');
          }

          if (period === 'monthly') {
            const suscriptionCreate = await ShoppingSuscription.create({
              interval: period,
              orderId: order.id,
              stripeIdSuscription: `sub_digybot_${Date.now()}`,
              organizationId: order.orgId,
              accountId: order.accountId,
              status: 'active',
              userId: order.userIdCreated,
              total: periodTotal || 0,
              subscriptionStart: order.startDate || new Date(),
              subscriptionEnd: this.calculateEndDate(
                order.startDate || new Date(),
                'monthly',
              ),
            });
            await this.relationateProducts(
              `${suscriptionCreate.stripeIdSuscription}`,
              `${paymentOrder.stripeIdInvoice}`,
              items,
            );
            console.log(suscriptionCreate, 'SUSCRIPCION');
          }

          if (period === 'quarterly') {
            const suscriptionCreate = await ShoppingSuscription.create({
              interval: period,
              orderId: order.id,
              stripeIdSuscription: `sub_digybot_${Date.now()}`,
              organizationId: order.orgId,
              accountId: order.accountId,
              status: 'active',
              userId: order.userIdCreated,
              total: periodTotal || 0,
              subscriptionStart: order.startDate || new Date(),
              subscriptionEnd: this.calculateEndDate(
                order.startDate || new Date(),
                'quarterly',
              ),
            });
            await this.relationateProducts(
              `${suscriptionCreate.stripeIdSuscription}`,
              `${paymentOrder.stripeIdInvoice}`,
              items,
            );
            console.log(suscriptionCreate, 'SUSCRIPCION');
          }

          if (period === 'semiannual') {
            const suscriptionCreate = await ShoppingSuscription.create({
              interval: period,
              orderId: order.id,
              stripeIdSuscription: `sub_digybot_${Date.now()}`,
              organizationId: order.orgId,
              accountId: order.accountId,
              status: 'active',
              userId: order.userIdCreated,
              total: periodTotal || 0,
              subscriptionStart: order.startDate || new Date(),
              subscriptionEnd: this.calculateEndDate(
                order.startDate || new Date(),
                'semiannual',
              ),
            });
            await this.relationateProducts(
              `${suscriptionCreate.stripeIdSuscription}`,
              `${paymentOrder.stripeIdInvoice}`,
              items,
            );
            console.log(suscriptionCreate, 'SUSCRIPCION');
          }

          if (period === 'annual') {
            const suscriptionCreate = await ShoppingSuscription.create({
              interval: period,
              orderId: order.id,
              stripeIdSuscription: `sub_digybot_${Date.now()}`,
              organizationId: order.orgId,
              accountId: order.accountId,
              status: 'active',
              userId: order.userIdCreated,
              total: periodTotal || 0,
              subscriptionStart: order.startDate || new Date(),
              subscriptionEnd: this.calculateEndDate(
                order.startDate || new Date(),
                'annual',
              ),
            });
            await this.relationateProducts(
              `${suscriptionCreate.stripeIdSuscription}`,
              `${paymentOrder.stripeIdInvoice}`,
              items,
            );
            console.log(suscriptionCreate, 'SUSCRIPCION');
          }
        }
      }
    }

    return await order.update(data);
  }

  async relationateProducts(
    subscriptionId: string | null,
    paymentId: string | null,
    products: any[],
  ) {
    for (const item of products) {
      await ShoppingProducts.update(
        { paymentId, subscriptionId },
        { where: { id: item.id } },
      );
    }
  }

  calculateEndDate(startDate: Date, billingPeriod: string): Date {
    const endDate = new Date(startDate);
    switch (billingPeriod) {
      case 'weekly':
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        endDate.setMonth(endDate.getMonth() + 1);
        break;
      case 'quarterly':
        endDate.setMonth(endDate.getMonth() + 3);
        break;
      case 'semiannual':
        endDate.setMonth(endDate.getMonth() + 6);
        break;
      case 'annual':
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
      default:
        throw new Error(`Invalid billing period: ${billingPeriod}`);
    }
    return endDate;
  }

  async getOrder(orderId: number) {
    const order = await ShoppingOrders.findByPk(orderId, {
      include: [
        {
          model: Contact,
          as: 'contact',
          attributes: ['id', 'name', 'number', 'email'],
        },
        { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          attributes: ['id', 'currencyISO'],
        },
        {
          model: Accounts,
          as: 'account',
          // Usar LEFT JOIN para no descartar órdenes que no tengan cuenta asociada
          required: false,
          attributes: ['id', 'name', 'organizacionId'],
        },
        {
          model: ShoppingPayments,
          as: 'payments',
          attributes: [
            'id',
            'amount',
            'status',
            'paymentMethod',
            'transactionId',
            'paymentDate',
            'paymentExpirationDate',
            'notes',
            'createdAt',
            'updatedAt',
          ],
          required: false,
        },
        {
          model: User,
          as: 'user',
          required: false,
          attributes: ['id', 'name', 'email'],
        },
        {
          model:ShoppingSuscription,
          as: 'subscriptions',
        }
      ],
    });

    if (!order) {
      throw new HttpException('Order not found', 404);
    }

    const products = await ShoppingProducts.findAll({
      where: { orderId },
      attributes: ['id', 'productId', 'quantity', 'price', 'currencyId', 'variantGroupId', 'variantValue'],
      include: [
        {
          model: Product,
          as: 'product',
          include: [
            {
              model: PreloadedFile,
              as: 'preloadedFile',
              attributes: ['url'],
            },
          ],
        },
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          attributes: ['id', 'currencyISO'],
        },
      ],
    });

    // Enriquecer productos con información de variantes si existen
    const enrichedProducts = await Promise.all(
      products.map(async (product) => {
        const productData = product.toJSON() as any;
        
        // Si el producto tiene variantGroupId y variantValue, buscar la variante completa
        if (productData.variantGroupId && productData.variantValue) {
          try {
            const variant = await ProductVariants.findOne({
              where: {
                variantGroupId: parseInt(productData.variantGroupId, 10),
                value: productData.variantValue,
              },
              include: [
                {
                  model: ProductVariantGroups,
                  as: 'variantGroup',
                  attributes: ['id', 'name', 'productId'],
                },
              ],
            });

            if (variant) {
              productData.variant = {
                id: variant.id,
                value: variant.value,
                stripeIdProduct: variant.stripeIdProduct,
                variantGroup: {
                  id: variant.variantGroup?.id,
                  name: variant.variantGroup?.name,
                  productId: variant.variantGroup?.productId,
                },
              };
            }
          } catch (error) {
            console.error('Error al obtener información de variante:', error);
            // Si hay error, continuar sin la información de variante
          }
        }

        return productData;
      }),
    );

    // Calcular totales de pagos
    const totalPaid =
      order.payments?.reduce((sum, payment) => {
        if (payment.status === 'completed') {
          const amount = Number(payment.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }
        return sum;
      }, 0) || 0;

    const totalPending =
      order.payments?.reduce((sum, payment) => {
        if (payment.status === 'pending') {
          const amount = Number(payment.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }
        return sum;
      }, 0) || 0;

    const orderTotal = enrichedProducts.reduce((sum, product) => {
      const price = Number(product.price);
      const quantity = Number(product.quantity);
      return (
        sum + (isNaN(price) ? 0 : price) * (isNaN(quantity) ? 0 : quantity)
      );
    }, 0);

    return {
      order: {
        id: order.id,
        total: orderTotal,
        orgId: order.orgId,
        contactId: order.contactId,
        statusId: order.statusId,
        currencyId: order.currencyId,
        currencyISO: order.currency?.currencyISO,
        isRecurring: order.isRecurring,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        contact: order.contact,
        status: order.status,
        stripePaymentLink: order.stripePaymentLink,
        user: order.user,
        account: (order as any).account || null,
      },
      products: enrichedProducts,
      payments: {
        items: order.payments || [],
        summary: {
          totalPaid,
          totalPending,
          totalPayments: order.payments?.length || 0,
          orderTotal,
          remainingBalance: orderTotal - totalPaid,
        },
      },
      suscription: order.subscriptions || null
    };
  }

  async createOrder(data: CreateOrderDto, userIdCreated: number) {
    // Validar currencyId y existencia de moneda
    if (!data.currencyId) {
      throw new Error('currencyId es requerido');
    }
    const currency = await SuscriptionCurrencies.findByPk(data.currencyId);
    if (!currency) {
      throw new Error(`Moneda no encontrada (currencyId=${data.currencyId})`);
    }
    // Si no se especifica statusId, usar el status por defecto (1 = pending)
    const statusId = data.statusId || 1;

    const sequelize = ShoppingOrders.sequelize;
    if (!sequelize) {
      throw new Error('No se pudo obtener la conexión a la base de datos');
    }

    const result = await sequelize.transaction(async (transaction) => {
      // Crear la orden principal
      const newOrder = await ShoppingOrders.create(
        {
          orgId: data.orgId,
          contactId: data.contactId,
          statusId: statusId,
          startDate: data.startDate ? new Date(data.startDate) : null,
          accountId: data.accountId,
          currencyId: data.currencyId,
          userIdCreated: userIdCreated,
        },
        { transaction },
      );

      // Asegurarnos de tener el ID de la orden
      await newOrder.reload({ transaction });
      const orderId = Number(newOrder.id);



      if (!orderId) {
        throw new Error('No se generó ID de la orden al crear ShoppingOrders');
      }


      const contact = await Contact.findOne({ where: { id: data.contactId, organizacionId: data.orgId }, transaction });


      if(!contact){        
        throw new HttpException(`Esta cuenta no tiene un contacto asociado o no existe`, 404);
      }


      const order = await ShoppingOrders.findByPk(orderId, { transaction });





        if(!contact.accountId){
          const account =  await Accounts.create({
          organizacionId: contact.organizacionId,
          name: `${contact.name}`,
          primaryContactId: order.contactId,
        },{ transaction });

        order.accountId = account.id;

        contact.accountId = account.id;
        await contact.save({ transaction });

        await order.save({ transaction });




      }else{
        order.accountId = contact.accountId;
        await order.save({ transaction });


      }
      


      // Crear los productos de la orden y verificar si hay productos recurrentes
      let hasRecurringProducts = false;
      const orderProducts = await Promise.all(
        data.products.map(async (product) => {
          // Verificar que el producto existe
          const existingProduct = await Product.findByPk(product.productId, {
            transaction,
          });
          if (!existingProduct) {
            throw new Error(`Product with ID ${product.productId} not found`);
          }

          // Verificar si el producto es recurrente basado en el campo productType
          if (existingProduct.productType === 'recurring') {
            hasRecurringProducts = true;
          }

          // Log de diagnóstico por si queda null en DB
          console.log(
            '[createOrder] Creando ShoppingProduct con orderId=',
            orderId,
            ' productId=',
            product.productId,
          );
          return await ShoppingProducts.create(
            {
              orderId: orderId,
              productId: product.productId,
              quantity: product.quantity,
              price: product.price,
              currencyId: data.currencyId,
              variantGroupId: product.variantGroupId || null,
              variantValue: product.variantValue || null,
            },
            { transaction },
          );
        }),
      );

      // Calcular total de la orden
      const orderTotal = data.products.reduce((sum, product) => {
        const price = Number(product.price);
        const quantity = Number(product.quantity);
        return (
          sum + (isNaN(price) ? 0 : price) * (isNaN(quantity) ? 0 : quantity)
        );
      }, 0);

      // Actualizar el total y el flag de recurrente en la orden
      await newOrder.update(
        {
          total: orderTotal,
          isRecurring: hasRecurringProducts,
        },
        { transaction },
      );

      // Retornar la orden completa con sus relaciones (dentro de la transacción)
      const completeOrder = await ShoppingOrders.findByPk(newOrder.id, {
        include: [
          { model: Contact, as: 'contact', attributes: ['id', 'name'] },
          { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
          {
            model: SuscriptionCurrencies,
            as: 'currency',
            attributes: ['id', 'currencyISO'],
          },
          {
            model: ShoppingPayments,
            as: 'payments',
            attributes: [
              'id',
              'amount',
              'status',
              'paymentMethod',
              'transactionId',
              'paymentDate',
              'notes',
            ],
            required: false,
          },
        ],
        transaction,
      });

      return { completeOrder, orderProducts };
    });

    // Si se solicita crear link de pago (requiere credencial de Stripe)
    if (data.idStripeCredential) {
      // Recuperar productos con datos de producto para mapeo a Stripe
      const currencyISO = (currency.currencyISO || '').toLowerCase();

      // Si el cliente envía productos con detalles (billingType, product, interval, currency), usar esos
      let mappedProducts: ReturnType<
        EComeerceOrdersService['mapProductsForStripe']
      > = [];
      if (
        Array.isArray(data.products) &&
        data.products.length > 0 &&
        (Object.prototype.hasOwnProperty.call(
          data.products[0] as any,
          'product',
        ) ||
          Object.prototype.hasOwnProperty.call(
            data.products[0] as any,
            'billingType',
          ))
      ) {
        mappedProducts = this.mapClientProductsForStripe(
          data.products as any[],
          currencyISO,
        );
      } else {
        // Caso contrario, mapear desde BD
        const productsForStripe = await ShoppingProducts.findAll({
          where: { orderId: result.completeOrder.id },
          attributes: ['id', 'productId', 'quantity', 'price', 'variantGroupId', 'variantValue'],
          include: [
            {
              model: Product,
              as: 'product',
              attributes: [
                'name',
                'description',
                'productType',
                'billingPeriod',
              ],
            },
          ],
        });
        mappedProducts = this.mapProductsForStripe(
          productsForStripe,
          currencyISO,
        );
      }

      // Crear el enlace de pago en Stripe
      await this._stripeDigybotService.createPaymentLinkFromOrder({
        order: {
          id: result.completeOrder.id,
          total: result.completeOrder.total,
          contactId: result.completeOrder.contactId,
          orgId: data.orgId,
          contact: {
            name: result.completeOrder.contact?.name || '',
            email: '',
            phone: '',
          },
        },
        products: mappedProducts,
      });
    }

    return {
      order: result.completeOrder,
      products: result.orderProducts,
      currency: { id: currency.id, currencyISO: currency.currencyISO },
    };
  }

  private mapProductsForStripe(
    products: Array<ShoppingProducts & { product?: Product | null }>,
    currencyISO: string,
  ): Array<{
    id: number;
    productId: number;
    quantity: number;
    price: string;
    currency: string;
    billingType: 'recurrente' | 'puntual';
    interval?: 'day' | 'week' | 'month' | 'year';
    product: { name: string; description: string };
    variantGroupId?: string;
    variantValue?: string;
  }> {
    const mapBillingPeriodToInterval = (
      period?: string,
    ): 'day' | 'week' | 'month' | 'year' | undefined => {
      if (!period) return undefined;
      const p = period.toLowerCase();
      if (p === 'weekly') return 'week';
      if (p === 'monthly') return 'month';
      if (p === 'annual') return 'year';
      if (p === 'quarterly') return 'month'; // TODO: interval_count=3 si se soporta
      if (p === 'semiannual') return 'month'; // TODO: interval_count=6 si se soporta
      return undefined;
    };

    return products.map(
      (
        p,
      ): {
        id: number;
        productId: number;
        quantity: number;
        price: string;
        currency: string;
        billingType: 'recurrente' | 'puntual';
        interval?: 'day' | 'week' | 'month' | 'year';
        product: { name: string; description: string };
        variantGroupId?: string;
        variantValue?: string;
      } => ({
        id: p.id,
        productId: p.productId,
        quantity: Number(p.quantity),
        price: Number(p.price).toFixed(2),
        currency: currencyISO,
        billingType:
          p.product?.productType === 'recurring'
            ? ('recurrente' as 'recurrente')
            : ('puntual' as 'puntual'),
        interval:
          p.product?.productType === 'recurring'
            ? mapBillingPeriodToInterval(p.product?.billingPeriod)
            : undefined,
        product: {
          name: p.product?.name || '',
          description: p.product?.description || '',
        },
        variantGroupId: p.variantGroupId || undefined,
        variantValue: p.variantValue || undefined,
      }),
    );
  }

  private mapClientProductsForStripe(
    products: Array<{
      id?: number;
      productId: number;
      quantity: number | string;
      price: number | string;
      currency?: string;
      billingType?: string;
      interval?: string;
      product?: { name?: string; description?: string };
      variantGroupId?: string;
      variantValue?: string;
    }>,
    fallbackCurrencyISO: string,
  ): Array<{
    id: number;
    productId: number;
    quantity: number;
    price: string;
    currency: string;
    billingType: 'recurrente' | 'puntual';
    interval?: 'day' | 'week' | 'month' | 'year';
    product: { name: string; description: string };
    variantGroupId?: string;
    variantValue?: string;
  }> {
    const allowedIntervals = new Set(['day', 'week', 'month', 'year']);

    const normalizeInterval = (
      val?: string,
    ): 'day' | 'week' | 'month' | 'year' | undefined => {
      if (!val) return undefined;
      const v = val.toLowerCase();
      return allowedIntervals.has(v as any) ? (v as any) : undefined;
    };

    return products.map((p, idx) => {
      const priceNum = Number(p.price);
      const qtyNum = Number(p.quantity);
      const currency = (p.currency || fallbackCurrencyISO || '').toLowerCase();
      const billingType: 'recurrente' | 'puntual' =
        p.billingType === 'recurrente' ? 'recurrente' : 'puntual';
      const interval =
        billingType === 'recurrente'
          ? normalizeInterval(p.interval || 'month')
          : undefined;
      return {
        id: p.id ?? idx + 1,
        productId: p.productId,
        quantity: isNaN(qtyNum) ? 1 : qtyNum,
        price: isNaN(priceNum) ? '0.00' : priceNum.toFixed(2),
        currency,
        billingType,
        interval,
        product: {
          name: p.product?.name || '',
          description: p.product?.description || '',
        },
        variantGroupId: p.variantGroupId || undefined,
        variantValue: p.variantValue || undefined,
      };
    });
  }

  async searchUser() {
    return await User.findOne({
        where: {
          email: "vls@digybot.io",
        },
      }
    );
  }
}
