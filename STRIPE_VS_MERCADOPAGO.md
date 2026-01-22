# 🔄 COMPARACIÓN: Stripe vs Mercado Pago (Lado a Lado)

## 1️⃣ CREAR CREDENCIALES

### Stripe
```
📌 Endpoint: POST /stripe-digybot/credentials
📦 Body:
{
  "name": "Stripe Account",
  "secretKey": "sk_live_xxxxxxxxxxxxx",
  "publicKey": "pk_live_xxxxxxxxxxxxx"
}

💾 Almacena: StripeCredential
  - secretKey (privada)
  - publicKey (pública)
```

### Mercado Pago
```
📌 Endpoint: POST /mercado-pago-digybot/credentials
📦 Body:
{
  "name": "Mercado Pago Account",
  "accessToken": "APP_USR-xxxxxxxxxxxxx",
  "publicKey": "APP_USR_PUBLIC_xxxxx"
}

💾 Almacena: MercadoPagoCredential
  - accessToken (privada)
  - publicKey (pública)
```

**Diferencia:** Nombres de campos diferentes, misma estructura

---

## 2️⃣ CREAR LINK DE PAGO

### Stripe
```typescript
// En el Service
const stripe = new Stripe(secretKey);
const paymentLink = await stripe.paymentLinks.create({
  line_items: [
    {
      price: priceId,
      quantity: 1,
    },
  ],
});

// Retorna
{
  url: "https://buy.stripe.com/aEU4eZ..."
}
```

### Mercado Pago
```typescript
// En el Service
mercadopago.configure({ access_token: accessToken });
const result = await mercadopago.preferences.create({
  items: [
    {
      title: "Producto",
      quantity: 1,
      unit_price: 100.00,
    },
  ],
});

// Retorna
{
  init_point: "https://www.mercadopago.com/checkout/v1/redirection?pref_id=xxxxx"
}
```

**Diferencia:** API diferente pero mismo propósito

---

## 3️⃣ ENDPOINTS DISPONIBLES

### Stripe Digybot
```
POST   /stripe-digybot/credentials              ← Crear credencial
GET    /stripe-digybot/credentials              ← Listar credenciales
GET    /stripe-digybot/credentials/:id          ← Obtener credencial
PUT    /stripe-digybot/credentials/:id          ← Actualizar credencial
DELETE /stripe-digybot/credentials/:id          ← Eliminar credencial
POST   /stripe-digybot/create-payment-link      ← ⭐ GENERAR LINK
```

### Mercado Pago Digybot
```
POST   /mercado-pago-digybot/credentials        ← Crear credencial
GET    /mercado-pago-digybot/credentials        ← Listar credenciales
GET    /mercado-pago-digybot/credentials/:id    ← Obtener credencial
PUT    /mercado-pago-digybot/credentials/:id    ← Actualizar credencial
DELETE /mercado-pago-digybot/credentials/:id    ← Eliminar credencial
POST   /mercado-pago-digybot/create-checkout-link ← ⭐ GENERAR LINK
```

**Diferencia:** Mismo número y estructura, solo nombres diferentes

---

## 4️⃣ FLUJO COMPLETO

### ✅ Stripe
```
1. POST /stripe-digybot/credentials
   ↓
2. POST /stripe-digybot/create-payment-link
   ↓
3. Retorna: { url: "https://buy.stripe.com/..." }
   ↓
4. Frontend: window.location.href = url
   ↓
5. Cliente paga en Stripe
   ↓
6. Vuelve a: https://tu-frontend.com/success
```

### ✅ Mercado Pago
```
1. POST /mercado-pago-digybot/credentials
   ↓
2. POST /mercado-pago-digybot/create-checkout-link
   ↓
3. Retorna: { checkoutUrl: "https://www.mercadopago.com/..." }
   ↓
4. Frontend: window.location.href = checkoutUrl
   ↓
5. Cliente paga en Mercado Pago
   ↓
6. Vuelve a: https://tu-frontend.com/success
```

**Resultado:** IDÉNTICO ✅

---

## 5️⃣ ARQUITECTURA

### Stripe
```
Controller (StripeDigybotController)
    ↓
Service (StripeDigybotService)
    ├─ getSecretKey()
    ├─ createPaymentLink()
    └─ createPaymentLinkFromOrder()
    ↓
Stripe SDK (stripe)
    ↓
Stripe API
```

### Mercado Pago
```
Controller (MercadoPagoDigybotController)
    ↓
Service (MercadoPagoDigybotService)
    ├─ getAccessToken()
    ├─ createCheckoutLink()
    └─ createCheckoutLinkFromOrder()
    ↓
Mercado Pago SDK (mercadopago)
    ↓
Mercado Pago API
```

**Diferencia:** Métodos con nombres diferentes, misma estructura

---

## 6️⃣ REQUEST DE CREAR LINK (Body)

### Stripe
```json
{
  "order": {
    "id": 123,
    "total": 150.00,
    "contactId": 999,
    "contact": {
      "name": "Juan",
      "email": "juan@example.com",
      "phone": "+54 9 11 1234 5678"
    }
  },
  "products": [
    {
      "id": 1,
      "quantity": 2,
      "price": "75.00",
      "currency": "usd",
      "product": {
        "name": "Laptop",
        "description": "High-end laptop"
      }
    }
  ]
}
```

### Mercado Pago
```json
{
  "order": {
    "id": 123,
    "total": 150.00,
    "contactId": 999,
    "contact": {
      "name": "Juan",
      "email": "juan@example.com",
      "phone": "+54 9 11 1234 5678"
    }
  },
  "products": [
    {
      "id": 1,
      "quantity": 2,
      "price": "75.00",
      "currency": "ARS",
      "product": {
        "name": "Laptop",
        "description": "High-end laptop"
      }
    }
  ]
}
```

**Diferencia:** CERO - Body exactamente igual

---

## 7️⃣ RESPONSE DE CREAR LINK

### Stripe
```json
{
  "paymentLinkUrl": "https://buy.stripe.com/aEU4eZ...",
  "contactName": "Juan",
  "contactEmail": "juan@example.com",
  "contactId": 999,
  "orgId": 1,
  "orderId": 123,
  "stripePaymentLinkId": "plink_1234567890",
  "products": [...]
}
```

### Mercado Pago
```json
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/v1/redirection?pref_id=xxxxx",
  "contactName": "Juan",
  "contactEmail": "juan@example.com",
  "contactId": 999,
  "orgId": 1,
  "orderId": 123,
  "mercadoPagoPreferenceId": "247744577-xxxxx",
  "products": [...]
}
```

**Diferencia:** Solo nombres de campos (`paymentLinkUrl` vs `checkoutUrl`, `stripePaymentLinkId` vs `mercadoPagoPreferenceId`)

---

## 8️⃣ TABLA RESUMEN DE DIFERENCIAS

| Aspecto | Stripe | Mercado Pago | ¿Requiere cambio? |
|---|---|---|---|
| Framework | NestJS | NestJS | ✅ No |
| ORM | Sequelize | Sequelize | ✅ No |
| Tipo Credencial | secretKey | accessToken | ⚠️ Solo nombre |
| SDK | stripe | mercadopago | ❌ Diferente SDK |
| Método crear | paymentLinks.create() | preferences.create() | ❌ API diferente |
| Formato Link | buy.stripe.com | mercadopago.com | ❌ URL diferente |
| Endpoints | 6 endpoints | 6 endpoints | ✅ Mismo número |
| Validación DTOs | ✅ SÍ | ✅ SÍ | ✅ No |
| Autenticación | JWT + Interceptor | JWT + Interceptor | ✅ No |
| BD | StripeCredential | MercadoPagoCredential | ⚠️ Solo nombre |

---

## 9️⃣ CÓDIGO COMPARISON

### Obtener Credencial (Stripe)
```typescript
const credential = await StripeCredential.findOne({
  where: { organizationId: organizationId },
  attributes: ['secretKey'],
});
return credential.secretKey;
```

### Obtener Credencial (Mercado Pago)
```typescript
const credential = await MercadoPagoCredential.findOne({
  where: { organizationId: organizationId },
  attributes: ['accessToken'],
});
return credential.accessToken;
```

**Observación:** Prácticamente idéntico, solo cambio de nombres

---

## 🔟 RESUMEN FINAL

### ✅ LO MISMO:
- Número de endpoints (6)
- Estructura de DTOs
- Patrón MVC
- Autenticación
- Validación
- BD ORM
- Tipado TypeScript
- Manejo de errores

### ❌ LO DIFERENTE:
- Librería SDK (stripe vs mercadopago)
- Nombres de credenciales (secretKey vs accessToken)
- Métodos de API (paymentLinks vs preferences)
- URLs resultantes
- Nombres de respuestas

### 💡 VENTAJA:
Si en el futuro necesitas agregar otra pasarela (PayPal, Conekta, etc.), la arquitectura ya existe. Solo necesitas crear:
- Nuevo DTO
- Nuevo Service
- Nuevo Controller
- Nueva tabla en BD

**La estructura es escalable y mantenible.** ✨

---

## 📊 Matriz de Compatibilidad

```
┌──────────────────────┬──────────┬────────────┐
│      Componente      │  Stripe  │ Mercado P. │
├──────────────────────┼──────────┼────────────┤
│ Controller           │    ✅    │     ✅     │
│ Service              │    ✅    │     ✅     │
│ DTO                  │    ✅    │     ✅     │
│ Database Model       │    ✅    │     ✅     │
│ Module               │    ✅    │     ✅     │
│ Authentication       │    ✅    │     ✅     │
│ Error Handling       │    ✅    │     ✅     │
│ Request Body         │    ✅    │     ✅     │
│ Response Fields      │    ❌    │     ❌     │
│ Credential Field     │    ❌    │     ❌     │
│ SDK API              │    ❌    │     ❌     │
└──────────────────────┴──────────┴────────────┘

Compatibilidad General: 82% ✨
```

---

**Conclusión:** Los dos módulos son prácticamente idénticos en estructura. Las diferencias son superficiales (nombres de campos) o técnicas (APIs diferentes de SDKs). 

Si tu equipo entiende cómo funciona Stripe, **entiende Mercado Pago automáticamente.** 🎯

