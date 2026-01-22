# 📊 DIAGRAMA ARQUITECTURA - MERCADO PAGO

## 🏗️ ARQUITECTURA GENERAL DEL SISTEMA

```
┌───────────────────────────────────────────────────────────────────────────┐
│                          CLIENTE (NAVEGADOR WEB)                          │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                    FRONTEND APPLICATION                             │ │
│  │  - React / Angular / Vue.js                                         │ │
│  │  - UI de Checkout                                                   │ │
│  │  - Gestión de carritos                                              │ │
│  └──────────────────────────┬──────────────────────────────────────────┘ │
│                             │                                             │
│                             │ HTTP/HTTPS                                  │
│                             ▼                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │              JWT Token Interceptor                                  │ │
│  │  Authorization: Bearer eyJhbGc...                                   │ │
│  └──────────────────────────┬──────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────┘
                              │
                              │ REST API
                              ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                      BACKEND - NESTJS (NODE.JS)                           │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │              MERCADO PAGO DIGYBOT CONTROLLER                        │ │
│  │  @UseInterceptors(IsAuthInterceptor)                                │ │
│  │                                                                      │ │
│  │  POST   /mercado-pago-digybot/credentials                           │ │
│  │  GET    /mercado-pago-digybot/credentials                           │ │
│  │  GET    /mercado-pago-digybot/credentials/:id                       │ │
│  │  PUT    /mercado-pago-digybot/credentials/:id                       │ │
│  │  DELETE /mercado-pago-digybot/credentials/:id                       │ │
│  │  POST   /mercado-pago-digybot/create-checkout-link  ⭐              │ │
│  │                                                                      │ │
│  └──────────────────────────┬──────────────────────────────────────────┘ │
│                             │                                             │
│         ┌───────────────────┴───────────────────┐                        │
│         │                                       │                        │
│         ▼                                       ▼                        │
│  ┌────────────────────┐            ┌──────────────────────┐              │
│  │  SERVICE MAIN      │            │ SERVICE CONEXIÓN     │              │
│  │ (Checkout Logic)   │            │ (CRUD Credenciales)  │              │
│  │                    │            │                      │              │
│  │ • getAccessToken() │            │ • create()           │              │
│  │ • createCheckout   │            │ • findOne()          │              │
│  │   Link()           │            │ • update()           │              │
│  │ • createCheckout   │            │ • remove()           │              │
│  │   LinkFromOrder()  │            │ • findByOrganization │              │
│  │ • getPreferenceInfo│            │                      │              │
│  │                    │            └──────────────────────┘              │
│  └────────────────────┘                     │                            │
│         │                                   │                            │
│         │ Usa SDK                           │ Consulta                   │
│         ▼                                   ▼                            │
│  ┌────────────────────────────────────────────────────┐                │
│  │         SEQUELIZE ORM + TYPESCRIPT                 │                │
│  │                                                    │                │
│  │  Model: MercadoPagoCredential                      │                │
│  │  ├─ id: int                                        │                │
│  │  ├─ organizationId: int (FK)                       │                │
│  │  ├─ name: varchar(255)                             │                │
│  │  ├─ accessToken: text                              │                │
│  │  ├─ publicKey: varchar(255)                        │                │
│  │  ├─ webhookDigybot: varchar(255)                   │                │
│  │  ├─ webhookSign: varchar(255)                      │                │
│  │  └─ timestamps                                     │                │
│  │                                                    │                │
│  └────────────────────────────────────────────────────┘                │
│         │                                                               │
│         │ SQL Queries                                                  │
│         ▼                                                               │
│  ┌────────────────────────────────────────────────────┐                │
│  │         DATABASE - MYSQL                           │                │
│  │                                                    │                │
│  │  Table: MercadoPagoCredentials                     │                │
│  │  ├─ Almacena credenciales de MP                    │                │
│  │  ├─ Referencia a Organizaciones                    │                │
│  │  └─ Timestamps para auditoría                      │                │
│  │                                                    │                │
│  │  SELECT * FROM MercadoPagoCredentials              │                │
│  │  WHERE organizationId = ?                          │                │
│  │                                                    │                │
│  └────────────────────────────────────────────────────┘                │
│                                                                        │
│  MERCADOPAGO SDK (require('mercadopago'))                             │
│  ├─ mercadopago.configure({ access_token })                          │
│  ├─ mercadopago.preferences.create(preferences)                      │
│  └─ mercadopago.preferences.findById(id)                             │
│                                                                        │
└───────────────────────────────────────────────────────────────────────────┘
         │
         │ HTTP API Call
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                 MERCADO PAGO API SERVERS                                  │
│                                                                            │
│  URL: https://api.mercadopago.com/checkout/preferences                    │
│                                                                            │
│  Métodos:                                                                 │
│  ├─ POST   /checkout/preferences        → Crear preferencia               │
│  ├─ GET    /checkout/preferences/:id    → Obtener preferencia             │
│  └─ PUT    /checkout/preferences/:id    → Actualizar preferencia          │
│                                                                            │
│  Response: {                                                              │
│    "id": "247744577-xxxxx",                                               │
│    "init_point": "https://www.mercadopago.com/checkout/...",             │
│    "sandbox_init_point": "..."                                            │
│  }                                                                        │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
         │
         │ Retorna init_point
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    BACKEND → FRONTEND                                      │
│                                                                            │
│  Response: {                                                              │
│    "checkoutUrl": "https://www.mercadopago.com/checkout/v1/...",         │
│    "orderId": 123,                                                        │
│    "mercadoPagoPreferenceId": "247744577-xxxxx",                          │
│    "products": [...]                                                      │
│  }                                                                        │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
         │
         │ JSON Response
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                      CLIENTE (NAVEGADOR)                                   │
│                                                                            │
│  Frontend procesa respuesta:                                              │
│  ├─ Guarda orderId en localStorage                                        │
│  ├─ Redirige a checkoutUrl                                                │
│  └─ window.location.href = checkoutUrl                                    │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
         │
         │ Redirect
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│              MERCADO PAGO CHECKOUT PRO (Navegador)                        │
│                                                                            │
│  URL: https://www.mercadopago.com/checkout/v1/redirection?pref_id=xxxxx │
│                                                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐ │
│  │                  FORMULARIO DE PAGO                                  │ │
│  │                                                                      │ │
│  │  ├─ Datos del cliente (pre-llenados)                                │ │
│  │  │  ├─ Nombre                                                       │ │
│  │  │  ├─ Email                                                        │ │
│  │  │  └─ Teléfono                                                     │ │
│  │  │                                                                   │ │
│  │  ├─ Métodos de pago disponibles:                                    │ │
│  │  │  ├─ Tarjeta de crédito                                           │ │
│  │  │  ├─ Tarjeta de débito                                            │ │
│  │  │  ├─ Billetera virtual (Billetera MP)                             │ │
│  │  │  ├─ Transferencia bancaria                                       │ │
│  │  │  ├─ Efectivo / Pago en sucursal                                  │ │
│  │  │  └─ Cuotas sin interés                                           │ │
│  │  │                                                                   │ │
│  │  ├─ Resumen de orden                                                │ │
│  │  │  ├─ Productos                                                    │ │
│  │  │  ├─ Cantidades                                                   │ │
│  │  │  └─ Monto total                                                  │ │
│  │  │                                                                   │ │
│  │  ├─ Botón "Pagar"                                                   │ │
│  │  └─ Procesamiento de pago (3D Secure si aplica)                     │ │
│  │                                                                      │ │
│  └─────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
│  Cliente ingresa datos y completa el pago...                              │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
         │
         │ Procesamiento de Pago
         │
         ├─→ ✅ ÉXITO
         │     │
         │     ▼
         │   Redirige a: FRONTEND_DNS/payment-success?status=approved
         │
         ├─→ ❌ FALLO
         │     │
         │     ▼
         │   Redirige a: FRONTEND_DNS/payment-failure?status=rejected
         │
         └─→ ⏳ PENDIENTE
               │
               ▼
             Redirige a: FRONTEND_DNS/payment-pending?status=pending
```

---

## 🔄 FLUJO DE DATOS PASO A PASO

### Paso 1: Autenticación
```
Cliente → Frontend (con JWT Token)
         → Backend (incluye token en header)
         ✓ IsAuthInterceptor valida
```

### Paso 2: Crear Credencial
```
POST /mercado-pago-digybot/credentials
{
  "name": "Mi Cuenta",
  "accessToken": "APP_USR-xxxxx"
}
         ↓
Controller recibe request
         ↓
DTO valida { name, accessToken }
         ↓
Service CRUD → Sequelize
         ↓
INSERT INTO MercadoPagoCredentials
         ↓
Response: { id: 1, name: "Mi Cuenta", ... }
```

### Paso 3: Generar Checkout
```
POST /mercado-pago-digybot/create-checkout-link
{
  "order": { id, total, contact },
  "products": [ { name, price, quantity } ]
}
         ↓
Controller limpia datos (teléfono, etc.)
         ↓
Service obtiene accessToken de BD
         ↓
Mercado Pago SDK configure( access_token )
         ↓
Construir preferencia:
{
  items: [
    {
      title: "Producto",
      quantity: 2,
      unit_price: 75.00,
      currency_id: "ARS"
    }
  ],
  payer: {
    name: "Cliente",
    email: "cliente@example.com",
    phone: { number: "+549111234567" }
  },
  back_urls: {
    success: "https://app.com/success",
    failure: "https://app.com/failure"
  }
}
         ↓
mercadopago.preferences.create(preference)
         ↓
Mercado Pago API crea preferencia
         ↓
Response: {
  "id": "247744577-xxxxx",
  "init_point": "https://www.mercadopago.com/checkout/v1/..."
}
         ↓
Backend retorna:
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/v1/...",
  "orderId": 123,
  "mercadoPagoPreferenceId": "247744577-xxxxx"
}
         ↓
Frontend: window.location.href = checkoutUrl
         ↓
Cliente ve formulario de pago en Mercado Pago
         ↓
Cliente paga
         ↓
MP redirige según resultado
```

---

## 💾 ESTRUCTURA DE BASE DE DATOS

```
┌─────────────────────────────────────────────────────────┐
│            MYSQL DATABASE                               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Table: Organizaciones                                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │ id (PK) │ nombre │ email │ ... │                │  │
│  │ 1       │ Org A  │ ...   │     │                │  │
│  │ 2       │ Org B  │ ...   │     │                │  │
│  └──────────────────────────────────────────────────┘  │
│         ▲                                               │
│         │ FK                                            │
│         │                                               │
│  Table: MercadoPagoCredentials ✨ NUEVA                │
│  ┌──────────────────────────────────────────────────┐  │
│  │ id │ orgId(FK) │ name │ accessToken │ ...       │  │
│  │ 1  │ 1         │ MP-A │ APP_USR-... │           │  │
│  │ 2  │ 2         │ MP-B │ APP_USR-... │           │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  Relación: Organizaciones 1:N MercadoPagoCredentials   │
│  Una organización puede tener múltiples credenciales    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📡 INTEGRACIÓN CON OTROS MÓDULOS

```
┌──────────────────────────────────────────────────────────┐
│                  APP MODULE                              │
│                                                          │
│  Imports: [                                              │
│    StripeDigybotModule,      ← Stripe (existente)       │
│    MercadoPagoDigybotModule, ← Mercado Pago (NUEVO)     │
│    StripeAccountsModule,                                │
│    ShoppingPaymentsModule,                              │
│    WebhookModule,                                       │
│    // ... otros módulos                                 │
│  ]                                                       │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🎯 RESUMEN VISUAL

```
   CLIENTE
     ↓
  FRONTEND
     ↓
[Crea Checkout] → POST /mercado-pago-digybot/create-checkout-link
     ↓
   BACKEND
     ├─ Controller valida JWT
     ├─ Service obtiene accessToken de BD
     ├─ Construye preferencia
     └─ Llama API de Mercado Pago
     ↓
MERCADO PAGO
     ├─ Crea preferencia
     ├─ Genera init_point
     └─ Retorna al Backend
     ↓
   BACKEND
     └─ Retorna checkoutUrl al Frontend
     ↓
  FRONTEND
     └─ Redirige: window.location.href = checkoutUrl
     ↓
 CLIENTE EN CHECKOUT PRO DE MP
     ├─ Ve formulario de pago
     ├─ Ingresa datos
     └─ Paga
     ↓
  MERCADO PAGO
     ├─ Procesa pago
     ├─ Valida 3D Secure si aplica
     └─ Redirige según resultado
     ↓
  FRONTEND (URL de retorno)
     ├─ /payment-success    (✅ ÉXITO)
     ├─ /payment-failure    (❌ FALLO)
     └─ /payment-pending    (⏳ PENDIENTE)
```

---

**Diagrama completo de integración Mercado Pago en tu arquitectura** ✅

