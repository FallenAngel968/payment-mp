# 🎯 Módulo Mercado Pago - Guía Rápida

## ¿Qué es esto?

Este módulo integra **Mercado Pago** como pasarela de pago en tu aplicación NestJS. Funciona exactamente como el módulo de Stripe.

---

## 🚀 Uso Rápido

### 1. Crear credencial (una sola vez)
```bash
POST /mercado-pago-digybot/credentials
{
  "name": "Mi Mercado Pago",
  "accessToken": "APP_USR-xxxxx"
}
```

### 2. Generar link de checkout
```bash
POST /mercado-pago-digybot/create-checkout-link
{
  "order": {...},
  "products": [...]
}
```

### 3. Obtener URL de pago
```json
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/...",
  "orderId": 123,
  "mercadoPagoPreferenceId": "xxxxx"
}
```

### 4. Redirigir cliente
```javascript
window.location.href = checkoutUrl;
```

---

## 📁 Estructura

```
mercado-pago-digybot/
├── dto/
│   ├── create-mercado-pago-credential.dto.ts
│   └── update-mercado-pago-credential.dto.ts
├── mercado-pago-digybot-connection/
│   ├── mercado-pago-digybot-connection.service.ts
│   └── mercado-pago-digybot-connection.service.spec.ts
├── mercado-pago-digybot.controller.ts
├── mercado-pago-digybot.module.ts
├── mercado-pago-digybot.service.ts
└── mercado-pago-digybot.service.spec.ts
```

---

## 📚 Documentación Completa

- **[MERCADO_PAGO_IMPLEMENTATION.md](../MERCADO_PAGO_IMPLEMENTATION.md)** - Arquitectura detallada
- **[MERCADO_PAGO_TESTING.md](../MERCADO_PAGO_TESTING.md)** - Ejemplos y testing
- **[MERCADO_PAGO_MIGRATION.md](../MERCADO_PAGO_MIGRATION.md)** - Scripts de BD
- **[MERCADO_PAGO_RESUMEN.md](../MERCADO_PAGO_RESUMEN.md)** - Resumen ejecutivo
- **[STRIPE_VS_MERCADOPAGO.md](../STRIPE_VS_MERCADOPAGO.md)** - Comparación con Stripe

---

## 🔑 Obtener Access Token

1. Ve a [Mercado Pago Developers](https://www.mercadopago.com/developers)
2. Crea una app
3. Copia tu `ACCESS_TOKEN` en credenciales
4. Úsalo en `POST /credentials`

---

## ✅ Todos los Endpoints

```
POST   /mercado-pago-digybot/credentials
GET    /mercado-pago-digybot/credentials
GET    /mercado-pago-digybot/credentials/:id
PUT    /mercado-pago-digybot/credentials/:id
DELETE /mercado-pago-digybot/credentials/:id
POST   /mercado-pago-digybot/create-checkout-link  ⭐
```

---

## 🔐 Requisitos

- ✅ Autenticación JWT (incluida)
- ✅ Organización en la BD
- ✅ Access Token válido de Mercado Pago
- ✅ Tabla MercadoPagoCredential (crear con migración)

---

**¿Dudas?** Ver documentación completa en archivos `.md` en raíz del proyecto.
