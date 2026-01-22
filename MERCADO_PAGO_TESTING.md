# 🧪 Guía de Testing - Mercado Pago

## Cómo Probar la Implementación de Mercado Pago

### 1️⃣ Obtener Access Token de Mercado Pago

Antes de empezar, necesitas:
1. Ir a [Mercado Pago Developer](https://www.mercadopago.com/developers)
2. Crear una cuenta de prueba (modo sandbox)
3. Obtener tu `ACCESS_TOKEN` en las credenciales de la app

---

## 📲 Pruebas con cURL o Postman

### Paso 1: Crear Credenciales

```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mercado Pago Test",
    "accessToken": "APP_USR-xxxxxxxxxxxxxxxxxxxx",
    "publicKey": "APP_USR_PUBLIC_KEY"
  }'
```

**Respuesta esperada:**
```json
{
  "id": 1,
  "organizationId": 1,
  "name": "Mercado Pago Test",
  "accessToken": "APP_USR-xxxxxxxxxxxxxxxxxxxx",
  "publicKey": "APP_USR_PUBLIC_KEY",
  "webhookDigybot": null,
  "webhookSign": null,
  "createdAt": "2026-01-22T10:30:00.000Z",
  "updatedAt": "2026-01-22T10:30:00.000Z"
}
```

---

### Paso 2: Crear Link de Checkout

```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/create-checkout-link \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order": {
      "id": 12345,
      "total": 150.00,
      "contactId": 999,
      "contact": {
        "name": "Juan Pérez",
        "email": "juan@example.com",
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
          "name": "Laptop",
          "description": "Laptop de alta gama"
        }
      }
    ]
  }'
```

**Respuesta esperada:**
```json
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/v1/redirection?pref_id=247744577-xxxxxxxx",
  "contactName": "Juan Pérez",
  "contactEmail": "juan@example.com",
  "contactId": 999,
  "orgId": 1,
  "orderId": 12345,
  "mercadoPagoPreferenceId": "247744577-xxxxxxxx",
  "products": [
    {
      "name": "Laptop",
      "description": "Laptop de alta gama",
      "quantity": 2,
      "price": "75.00",
      "currency": "ARS",
      "billingType": "puntual"
    }
  ]
}
```

---

### Paso 3: Abrir el Checkout

Copia la URL `checkoutUrl` y pégala en el navegador:

```
https://www.mercadopago.com/checkout/v1/redirection?pref_id=247744577-xxxxxxxx
```

**En modo SANDBOX:**
- Email: `test_user_email@test.com`
- Contraseña: `cualquier_contraseña`

---

## 🔍 Verificar Credenciales

### Listar todas las credenciales
```bash
curl -X GET http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Obtener una credencial específica
```bash
curl -X GET http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## ✏️ Actualizar Credencial

```bash
curl -X PUT http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mercado Pago Test Actualizado",
    "publicKey": "NEW_PUBLIC_KEY"
  }'
```

---

## 🗑️ Eliminar Credencial

```bash
curl -X DELETE http://localhost:3000/mercado-pago-digybot/credentials/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📝 Postman Collection Template

Importa este JSON en Postman:

```json
{
  "info": {
    "name": "Mercado Pago Digybot",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Create Credentials",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"Mercado Pago Test\",\n  \"accessToken\": \"APP_USR-xxxxxxxxxxxxxxxxxxxx\"\n}"
        },
        "url": {
          "raw": "{{base_url}}/mercado-pago-digybot/credentials",
          "host": ["{{base_url}}"],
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
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          },
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"order\": {\n    \"id\": 12345,\n    \"total\": 150.00,\n    \"contactId\": 999,\n    \"contact\": {\n      \"name\": \"Juan Pérez\",\n      \"email\": \"juan@example.com\",\n      \"phone\": \"+54 9 11 1234 5678\"\n    }\n  },\n  \"products\": [\n    {\n      \"id\": 1,\n      \"productId\": 101,\n      \"quantity\": 2,\n      \"price\": \"75.00\",\n      \"currency\": \"ARS\",\n      \"billingType\": \"puntual\",\n      \"product\": {\n        \"name\": \"Laptop\",\n        \"description\": \"Laptop de alta gama\"\n      }\n    }\n  ]\n}"
        },
        "url": {
          "raw": "{{base_url}}/mercado-pago-digybot/create-checkout-link",
          "host": ["{{base_url}}"],
          "path": ["mercado-pago-digybot", "create-checkout-link"]
        }
      }
    },
    {
      "name": "Get All Credentials",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{jwt_token}}"
          }
        ],
        "url": {
          "raw": "{{base_url}}/mercado-pago-digybot/credentials",
          "host": ["{{base_url}}"],
          "path": ["mercado-pago-digybot", "credentials"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    },
    {
      "key": "jwt_token",
      "value": "your_jwt_token_here"
    }
  ]
}
```

---

## 🐛 Troubleshooting

### Error: "No se encontró credencial de Mercado Pago"
- ✔️ Verifica que hayas creado las credenciales primero
- ✔️ Asegúrate que `accessToken` sea válido
- ✔️ Confirma que la `organizationId` sea correcta

### Error: "unauthorized" (401)
- ✔️ Tu JWT token ha expirado
- ✔️ Genera un nuevo token de autenticación
- ✔️ Incluye el token en el header `Authorization: Bearer`

### Error: "telefono inválido"
- ✔️ El número debe estar en formato internacional
- ✔️ Ejemplo válido: `+54 9 11 1234 5678`

---

## ✅ Checklist de Implementación

- [x] DTOs creados y validados
- [x] Modelo ORM en Sequelize
- [x] Servicio de conexión (CRUD)
- [x] Servicio principal de checkouts
- [x] Controlador con endpoints
- [x] Módulo configurado
- [x] Autenticación con interceptores
- [x] Documentación

**Listo para producción!** 🚀
