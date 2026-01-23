# 🧪 GUÍA DE TESTING SIN BD NI JWT

## ✅ CAMBIOS REALIZADOS

Se han modificado los endpoints para que **funcionen sin JWT** y sin necesidad de BD autenticada. Usa `organizationId = 1` por defecto.

---

## 🚀 CÓMO PROBAR AHORA

### Paso 1: Inicia el servidor
```bash
npm run start
# O en desarrollo con watch
npm run start:dev
```

### Paso 2: Prueba los endpoints SIN JWT

#### 2a. Crear credencial de Mercado Pago
```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Mercado Pago Test",
    "accessToken": "APP_USR-test123456789"
  }'
```

**Respuesta esperada:**
```json
{
  "id": 1,
  "organizationId": 1,
  "name": "Mi Mercado Pago Test",
  "accessToken": "APP_USR-test123456789",
  "publicKey": null,
  "webhookDigybot": null,
  "webhookSign": null,
  "createdAt": "2026-01-22T...",
  "updatedAt": "2026-01-22T..."
}
```

---

#### 2b. Listar credenciales
```bash
curl -X GET http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Content-Type: application/json"
```

**Respuesta esperada:**
```json
[
  {
    "id": 1,
    "organizationId": 1,
    "name": "Mi Mercado Pago Test",
    "accessToken": "APP_USR-test123456789",
    ...
  }
]
```

---

#### 2c. Obtener credencial por ID
```bash
curl -X GET http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Content-Type: application/json"
```

---

#### 2d. Actualizar credencial
```bash
curl -X PUT http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi MP Actualizado"
  }'
```

---

#### 2e. Generar Link de Checkout ⭐
```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/create-checkout-link \
  -H "Content-Type: application/json" \
  -d '{
    "order": {
      "id": 12345,
      "total": 150.00,
      "contactId": 999,
      "contact": {
        "name": "Cliente Test",
        "email": "cliente@test.com",
        "phone": "+54 9 11 1234 5678"
      }
    },
    "products": [
      {
        "id": 1,
        "productId": 101,
        "quantity": 2,
        "price": "75.00",
        "currency": "ARS",
        "billingType": "puntual",
        "product": {
          "name": "Producto Test",
          "description": "Descripción del producto de prueba"
        }
      }
    ]
  }'
```

**Respuesta esperada:**
```json
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/v1/redirection?pref_id=xxxxx",
  "contactName": "Cliente Test",
  "contactEmail": "cliente@test.com",
  "contactId": 999,
  "orgId": 1,
  "orderId": 12345,
  "mercadoPagoPreferenceId": "xxxxx",
  "products": [...]
}
```

---

#### 2f. Eliminar credencial
```bash
curl -X DELETE http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Content-Type: application/json"
```

---

## 📮 CON POSTMAN

Copia esto en Postman:

```json
{
  "info": {
    "name": "Mercado Pago - Testing Sin BD",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Credential",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"Mi Mercado Pago Test\",\n  \"accessToken\": \"APP_USR-test123456789\"\n}"
        },
        "url": {
          "raw": "http://localhost:3000/mercado-pago-digybot/credentials",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["mercado-pago-digybot", "credentials"]
        }
      }
    },
    {
      "name": "Get All Credentials",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3000/mercado-pago-digybot/credentials",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["mercado-pago-digybot", "credentials"]
        }
      }
    },
    {
      "name": "Create Checkout Link",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"order\": {\n    \"id\": 12345,\n    \"total\": 150.00,\n    \"contactId\": 999,\n    \"contact\": {\n      \"name\": \"Cliente Test\",\n      \"email\": \"cliente@test.com\",\n      \"phone\": \"+54 9 11 1234 5678\"\n    }\n  },\n  \"products\": [\n    {\n      \"id\": 1,\n      \"productId\": 101,\n      \"quantity\": 2,\n      \"price\": \"75.00\",\n      \"currency\": \"ARS\",\n      \"billingType\": \"puntual\",\n      \"product\": {\n        \"name\": \"Producto Test\",\n        \"description\": \"Descripción del producto\"\n      }\n    }\n  ]\n}"
        },
        "url": {
          "raw": "http://localhost:3000/mercado-pago-digybot/create-checkout-link",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["mercado-pago-digybot", "create-checkout-link"]
        }
      }
    }
  ]
}
```

---

## ⚠️ IMPORTANTE - CUANDO TENGAS JWT

Cuando consigas JWT y BD real:

1. **Descomenta** `@UseInterceptors(IsAuthInterceptor)` en el controller

```typescript
@UseInterceptors(IsAuthInterceptor)  // ← DESCOMENTA
@Controller('mercado-pago-digybot')
```

2. **Descomenta** las líneas `req.user.organizacion` en cada método

```typescript
// const orgId = req.user.organizacion;  ← DESCOMENTA
// Comenta la línea de testing
// const orgId = 1;
```

3. **Agrega JWT** a tus requests cURL

```bash
curl -X GET http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Authorization: Bearer TU_JWT_TOKEN_AQUI" \
  -H "Content-Type: application/json"
```

---

## 🐛 TROUBLESHOOTING

### Error: "Cannot find module 'MercadoPagoCredential'"
**Causa:** El modelo no está registrado en Sequelize
**Solución:** Por ahora, usa testing en memoria (sin BD)

### Error: "Port already in use"
```bash
# Mata el proceso anterior
lsof -i :3000
kill -9 PID

# O usa otro puerto
PORT=3001 npm run start
```

### Error: "Access token inválido"
**Causa:** El token de MP es fake
**Solución:** Para testing, eso está bien. Cuando uses real, necesitas token real

---

## 📝 GUÍA RÁPIDA

| Quiero... | Usa... | Ejemplo |
|---|---|---|
| Probar sin JWT | Ahora mismo | curl -X POST ... (sin Authorization) |
| Probar con JWT | Más adelante | curl -H "Authorization: Bearer TOKEN" ... |
| Usar BD real | Cuando tengas | Scripts en MERCADO_PAGO_MIGRATION.md |
| Cambiar org | Modifica en controller | Línea: `const orgId = 1;` → `const orgId = 2;` |

---

## ✅ CHECKLIST DE TESTING

- [ ] Servidor inicia correctamente (`npm run start`)
- [ ] POST /credentials crea una credencial
- [ ] GET /credentials lista las credenciales
- [ ] POST /create-checkout-link genera URL de pago
- [ ] La URL generada empieza con `https://www.mercadopago.com/`

---

## 🎯 PRÓXIMOS PASOS

Cuando tengas JWT y BD:

1. Descomenta `@UseInterceptors(IsAuthInterceptor)`
2. Descomenta `req.user.organizacion`
3. Crea tabla en BD (MERCADO_PAGO_MIGRATION.md)
4. Genera JWT token válido
5. Incluye JWT en requests

---

**¡Listo para testing!** 🚀

Prueba ahora con los comandos cURL de arriba.
