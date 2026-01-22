# 📘 Implementación de Mercado Pago - Documentación

## 🎯 Descripción General

Se ha implementado un módulo completo de Mercado Pago que **replica exactamente la arquitectura de Stripe** del proyecto. El sistema permite generar links de checkout de Mercado Pago de manera segura y estructurada.

---

## 🏗️ Estructura de Carpetas Creadas

```
src/mercado-pago-digybot/
├── dto/
│   ├── create-mercado-pago-credential.dto.ts      (DTO para crear credenciales)
│   └── update-mercado-pago-credential.dto.ts      (DTO para actualizar credenciales)
├── mercado-pago-digybot-connection/
│   ├── mercado-pago-digybot-connection.service.ts (Servicio CRUD de credenciales)
│   └── mercado-pago-digybot-connection.service.spec.ts
├── mercado-pago-digybot.service.ts                 (Lógica de checkouts)
├── mercado-pago-digybot.controller.ts              (Endpoints HTTP)
└── mercado-pago-digybot.module.ts                  (Configuración NestJS)

src/databases/sequelize/modelsDigybot/
└── MercadoPagoCredential.ts                        (Modelo ORM)
```

---

## 🔧 Tecnologías Utilizadas

### Backend Framework
- **NestJS** - Framework progresivo para Node.js
- **TypeScript** - Tipado fuerte

### ORM & Base de Datos
- **Sequelize** - ORM para Node.js
- **sequelize-typescript** - Decoradores TypeScript para Sequelize
- **MySQL2** - Driver para MySQL

### Pasarela de Pago
- **mercadopago** v2.12.0 - SDK oficial de Mercado Pago
- Librería JSON para crear preferencias de pago

### Validación
- **class-validator** - Validación de DTOs
- **class-transformer** - Transformación de datos

---

## 📋 Endpoints Disponibles

### Gestión de Credenciales

#### 1. **Crear Credenciales** (POST)
```
POST /mercado-pago-digybot/credentials
```
**Body:**
```json
{
  "name": "Mi cuenta Mercado Pago",
  "accessToken": "APP_USR-xxxxxxxxxxxxxxxxxxxx"
}
```

#### 2. **Obtener Credenciales** (GET)
```
GET /mercado-pago-digybot/credentials
```
Retorna todas las credenciales de la organización del usuario autenticado.

#### 3. **Obtener Credencial por ID** (GET)
```
GET /mercado-pago-digybot/credentials/:id
```

#### 4. **Actualizar Credencial** (PUT)
```
PUT /mercado-pago-digybot/credentials/:id
```

#### 5. **Eliminar Credencial** (DELETE)
```
DELETE /mercado-pago-digybot/credentials/:id
```

### Checkout de Pago

#### **Crear Link de Checkout** (POST)
```
POST /mercado-pago-digybot/create-checkout-link
```

**Body:**
```json
{
  "order": {
    "id": 123,
    "total": 100.00,
    "contactId": 456,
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
      "price": "50.00",
      "currency": "ARS",
      "billingType": "puntual",
      "product": {
        "name": "Producto A",
        "description": "Descripción del producto"
      }
    }
  ]
}
```

**Response:**
```json
{
  "checkoutUrl": "https://www.mercadopago.com/checkout/v1/redirection?pref_id=xxxxx",
  "contactName": "Juan Pérez",
  "contactEmail": "juan@example.com",
  "contactId": 456,
  "orgId": 789,
  "orderId": 123,
  "mercadoPagoPreferenceId": "xxxxx",
  "products": [
    {
      "name": "Producto A",
      "description": "Descripción del producto",
      "quantity": 2,
      "price": "50.00",
      "currency": "ARS",
      "billingType": "puntual"
    }
  ]
}
```

---

## 🔄 Flujo de Funcionamiento

### Paso 1: Crear Credenciales
```typescript
POST /mercado-pago-digybot/credentials
{
  "name": "Mi Cuenta MP",
  "accessToken": "APP_USR-xxxxx"
}
```
✅ Se almacenan en la BD (tabla `MercadoPagoCredentials`)

### Paso 2: Crear Checkout Link
```typescript
POST /mercado-pago-digybot/create-checkout-link
{
  order: { ... },
  products: [ ... ]
}
```

#### Proceso Interno:
1. El **Controller** recibe la solicitud
2. Limpia el número de teléfono
3. Agrega el `orgId` del usuario autenticado
4. Llama al **Service**

#### En el Service:
1. Obtiene el `accessToken` de la BD
2. Configura el cliente de Mercado Pago
3. Construye los items del checkout
4. Crea la preferencia de pago
5. **Retorna la URL de checkout**

### Paso 3: Enviar Link al Cliente
```typescript
return {
  checkoutUrl: "https://www.mercadopago.com/...",  // ← Link para abrir
  orderId: 123,
  mercadoPagoPreferenceId: "xxxxx",
  // ... otros detalles
}
```

El frontend abre la URL en un navegador o popup, y el cliente realiza el pago en Mercado Pago.

---

## 📊 Modelo de Base de Datos

### Tabla: `MercadoPagoCredentials`

```sql
CREATE TABLE MercadoPagoCredentials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  accessToken TEXT NOT NULL,
  publicKey VARCHAR(255),
  webhookDigybot VARCHAR(255),
  webhookSign VARCHAR(255),
  createdAt DATETIME,
  updatedAt DATETIME,
  FOREIGN KEY (organizationId) REFERENCES Organizacion(id)
);
```

---

## 🔐 Flujo de Seguridad

1. **Autenticación Requerida**
   - Todos los endpoints requieren `@UseInterceptors(IsAuthInterceptor)`
   - Se valida el token del usuario

2. **Aislamiento por Organización**
   - Cada credencial está asociada a una `organizationId`
   - Los usuarios solo ven sus propias credenciales
   - El `orgId` viene del usuario autenticado

3. **Almacenamiento Seguro**
   - Los `accessToken` se guardan en la BD (considerar encriptación)
   - Se usan en tiempo de ejecución, no se exponen en respuestas

4. **URLs Externas**
   - El checkout abre en Mercado Pago (dominio seguro de MP)
   - Se configuran URLs de retorno en el `FRONTEND_DNS`

---

## 📌 Comparación: Stripe vs Mercado Pago

| Característica | Stripe | Mercado Pago |
|---|---|---|
| **Librería** | `stripe` | `mercadopago` |
| **Credencial** | `secretKey` | `accessToken` |
| **Método** | `stripe.paymentLinks.create()` | `mercadopago.preferences.create()` |
| **Respuesta** | URL en `paymentLink.url` | URL en `result.body.init_point` |
| **Link** | Payment Link | Preferencia/Checkout |
| **Estructura Service** | Idéntica | Idéntica |

---

## 🚀 Cómo Usar en el Frontend

### Ejemplo con JavaScript/React

```javascript
// 1. Crear el checkout link
const response = await fetch('/mercado-pago-digybot/create-checkout-link', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    order: { ... },
    products: [ ... ]
  })
});

const data = await response.json();

// 2. Redirigir al checkout
window.location.href = data.checkoutUrl;
// O abrir en popup
window.open(data.checkoutUrl, 'Checkout', 'width=800,height=600');
```

---

## ⚙️ Variables de Entorno Necesarias

En tu `.env`:

```env
# Mercado Pago
MERCADO_PAGO_ACCESS_TOKEN=APP_USR-xxxxxxxxxxxxxxxxxxxx

# Frontend URLs
FRONTEND_DNS=https://tu-frontend.com/
```

---

## ✅ Validaciones Incluidas

- ✔️ DTOs validados con `class-validator`
- ✔️ Verificación de existencia de credenciales en BD
- ✔️ Limpieza automática de números telefónicos
- ✔️ Manejo de errores con mensajes descriptivos
- ✔️ Tipado fuerte con TypeScript

---

## 🔄 Próximos Pasos (Opcional)

1. **Webhooks** - Recibir notificaciones de pagos desde Mercado Pago
2. **Encriptación** - Encriptar `accessToken` en la BD
3. **Historial** - Guardar preferencias creadas para auditoría
4. **Refunds** - Implementar devoluciones de pago
5. **Reportes** - Dashboard de pagos y transacciones

---

## 📞 Soporte

Si tienes dudas sobre la implementación, revisa:
- [Documentación Mercado Pago](https://developer.mercadopago.com)
- [NestJS Documentation](https://docs.nestjs.com)
- [Sequelize Documentation](https://sequelize.org)
