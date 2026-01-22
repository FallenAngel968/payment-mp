import { HttpException, Injectable, Logger } from '@nestjs/common';
import Category from 'src/databases/sequelize/modelsDigybot/Category';
import PreloadedFile from 'src/databases/sequelize/modelsDigybot/PreloadedFile';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import ProductPrice from 'src/databases/sequelize/modelsDigybot/ProductPrices';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import ShoppingPayments from 'src/databases/sequelize/modelsDigybot/ShoppingPayments';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import { AddProductsDto, NewOrderDto } from './dto/orders.dto';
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
import { FrecuentProductsService } from './frecuent-products.service';
import { ShoppingFrecuentProducts } from 'src/databases/sequelize/modelsDigybot/ShoppingFrecuentProducts';
import { ShopPreferences } from 'src/databases/sequelize/modelsDigybot/ShopPreferences';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import sequelize from 'sequelize';
import ContactsTags from 'src/databases/sequelize/modelsDigybot/ContactsTags';
import Tags from 'src/databases/sequelize/modelsDigybot/Tags';
import CustomFieldsData from 'src/databases/sequelize/modelsDigybot/CustomFieldsData';
import User from 'src/databases/sequelize/modelsDigybot/User';
import ShoppingSuscription from 'src/databases/sequelize/modelsDigybot/ShoppingSuscription';
import Accounts from 'src/databases/sequelize/modelsDigybot/Accounts';

const statusES = {
  new: 'nuevo',
  pending: 'pendiente',
  completed: 'completado',
  paid: 'pagado',
  canceled: 'cancelado',
};

@Injectable()
export class ECommerceService {
  private readonly logger = new Logger(ECommerceService.name);

  constructor(
    private readonly apiMessagesService: MessagesDigybotApiService,
    private readonly frecuentProducsService: FrecuentProductsService,
  ) { }

  async getCategories(orderId: number) {
    const order = await ShoppingOrders.findByPk(orderId, {
      include: [
        {
          model: Ticket,
          as: 'ticket',
          attributes: ['id'],
          include: [
            {
              model: Whatsapp,
              as: 'whatsapp',
              attributes: ['organizacionId'],
            },
          ],
        },
      ],
    });

    if (!order) {
      throw new HttpException('order_not_found', 404);
    }

    return await Category.findAll({
      where: { organizacionId: order.ticket.whatsapp.organizacionId },
      attributes: ['id', 'name'],
    });
  }
  async getProducts(categoryId: number, currencyId: number = 2) {
    const products = await Product.findAll({
      include: [
        {
          model: Category,
          as: 'categories',
          where: { id: categoryId },
          attributes: [],
        },
        {
          model: ProductPrice,
          as: 'prices',
          attributes: ['price'],
          include: [
            {
              model: SuscriptionCurrencies,
              as: 'currency',
              attributes: ['currencyISO'],
              where: { id: currencyId },
              required: true,
            },
          ],
          required: true,
        },
        {
          model: PreloadedFile,
          as: 'preloadedFile',
          attributes: ['url'],
        },
      ],
      attributes: ['id', 'name', 'description', 'stock'],
      order: [['name', 'ASC']],
    });

    const formattedProducts = products.map((product) => {
      // Si hay múltiples precios, aquí solo tomamos el primero
      // const priceData = product.prices[0] || {};
      const priceData =
        product.prices && product.prices[0] ? product.prices[0] : null;
      return {
        productId: product.id,
        name: product.name,
        description: product.description,
        stock: product.stock,
        price: priceData ? priceData.price : null,
        currencyISO:
          priceData && priceData.currency
            ? priceData.currency.currencyISO
            : null,
        image: product.preloadedFile.url,
      };
    });
    return { products: formattedProducts };
  }

  async newShoppingOrder(newOrderDto: NewOrderDto) {
    try {
      let shoppingOrder = await ShoppingOrders.findOne({
        where: { ticketId: newOrderDto.ticketId },
        include: [
          {
            model: ShoppingStatus,
            as: 'status',
            where: { name: 'new' },
            attributes: [],
          },
        ],
        attributes: ['id'],
      });

      const ticket = await Ticket.findByPk(newOrderDto.ticketId, {
        attributes: ['contactId'],
      });

      if (!shoppingOrder) {
        const status = await ShoppingStatus.findOne({
          where: { id: 1 },
          attributes: ['id'],
        });

        shoppingOrder = await ShoppingOrders.create({
          statusId: status.id,
          ticketId: newOrderDto.ticketId,
          contactId: ticket.contactId,
        });
      }

      await ShoppingOrders.update(
        {
          statusId: 5,
        },
        {
          where: { contactId: ticket.contactId, statusId: 2 },
        },
      );

      const org = await Whatsapp.findOne({
        include: [
          {
            model: Ticket,
            as: 'tickets',
            where: { id: newOrderDto.ticketId },
            attributes: [],
          },
          {
            model: Organizacion,
            as: 'organizacion',
            attributes: ['nombre'],
          },
        ],
        attributes: [],
      });

      if (newOrderDto.addFrecuentProducts) {
        const products = await ShoppingFrecuentProducts.findAll({
          limit: 3,
          where: { contactId: ticket.contactId },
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
                  where: {
                    currencyId: newOrderDto.currencyId
                      ? newOrderDto.currencyId
                      : 2,
                  },
                  required: true,
                },
              ],
            },
          ],
          order: [['quantity', 'DESC']],
        });

        for (const frecuentProduct of products) {
          ShoppingProducts.create({
            orderId: shoppingOrder.id,
            productId: frecuentProduct.productId,
            quantity: 1,
            price: frecuentProduct.product.prices[0].price,
          });
        }

        shoppingOrder.update({
          statusId: 2,
        });
      }

      const subdomainOrg = await this.replaceSpecialChars(
        org.organizacion.nombre,
      );
      return { link: `${subdomainOrg}/${shoppingOrder.id}` };
    } catch (error) {
      console.log('error', error);
      throw new HttpException('Error_creating_shopping_cart', 404);
    }
  }

  async getPendingOrders(contactId: number) {
    const orders = await ShoppingOrders.findAll({
      where: { contactId },
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          where: { id: 2 },
          attributes: [],
        },
      ],
      attributes: ['id', 'createdAt', 'updatedAt'],
      order: [['updatedAt', 'ASC']],
    });

    const hasPendingOrders = orders.length > 0;

    return { orders, hasPendingOrders };
  }

  async getOrderDetails(orderId: number) {
    const products = await ShoppingProducts.findAll({
      where: { orderId },
      attributes: ['id', 'productId', 'quantity', 'price'],
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['name', 'description'],
          include: [
            {
              model: PreloadedFile,
              as: 'preloadedFile',
              attributes: ['url'],
            },
          ],
        },
      ],
    });

    const order = await ShoppingOrders.findByPk(orderId, {
      attributes: ['id', 'total', 'orgId', 'createdAt', 'updatedAt'],
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['id', 'name'],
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
          ],
          required: false,
        },
      ],
    });

    const formattedProducts = products.map((product) => {
      return {
        productId: product.productId,
        name: product.product.name,
        description: product.product.description,
        price: product.price,
        image: product.product.preloadedFile.url,
        quantity: product.quantity,
      };
    });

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

    return {
      order: {
        id: order.id,
        total: order.total,
        orgId: order.orgId,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        status: order.status,
      },
      products: formattedProducts,
      payments: {
        items: order.payments || [],
        summary: {
          totalPaid,
          totalPending,
          totalPayments: order.payments?.length || 0,
        },
      },
    };
  }

  async cancelOrder(orderId: number) {
      // ELIMINAR LOS PRODUICTOS
     await ShoppingProducts.destroy({
      where: { orderId },
    });
    
    // Eliminar los pagos asociados a la orden
     await ShoppingPayments.destroy({
      where: { orderId },
    });
 
    //ELIMINSAR LAS SUSCRIPCIONES
    await ShoppingSuscription.destroy({
      where: { orderId },
    });
    // Eliminar la orden 
    await ShoppingOrders.destroy({
      where: { id: orderId },
    });

    return true;
  }

  async saveProducts(productsDto: AddProductsDto) {
    const currentOrder = await ShoppingOrders.findByPk(productsDto.orderId, {
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['name'],
        },
      ],
    });
    if (!currentOrder) {
      throw new HttpException('Order_not_found', 404);
    }

    // Validar que la orden no esté completada si es 1 o 2 continuar pero si es 3,4,5,6,7,8,9,10 no permitir agregar productos
    if (currentOrder.statusId > 2) {
      throw new HttpException('Order_completed', 404);
    }

    const existingProducts = await ShoppingProducts.findAll({
      where: { orderId: productsDto.orderId },
    });

    // Crear un mapa de productos existentes
    const existingProductsMap = new Map<number, ShoppingProducts>();
    existingProducts.forEach((product) => {
      existingProductsMap.set(product.productId, product);
    });

    const newProductIds = new Set<number>();

    for (const product of productsDto.products) {
      newProductIds.add(product.productId);
      if (existingProductsMap.has(product.productId)) {
        // Actualizar producto existente
        ShoppingProducts.update(
          {
            quantity: product.quantity,
            price: product.price,
          },
          {
            where: {
              orderId: productsDto.orderId,
              productId: product.productId,
            },
          },
        );
      } else {
        // Agregar nuevo producto
        ShoppingProducts.create({
          orderId: productsDto.orderId,
          productId: product.productId,
          quantity: product.quantity,
          price: product.price,
        });
      }
    }
    const productsToDelete = existingProducts.filter(
      (product) => !newProductIds.has(product.productId),
    );
    const deletions = productsToDelete.map((product) =>
      ShoppingProducts.update(
        { deletedAt: new Date() },
        {
          where: { orderId: productsDto.orderId, productId: product.productId },
        },
      ),
    );

    let totalPrice = 0;
    if (productsDto.isCompleted) {
      let message = `🎉 ¡Pedido completado con éxito! 🛍️\nAquí tienes el resumen de tu orden:\n`;
      for (const product of productsDto.products) {
        const currentProduct = await Product.findByPk(product.productId, {
          attributes: ['name', 'description'],
        });
        message += `\n🛒*Producto:* ${currentProduct.name}\n📝 *Descripción:* ${currentProduct.description}\n🔢 *Cantidad:* ${product.quantity}\n💲 *Precio:* $${product.price} \n`;
        totalPrice += product.price * product.quantity;
      }
      message += `\n💰 *Total:* $${totalPrice}`;
      const order = await ShoppingOrders.findByPk(productsDto.orderId, {
        include: [
          {
            model: Ticket,
            as: 'ticket',
            attributes: ['idSourceInformation'],
            include: [
              {
                model: Whatsapp,
                as: 'whatsapp',
                attributes: ['id'],
                include: [
                  {
                    model: Setting,
                    as: 'settings',
                    attributes: ['value'],
                  },
                ],
              },
            ],
          },
        ],
      });
      this.apiMessagesService.sendMessage({
        message,
        ticketId: order.ticketId,
        idSourceInformation: order.ticket.idSourceInformation,
        optionsPersonalized: [],
        whatsappToken: order.ticket.whatsapp.settings[0].value,
      });

      this.frecuentProducsService.saveFrecuentProducts({
        contactId: order.contactId,
        products: productsDto.products,
      });
    }

    const statusId = productsDto.isCompleted ? 3 : 2;

    await ShoppingOrders.update(
      {
        statusId,
        total: totalPrice,
      },
      {
        where: { id: productsDto.orderId },
      },
    );

    return { message: 'Products added' };
  }

  async getOrdersHistory(contactId: number) {
 const ordersHistory = await ShoppingOrders.findAll({
  where: { contactId },
  attributes: ['id', 'total', 'isRecurring', 'createdAt', 'updatedAt'],
  include: [
    {
      model: ShoppingStatus,
      as: 'status',
      attributes: ['id', 'name'],
    },
    {
      model: ShoppingPayments,
      as: 'payments',
      attributes: [
        'id',
        'amount',
        'status',
        'paymentMethod',
        'paymentDate',
        'paymentExpirationDate',
        'createdAt',
        'notes',
      ],
      required: false,
      separate: true, // 🔹 clave para ordenar sub-array
      order: [['paymentDate', 'ASC']],
    },
  ],
  order: [['createdAt', 'DESC']],
});


    const formattedOrders = await Promise.all(
      ordersHistory.map(async (order) => {
        // Calcular resumen de pagos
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

        const totalRefunded =
          order.payments?.reduce((sum, payment) => {
            if (payment.status === 'refunded') {
              const amount = Number(payment.amount);
              return sum + (isNaN(amount) ? 0 : amount);
            }
            return sum;
          }, 0) || 0;

        // Obtener información de productos de esta orden
        const orderProducts = await ShoppingProducts.findAll({
          where: {
            orderId: order.id,
            deletedAt: null,
          },
          attributes: ['quantity'],
        });

        // Calcular total de productos
        const totalProducts = orderProducts.reduce((sum, product) => {
          return sum + product.quantity;
        }, 0);

        const productCount = orderProducts.length;

        // Calcular balance pendiente de pago
        const balanceDue = (order.total || 0) - totalPaid;

        return {
          id: order.id,
          total: order.total || 0,
          isRecurring: order.isRecurring,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          paymentsHistory: order.payments || [],
          status: {
            id: order.status?.id,
            name: order.status?.name,
          },
          productsInfo: {
            totalItems: totalProducts,
            uniqueProducts: productCount,
          },
          paymentsInfo: {
            totalPaid,
            totalPending,
            totalRefunded,
            balanceDue: balanceDue > 0 ? balanceDue : 0,
            totalPayments: order.payments?.length || 0,
          },
        };
      }),
    );

    return { ordersHistory: formattedOrders };
  }

  async getOrdersHistoryBot(
    contactId: number,
    page: number = 1,
    pageSize: number = 10,
  ) {
    const ordersHistory = await ShoppingOrders.findAll({
      where: { contactId },
      attributes: ['id', 'updatedAt'],
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['name'],
        },
      ],
      limit: pageSize,
      offset: (page - 1) * pageSize,
      order: [['updatedAt', 'ASC']],
    });

    const ordersCount = await ShoppingOrders.count({
      where: { contactId },
    });

    const nextPage = page * pageSize < ordersCount ? page + 1 : null;

    const formattedOrders:any = ordersHistory.map((order) => {
      return {
        description: moment.utc(order.updatedAt).format('DD-MM-YYYY HH:mm'),
        title: order.id,
      };
    });

    if (nextPage) {
      formattedOrders.push({
        title: 'Ver mas',
        description: '',
      });
    }
    return { ordersHistory: formattedOrders, nextPage };
  }

  async getBotOrderDetails(orderId: number, lang: string = 'es') {
    const products = await ShoppingProducts.findAll({
      where: { orderId },
      attributes: ['id', 'productId', 'quantity', 'price'],
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['name', 'description'],
        },
      ],
    });

    const order = await ShoppingOrders.findByPk(orderId, {
      attributes: [],
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['name'],
        },
      ],
    });

    let orderText = '';
    let totalPrice = 0;

    for (const product of products) {
      const currentProduct = await Product.findByPk(product.productId, {
        attributes: ['name', 'description'],
      });
      orderText += `\n🛒*Producto:* ${currentProduct.name}\n📝 *Descripción:* ${currentProduct.description}\n🔢 *Cantidad:* ${product.quantity}\n💲 *Precio:* $${product.price} \n`;
      totalPrice += product.price * product.quantity;
    }
    const orderStatus =
      lang == 'en' ? order.status.name : statusES[order.status.name];
    orderText += `\n💰 *Total:* $${totalPrice}\n *📋 Estatus de la orden:* ${orderStatus}`;
    return { orderDetails: orderText };
  }

  async replaceSpecialChars(input: string) {
    input = input == 'DigybotUat' ? 'Bepensa-mx' : input;
    const specialCharsRegex = /[^a-zA-Z0-9_]/g;
    return input.replace(specialCharsRegex, '_');
  }

  async getOrderCompleteDetails(orderId: number) {
    const products = await ShoppingProducts.findAll({
      where: { orderId },
      attributes: ['id', 'productId', 'quantity', 'price'],
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['name', 'description'],
          include: [
            {
              model: PreloadedFile,
              as: 'preloadedFile',
              attributes: ['url'],
            },
          ],
        },
      ],
    });

    const order = await ShoppingOrders.findByPk(orderId, {
      attributes: [],
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: ['name'],
        },
        {
          model: Ticket,
          as: 'ticket',
          attributes: ['id'],
          include: [
            {
              model: Whatsapp,
              as: 'whatsapp',
              attributes: ['organizacionId', 'number'],
            },
          ],
        },
      ],
    });

    const formattedProducts = products.map((product) => {
      return {
        productId: product.productId,
        name: product.product.name,
        description: product.product.description,
        price: product.price,
        image: product.product.preloadedFile.url,
        quantity: product.quantity,
      };
    });

    const categories = await Category.findAll({
      where: { organizacionId: order.ticket.whatsapp.organizacionId },
      attributes: ['id', 'name'],
    });

    const shopPreferences = await ShopPreferences.findAll({
      where: { organizacionId: order.ticket.whatsapp.organizacionId },
      attributes: [
        'id',
        'primaryColor',
        'secondaryColor',
        'name',
        'lang',
        'privacyPolicy',
        'termsConditions',
      ],
      include: [
        {
          model: SuscriptionCurrencies,
          as: 'currency',
          attributes: ['id', 'currencyISO'],
        },
        {
          model: PreloadedFile,
          as: 'shopLogo',
          attributes: ['id', 'url'],
        },
        {
          model: PreloadedFile,
          as: 'backgroundImage',
          attributes: ['id', 'url'],
        },
      ],
    });

    return {
      categories,
      number: order.ticket.whatsapp.number,
      products: formattedProducts,
      shopPreferences,
      status: order.status.name,
    };
  }

  async searchProducts(orderId: number, searchParam: string = '') {
    const order = await ShoppingOrders.findByPk(orderId, {
      attributes: [],
      include: [
        {
          model: Ticket,
          as: 'ticket',
          attributes: ['id'],
          include: [
            {
              model: Whatsapp,
              as: 'whatsapp',
              attributes: ['organizacionId'],
            },
          ],
        },
      ],
    });

    const shopPreferences = await ShopPreferences.findOne({
      where: { organizacionId: order.ticket.whatsapp.organizacionId },
      attributes: ['id', 'currencyId'],
    });

    console.log('shopPreferences', shopPreferences);

    const { count, rows: products } = await Product.findAndCountAll({
      where: {
        [Op.or]: [
          { name: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` } },
          {
            description: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` },
          },
        ],
        organizacionId: order.ticket.whatsapp.organizacionId,
      },
      include: [
        {
          model: ProductPrice,
          as: 'prices',
          attributes: ['price'],
          include: [
            {
              model: SuscriptionCurrencies,
              as: 'currency',
              attributes: ['currencyISO'],
              where: { id: shopPreferences.currencyId },
              required: true,
            },
          ],
          required: true,
        },
        {
          model: PreloadedFile,
          as: 'preloadedFile',
          attributes: ['url'],
        },
      ],
      attributes: ['id', 'name', 'description', 'stock'],
      order: [['name', 'ASC']],
    });

    return { count };
  }

  async getPaymentsAnalytics(
    organizacionId: number,
    startDate: string,
    endDate: string,
  ) {
    // 1. Suma de pagos por status con filtro de fechas
    const paymentsByStatus = await ShoppingPayments.findAll({
      attributes: [
        'status',
        [
          sequelize.fn('SUM', sequelize.col('ShoppingPayments.amount')),
          'monto',
        ],
          [sequelize.fn('COUNT', sequelize.col('ShoppingPayments.id')), 'count'],
        
      ],
      where: sequelize.where(
        sequelize.fn(
          'DATE',
          sequelize.fn(
            'DATE_SUB',
            sequelize.col('ShoppingPayments.paymentDate'),
            sequelize.literal('INTERVAL 6 HOUR'),
          ),
        ), // Restamos 6 horas
        { [Op.between]: [startDate, endDate] },
      ),
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          where: { orgId: organizacionId },
        },
      ],
      group: ['status'],
      order: [[sequelize.literal('monto'), 'DESC']],
    });

    // 2. Suma de totales por status de orden
    const ordersByStatus = await ShoppingOrders.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('ShoppingOrders.total')), 'total'], // Especificamos la tabla
        [sequelize.col('status.name'), 'statusName'],
         [sequelize.col('status.icono'), 'icono'],
          [sequelize.col('status.color'), 'color'],
        [sequelize.fn('COUNT', sequelize.col('ShoppingOrders.id')), 'count'],
      ],
      where: {
        [Op.and]: [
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
          { orgId: organizacionId }, // condición adicional normal
          // puedes agregar más condiciones aquí
        ],
      },
      include: [
        {
          model: ShoppingStatus,
          as: 'status',
          attributes: [],
        },
      ],
      group: ['statusId', 'status.name'],
      order: [[sequelize.col('status.name'), 'ASC']],
    });


     // 3. Status de suscripciones que estuvieron activas en el rango de fechas
    const suscriptionsByStatus = await ShoppingSuscription.findAll({
      attributes: [
        [sequelize.fn('SUM', sequelize.col('ShoppingSuscription.total')), 'total'],
        [sequelize.fn('COUNT', sequelize.col('ShoppingSuscription.id')), 'count'],
        [sequelize.col('status'), 'status'],
      ],
      where: {
        [Op.and]: [
          { organizationId: organizacionId },
          // 👇 Lógica de solapamiento para suscripciones activas durante el rango
          {
            [Op.or]: [
              // Suscripciones con fecha de fin que estuvieron activas en el rango
              {
                [Op.and]: [
                  { subscriptionStart: { [Op.lte]: endDate } },    // Empezó antes o durante el rango
                  { subscriptionEnd: { [Op.gte]: startDate } }     // Terminó después o durante el rango
                ]
              },
              // Suscripciones activas sin fecha de fin
              {
                [Op.and]: [
                  { subscriptionStart: { [Op.lte]: endDate } },    // Empezó antes o durante el rango
                  { subscriptionEnd: { [Op.is]: null } }           // Sin fecha de fin (activa indefinidamente)
                ]
              }
            ]
          }
        ],
      },
      group: ['status'],
      order: [[sequelize.col('status'), 'ASC']],
    });


    // 4. Top 10 productos más vendidos
    const topProducts = await ShoppingProducts.findAll({
      where:{
         [Op.and]: [
          sequelize.where(
            sequelize.fn(
              'DATE',
              sequelize.fn(
                'DATE_SUB',
                sequelize.col('ShoppingProducts.createdAt'),
                sequelize.literal('INTERVAL 6 HOUR'),
              ),
            ),
            { [Op.between]: [startDate, endDate] },
          ),
        ],
      },  
      attributes: [
        [sequelize.fn('SUM', sequelize.col('price')), 'total'],
        [sequelize.col('product.name'), 'productName'],
        [sequelize.fn('COUNT', sequelize.col('ShoppingProducts.id')), 'count'],
      ],
      include: [
        {
          model: Product,
          where: {
            organizacionId: organizacionId,
          },
          attributes: [],
        },
      ],
      group: ['productId', 'product.name'],
      order: [[sequelize.literal('total'), 'DESC']],
      limit: 10,
    });

    const getPaymentStatusDetails = (status: string) => {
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

    return {
      paymentsByStatus: paymentsByStatus.map((payment) => {
      const statusDetails = getPaymentStatusDetails(payment.status);
      return {
        status: payment.status,
        monto: Number(payment.get('monto')),
        count: Number(payment.get('count')),
        icono: statusDetails.icono,
        color: statusDetails.color,
      };
      }),
      ordersByStatus: ordersByStatus.map((order) => ({
      statusName: order.get('statusName'),
      total: Number(order.get('total')),
      count: Number(order.get('count')),
      icono: order.get('icono'),
      color: order.get('color'),
      })),
      suscriptionsByStatus: suscriptionsByStatus.map((subs) => {
      const statusDetails = getPaymentStatusDetails(subs.status);
      return {
        status: subs.status,
        monto: Number(subs.get('total')),
        count: Number(subs.get('count')),
        icono: statusDetails.icono,
        color: statusDetails.color,
      };
      }),
      topProducts: topProducts.map((product) => ({
      productName: product.get('productName'),
      total: Number(product.get('total')),
      count: Number(product.get('count')),
      })),
    };
  }



  async editProductsOrder(id: string, products: any) {
    const old_products = await ShoppingProducts.destroy({
      where: { orderId: id },
    });

    const new_products = ShoppingProducts.bulkCreate(products);

    const totalPrice = products.reduce(
      (sum: any, product: any) =>
        sum + (Number(product.price) || 0) * (Number(product.quantity) || 0),
      0,
    );
    await ShoppingOrders.update(
      {
        total: totalPrice,
      },
      {
        where: { id },
      },
    );

    return { old_products, nuevos: products, totalPrice };
  }
}
