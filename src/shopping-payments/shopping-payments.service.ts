import {
  Injectable,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Op } from 'sequelize';
import ShoppingPayments from 'src/databases/sequelize/modelsDigybot/ShoppingPayments';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';
import ShoppingStatus from 'src/databases/sequelize/modelsDigybot/ShoppingStatus';
import { CreateShoppingPaymentDto } from './dto/CreateShoppingPaymentDto';
import { UpdateShoppingPaymentDto } from './dto/UpdateShoppingPaymentDto';
import { GetShoppingPaymentsDto } from './dto/GetShoppingPaymentsDto';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import ShoppingProducts from 'src/databases/sequelize/modelsDigybot/ShoppingProducts';
import Product from 'src/databases/sequelize/modelsDigybot/Product';
import Category from 'src/databases/sequelize/modelsDigybot/Category';
import ProductPrice from 'src/databases/sequelize/modelsDigybot/ProductPrices';
import PresetsPdf from 'src/databases/sequelize/modelsDigybot/PresetsPdf';

@Injectable()
export class ShoppingPaymentsService {
  private s3: S3Client;

  constructor() {
    this.s3 = new S3Client({
      region: process.env.S3_region!, // debe coincidir con la URL/endpoint
      credentials: {
        accessKeyId: process.env.S3_accessKeyId!,
        secretAccessKey: process.env.S3_secretAccessKey!,
      },
    });
  }
  mapToTemplate(data) {
    const productosText = data.order.products
      .map((p) => `${p.product.name.trim()} - $${p.price} x${p.quantity}`)
      .join('\n');

    return [
      {
        id: 1,
        text: data.order.contact.name,
        title: 'Cliente',
        x: 57,
        y: 235.78,
        isDragging: false,
        fontSize: 12,
        color: '#000000',
      },
      {
        id: 2,
        text: data.paymentDate
          ? new Date(data.paymentDate).toLocaleDateString('es-MX', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : new Date().toLocaleDateString('es-MX', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            }),
        title: 'Fecha',
        x: 438,
        y: 292.78,
        isDragging: false,
        fontSize: 12,
        color: '#000000',
      },
      {
        id: 3,
        text: data.order.contact.number,
        title: 'Teléfono',
        x: 57,
        y: 275.78,
        isDragging: false,
        fontSize: 12,
        color: '#000000',
      },
      {
        id: 4,
        text: productosText,
        title: 'Productos',
        x: 57,
        y: 295.78,
        isDragging: false,
        fontSize: 12,
        color: '#000000',
      },
      {
        id: 5,
        text: `$${data.amount}`,
        title: 'Total',
        x: 57,
        y: 335.78,
        isDragging: false,
        fontSize: 14,
        color: '#000000',
      },
      {
        id: 6,
        text: `#${data.orderId}`,
        title: 'No. de factura',
        x: 57,
        y: 360.78,
        isDragging: false,
        fontSize: 12,
        color: '#000000',
      },
    ];
  }

  async presetPaymentById(paymentId: number) {
    const payment = await ShoppingPayments.findByPk(paymentId, {
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          include: [
            {
              model: Contact,
              as: 'contact',
              attributes: ['id', 'name', 'number'],
            },
            { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
            {
              model: ShoppingProducts,
              as: 'products',
              include: [{ model: Product, as: 'product' }],
            },
          ],
        },
      ],
    });

    if (!payment) {
      throw new HttpException('Payment not found', 404);
    }

    return this.mapToTemplate(payment);
  }

  async loadFilePreset(
    key: string,
  ): Promise<{ buffer: Buffer; signedUrl: string }> {
    const command = new GetObjectCommand({
      Bucket: process.env.S3_Bucket!, // solo 'digybot-data-uat'
      Key: key, // ruta dentro del bucket, ej: 'digybot/Digybot UAT/file.pdf'
    });

    // Descargar archivo en backend
    const response = await this.s3.send(command);

    const streamToBuffer = (stream: Readable): Promise<Buffer> =>
      new Promise((resolve, reject) => {
        const chunks: any[] = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', () => resolve(Buffer.concat(chunks)));
      });

    const buffer = await streamToBuffer(response.Body as Readable);

    return { buffer, signedUrl: 'llave' };
  }

  async createPayment(data: CreateShoppingPaymentDto) {
    // Verificar que la orden existe
    const order = await ShoppingOrders.findByPk(data.orderId);
    if (!order) {
      throw new HttpException('Order not found', 404);
    }

    // Obtener la fecha actual
    const currentDate = new Date();

    // Crear el pago
    const payment = await ShoppingPayments.create({
      orderId: data.orderId,
      amount: data.amount,
      status: data.status || 'pending',
      paymentMethod: data.paymentMethod,
      transactionId: data.transactionId,
      paymentDate: data.paymentDate ? new Date(data.paymentDate) : currentDate,
      paymentExpirationDate: currentDate,
      notes: data.notes,
      metadata: data.metadata,
    });

    // Retornar el pago con la información de la orden
    return await this.getPaymentById(payment.id);
  }

  async getPayments(filters: GetShoppingPaymentsDto) {
    const whereConditions: any = {};

    // Filtrar por orderId si se proporciona
    if (filters.orderId) {
      whereConditions.orderId = filters.orderId;
    }

    // Filtrar por status si se proporciona
    if (filters.status) {
      whereConditions.status = filters.status;
    }

    // Filtrar por rango de fechas si se proporciona
    if (filters.startDate && filters.endDate) {
      whereConditions.paymentDate = {
        [Op.between]: [new Date(filters.startDate), new Date(filters.endDate)],
      };
    }

    const payments = await ShoppingPayments.findAll({
      where: whereConditions,
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          include: [
            { model: Contact, as: 'contact', attributes: ['id', 'name'] },
            { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return payments;
  }

  async getPaymentById(paymentId: number) {
    const payment = await ShoppingPayments.findByPk(paymentId, {
      include: [
        {
          model: ShoppingOrders,
          as: 'order',
          include: [
            { model: Contact, as: 'contact', attributes: ['id', 'name'] },
            { model: ShoppingStatus, as: 'status', attributes: ['id', 'name'] },
          ],
        },
      ],
    });

    if (!payment) {
      throw new HttpException('Payment not found', 404);
    }

    return payment;
  }

  async updatePayment(paymentId: number, data: UpdateShoppingPaymentDto) {
    const payment = await ShoppingPayments.findByPk(paymentId);
    if (!payment) {
      throw new HttpException('Payment not found', 404);
    }
    const updateData: any = { ...data };

    // Convertir fechas string a Date
    if (updateData.paymentDate) {
      updateData.paymentDate = new Date(updateData.paymentDate);
    }
    if (updateData.paymentExpirationDate) {
      updateData.paymentExpirationDate = new Date(
        updateData.paymentExpirationDate,
      );
    }

    // Lógica especial: si status es completed y no hay paymentDate
    if (
      updateData.status === 'completed' &&
      !updateData.paymentDate &&
      !payment.paymentDate
    ) {
      updateData.paymentDate = new Date();
    }

    await payment.update(updateData);

    return this.getPaymentById(paymentId);
  }

  async deletePayment(paymentId: number) {
    const payment = await ShoppingPayments.findByPk(paymentId);
    if (!payment) {
      throw new HttpException('Payment not found', 404);
    }

    await payment.destroy();
    return { message: 'Payment deleted successfully' };
  }

  async getPaymentsByOrderId(orderId: string) {
    const payments = await ShoppingPayments.findAll({
      where: { orderId },
      order: [['createdAt', 'DESC']],
    });

    return payments;
  }

  async getPaymentStats() {
    const stats = await ShoppingPayments.findAll({
      attributes: [
        'status',
        [ShoppingPayments.sequelize.fn('COUNT', '*'), 'count'],
        [
          ShoppingPayments.sequelize.fn(
            'SUM',
            ShoppingPayments.sequelize.col('amount'),
          ),
          'total_amount',
        ],
      ],
      group: ['status'],
    });

    return stats;
  }

  savePreset(data: any) {}

  async getPaquetesCb() {
    const productos = await Category.findAll({
      attributes: ['name'],
      where: {
        organizacionId: 87097,
      },
      include: [
        {
          attributes: ['id', 'name', 'description'],
          model: Product,
          include: [
            {
              model: ProductPrice,
              attributes: ['price'],
              where: {
                price: {
                  [Op.gt]: 0,
                },
              },
            },
          ],
        },
      ],
    });

    console.log(productos);

    const categoriasConProductos = productos.filter(
      (cat) => Array.isArray(cat.products) && cat.products.length > 0,
    );
    return this.mapPaquetesToCobertura(categoriasConProductos);
  }

  mapPaquetesToCobertura(paquetesRaw: any[]) {
    return paquetesRaw.map((categoria) => {
      // Buscar el primer producto de instalación
      const productoInstalacion = categoria.products.find((p) =>
        p.name.toLowerCase().includes('insta'),
      );

      // Mapear los paquetes normales (no instalación)
      const paquetes = categoria.products
        .filter((p) => !p.name.toLowerCase().includes('Instal'.toLowerCase()))
        .map((p) => ({
          id_paquete: p.id,
          velocidad: p.name,
          precioMXN: p.prices[0]?.price ?? null,
          descripcion: p.description,
        }));

      return {
        nombre: [categoria.name],
        id_costo_instalacion: productoInstalacion.id,
        costoInstalacion: productoInstalacion
          ? productoInstalacion.prices[0]?.price ?? null
          : null,
        incluye: productoInstalacion ? productoInstalacion.description : null,
        paquetes,
      };
    });
  }

  async savePresetPdf(data: any) {
    const preset = await PresetsPdf.create({
      name: data.name,
      organizacionId: data.organizacionId,
      elements: data.elements,
      pdfPreset: data.pdfPreset,
      dataSource: data.dataSource,
      idSourceInformation: data.idSourceInformation,
    });

    return preset;
  }

  async getAllPresetsPdf(organizacionId: number) {
    const presets = await PresetsPdf.findAll({
      where: { organizacionId },
    });
    return presets;
  }

  async updatePresetPdf(data: any) {
    const preset = await PresetsPdf.findByPk(data.id);
    if (!preset) {
      throw new HttpException('Preset not found', 404);
    }

    await preset.update({
      name: data.name,
      organizacionId: data.organizacionId,
      elements: data.elements,
      pdfPreset: data.pdfPreset,
      dataSource: data.dataSource,
      idSourceInformation: data.idSourceInformation,
    });

    return preset;
  }

  async deletePresetPdf(id: number, orgId: number) {
    const preset = await PresetsPdf.findOne({
      where: {
        id: id,
        organizacionId: orgId,
      },
    });
    if (!preset) {
      throw new HttpException('Preset not found', 404);
    }
    await preset.destroy();
    return { message: 'Preset deleted successfully' };
  }
}
