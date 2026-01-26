import { Controller, Post, Get, Body, Param, Res } from '@nestjs/common';
import { MercadoPagoTestService } from './mercado-pago-test.service';

@Controller('mercado-pago-test')
export class MercadoPagoTestController {
  constructor(
    private readonly mercadoPagoTestService: MercadoPagoTestService,
  ) {}

  /**
   * 🧪 Endpoint simple para prueba rápida
   * POST /mercado-pago-test/create-simple-link
   * 
   * Body ejemplo:
   * {
   *   "productName": "Laptop Gaming",
   *   "productDescription": "Laptop de alta gama para gaming",
   *   "quantity": 1,
   *   "price": 1500.00,
   *   "currency": "MXN",
   *   "customerName": "Juan Pérez",
   *   "customerEmail": "juan@example.com",
   *   "customerPhone": "5512345678"
   * }
   */
  @Post('create-simple-link')
  async createSimpleLink(
    @Body()
    data: {
      productName: string;
      productDescription: string;
      quantity: number;
      price: number;
      currency: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
    },
  ): Promise<any> {
    const result = await this.mercadoPagoTestService.createSimpleCheckoutLink(
      data,
    );

    return {
      success: true,
      message: 'Link de pago creado exitosamente',
      data: result,
    };
  }

  /**
   * 🛒 Endpoint completo (similar a estructura Stripe)
   * POST /mercado-pago-test/create-checkout-link
   * 
   * Body ejemplo:
   * {
   *   "order": {
   *     "id": 123,
   *     "total": 2500.00,
   *     "contactId": 456,
   *     "contact": {
   *       "name": "María González",
   *       "email": "maria@example.com",
   *       "phone": "5598765432"
   *     }
   *   },
   *   "products": [
   *     {
   *       "id": 1,
   *       "productId": 10,
   *       "quantity": 2,
   *       "price": "1000.00",
   *       "currency": "MXN",
   *       "billingType": "puntual",
   *       "product": {
   *         "name": "Teclado Mecánico",
   *         "description": "Teclado mecánico RGB"
   *       }
   *     },
   *     {
   *       "id": 2,
   *       "productId": 11,
   *       "quantity": 1,
   *       "price": "500.00",
   *       "currency": "MXN",
   *       "billingType": "puntual",
   *       "product": {
   *         "name": "Mouse Gamer",
   *         "description": "Mouse óptico 16000 DPI"
   *       }
   *     }
   *   ]
   * }
   */
  @Post('create-checkout-link')
  async createCheckoutLink(
    @Body()
    data: {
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
    },
  ): Promise<any> {
    const result = await this.mercadoPagoTestService.createCheckoutLinkFromOrder(
      data,
    );

    return {
      success: true,
      message: 'Link de checkout creado exitosamente',
      data: result,
    };
  }

  /**
   * 📄 Obtener información de una preferencia
   * GET /mercado-pago-test/preference/:preferenceId
   */
  @Get('preference/:preferenceId')
  async getPreference(@Param('preferenceId') preferenceId: string): Promise<any> {
    const preference = await this.mercadoPagoTestService.getPreferenceInfo(
      preferenceId,
    );

    return {
      success: true,
      data: preference,
    };
  }

  /**
   * ✅ Página de éxito (redirección después del pago)
   * GET /mercado-pago-test/payment-success
   */
  @Get('payment-success')
  paymentSuccess(@Res() res): void {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pago Exitoso</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            text-align: center;
            max-width: 500px;
          }
          h1 { color: #4CAF50; margin-bottom: 20px; }
          p { color: #666; font-size: 18px; }
          .icon { font-size: 80px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">✅</div>
          <h1>¡Pago Exitoso!</h1>
          <p>Tu pago ha sido procesado correctamente.</p>
          <p>Recibirás un correo de confirmación pronto.</p>
        </div>
      </body>
      </html>
    `);
  }

  /**
   * ❌ Página de error
   * GET /mercado-pago-test/payment-failure
   */
  @Get('payment-failure')
  paymentFailure(@Res() res): void {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pago Fallido</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          }
          .container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            text-align: center;
            max-width: 500px;
          }
          h1 { color: #f44336; margin-bottom: 20px; }
          p { color: #666; font-size: 18px; }
          .icon { font-size: 80px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">❌</div>
          <h1>Pago Fallido</h1>
          <p>Hubo un problema al procesar tu pago.</p>
          <p>Por favor, intenta nuevamente.</p>
        </div>
      </body>
      </html>
    `);
  }

  /**
   * ⏳ Página de pendiente
   * GET /mercado-pago-test/payment-pending
   */
  @Get('payment-pending')
  paymentPending(@Res() res): void {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pago Pendiente</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
          }
          .container {
            background: white;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            text-align: center;
            max-width: 500px;
          }
          h1 { color: #ff9800; margin-bottom: 20px; }
          p { color: #666; font-size: 18px; }
          .icon { font-size: 80px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">⏳</div>
          <h1>Pago Pendiente</h1>
          <p>Tu pago está siendo procesado.</p>
          <p>Te notificaremos cuando se complete.</p>
        </div>
      </body>
      </html>
    `);
  }

  /**
   * 📊 Endpoint de salud del módulo
   * GET /mercado-pago-test/health
   */
  @Get('health')
  healthCheck(): any {
    return {
      status: 'ok',
      service: 'Mercado Pago Test Module',
      timestamp: new Date().toISOString(),
      endpoints: {
        simple: 'POST /mercado-pago-test/create-simple-link',
        full: 'POST /mercado-pago-test/create-checkout-link',
        preference: 'GET /mercado-pago-test/preference/:id',
        success: 'GET /mercado-pago-test/payment-success',
        failure: 'GET /mercado-pago-test/payment-failure',
        pending: 'GET /mercado-pago-test/payment-pending',
      },
    };
  }
}