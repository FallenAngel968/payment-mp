# ✅ CHECKLIST DE IMPLEMENTACIÓN MERCADO PAGO

## 📋 Paso 1: Verificación de Archivos

- [ ] Revisar que todos estos archivos existan:
  ```
  ✓ src/mercado-pago-digybot/dto/create-mercado-pago-credential.dto.ts
  ✓ src/mercado-pago-digybot/dto/update-mercado-pago-credential.dto.ts
  ✓ src/mercado-pago-digybot/mercado-pago-digybot-connection/
  ✓ src/mercado-pago-digybot/mercado-pago-digybot.service.ts
  ✓ src/mercado-pago-digybot/mercado-pago-digybot.controller.ts
  ✓ src/mercado-pago-digybot/mercado-pago-digybot.module.ts
  ✓ src/databases/sequelize/modelsDigybot/MercadoPagoCredential.ts
  ```

- [ ] Verificar que el módulo esté importado en `app.module.ts`

---

## 🗄️ Paso 2: Base de Datos

- [ ] Ejecutar migración SQL para crear tabla `MercadoPagoCredentials`:
  ```bash
  # Opción 1: Script SQL directo (ver MERCADO_PAGO_MIGRATION.md)
  # Opción 2: Si usas Sequelize CLI:
  npx sequelize-cli migration:generate --name create-mercado-pago-credential
  npx sequelize-cli db:migrate
  ```

- [ ] Verificar que la tabla se creó:
  ```sql
  SELECT * FROM information_schema.TABLES 
  WHERE TABLE_NAME = 'MercadoPagoCredentials';
  ```

---

## 🔑 Paso 3: Obtener Credenciales de Mercado Pago

- [ ] Ir a [Mercado Pago Developers](https://www.mercadopago.com/developers)
- [ ] Crear una cuenta (si no tienes)
- [ ] Crear una aplicación en **modo SANDBOX** para testing
- [ ] Copiar el `ACCESS_TOKEN` (clave privada)
- [ ] Guardar en un lugar seguro (lo usarás en el siguiente paso)

---

## 🛠️ Paso 4: Crear Credencial en la BD

**Opción A: Usando cURL**
```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/credentials \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Mercado Pago",
    "accessToken": "APP_USR-xxxxxxxxxxxxxxxxxxxxxxxx"
  }'
```

**Opción B: Usando Postman**
- Crear request POST a `http://localhost:3000/mercado-pago-digybot/credentials`
- Agregar header: `Authorization: Bearer YOUR_JWT_TOKEN`
- Body (JSON):
  ```json
  {
    "name": "Mi Mercado Pago",
    "accessToken": "APP_USR-xxxxxxxxxxxxxxxxxxxxxxxx"
  }
  ```

**Opción C: Directamente desde BD**
```sql
INSERT INTO MercadoPagoCredentials 
(organizationId, name, accessToken, createdAt, updatedAt) 
VALUES 
(1, 'Mi Mercado Pago', 'APP_USR-xxxxx', NOW(), NOW());
```

- [ ] Credencial creada exitosamente
- [ ] Nota el `id` que se retornó (ejemplo: `id: 1`)

---

## 🧪 Paso 5: Testing - Crear Link de Checkout

**Opción A: cURL**
```bash
curl -X POST http://localhost:3000/mercado-pago-digybot/create-checkout-link \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order": {
      "id": 100,
      "total": 150.00,
      "contactId": 1,
      "contact": {
        "name": "Cliente Test",
        "email": "cliente@test.com",
        "phone": "+54 9 11 1234 5678"
      }
    },
    "products": [
      {
        "id": 1,
        "productId": 1,
        "quantity": 2,
        "price": "75.00",
        "currency": "ARS",
        "billingType": "puntual",
        "product": {
          "name": "Producto Test",
          "description": "Descripción test"
        }
      }
    ]
  }'
```

**Opción B: Postman**
- Ver template en `MERCADO_PAGO_TESTING.md`

- [ ] Respuesta recibida exitosamente
- [ ] URL de checkout obtenida en `checkoutUrl`

---

## 🌐 Paso 6: Probar el Checkout

- [ ] Copiar la URL de `checkoutUrl` de la respuesta anterior
- [ ] Abrir en navegador
- [ ] Debería mostrar el formulario de pago de Mercado Pago
- [ ] **IMPORTANTE:** En SANDBOX, usa estas credenciales de prueba:
  - Email: `test_user_email@test.com`
  - Contraseña: Cualquier contraseña

- [ ] Completar el flujo de pago (sin enviar dinero real)
- [ ] Verificar que redirige a `https://tu-frontend.com/payment-success`

---

## 📊 Paso 7: Verificar en BD

Después de crear checkouts, verificar que se guarden las referencias:

```sql
-- Ver todas las credenciales
SELECT * FROM MercadoPagoCredentials;

-- Ver si hay preferencias guardadas (si implementas historial)
SELECT * FROM MercadoPagoPreferences;
```

- [ ] Datos se guardan correctamente
- [ ] Relaciones con Organizaciones intactas

---

## 🚀 Paso 8: Variables de Entorno

Asegúrate de tener en tu `.env`:

```env
# URLs
FRONTEND_DNS=https://tu-frontend.com/
BACKEND_DNS=https://tu-backend.com/

# Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=xxx
DB_NAME=digybot

# JWT
JWT_SECRET=tu_secreto_jwt
```

- [ ] Variables configuradas
- [ ] URLs apuntan a los dominios correctos

---

## 📋 Paso 9: Documentación

Revisar los siguientes archivos para entender mejor:

- [ ] **MERCADO_PAGO_RESUMEN.md** - Overview completo
- [ ] **MERCADO_PAGO_IMPLEMENTATION.md** - Detalles técnicos
- [ ] **MERCADO_PAGO_TESTING.md** - Guía de testing
- [ ] **STRIPE_VS_MERCADOPAGO.md** - Comparación
- [ ] **MERCADO_PAGO_MIGRATION.md** - BD

---

## 🎯 Paso 10: Flujo End-to-End

Verifica este flujo completo:

```
1. Cliente carga página de checkout
   ↓
2. Frontend hace POST /mercado-pago-digybot/create-checkout-link
   ↓
3. Backend retorna { checkoutUrl: "..." }
   ↓
4. Frontend abre window.location.href = checkoutUrl
   ↓
5. Cliente ve formulario de Mercado Pago
   ↓
6. Cliente completa pago
   ↓
7. Mercado Pago redirige a FRONTEND_DNS/payment-success
   ↓
8. Tu aplicación recibe notificación de pago (webhook)
```

- [ ] Todos los pasos funcionan correctamente

---

## 🔄 Paso 11: Webhooks (Siguiente Fase)

Para recibir notificaciones de pagos (próximo paso):

- [ ] Implementar endpoint para recibir webhooks de MP
- [ ] Guardar histórico de pagos
- [ ] Actualizar estado de órdenes
- [ ] Enviar confirmación al cliente

Ver documentación en `MERCADO_PAGO_IMPLEMENTATION.md` → "Próximos Pasos"

---

## ✅ Paso 12: Deploy a Producción

Cuando todo esté funcionando en SANDBOX:

- [ ] Obtener credenciales PRODUCTION de Mercado Pago
- [ ] Cambiar `accessToken` a production
- [ ] Actualizar `FRONTEND_DNS` a dominio real
- [ ] Probar un pago real (con pequeño monto)
- [ ] Verificar que webhook se recibe
- [ ] Deploy a servidor de producción

---

## 🆘 Troubleshooting

### "Error: unauthorized"
- [ ] Verificar que JWT token sea válido
- [ ] Generar nuevo token de autenticación
- [ ] Incluir en header: `Authorization: Bearer {token}`

### "Error: No se encontró credencial de Mercado Pago"
- [ ] Verificar que credencial esté creada en BD
- [ ] Usar `organizationId` correcto
- [ ] Revisar en tabla `MercadoPagoCredentials`

### "Error: access_token inválido"
- [ ] Verificar que sea token SANDBOX (para testing)
- [ ] Ir a https://www.mercadopago.com/developers
- [ ] Regenerar token si es necesario

### "Checkout no abre"
- [ ] Verificar que `checkoutUrl` esté en respuesta
- [ ] URL debe empezar con `https://www.mercadopago.com/checkout`
- [ ] Probar en navegador incógnito/privado

### "No retorna a success URL"
- [ ] Verificar que `FRONTEND_DNS` esté en `.env`
- [ ] URL debe terminar con `/` (ej: `http://localhost:3000/`)
- [ ] Revisar logs de Mercado Pago Developers

---

## 📞 Soporte

### Problemas con Mercado Pago
- [Documentación oficial](https://developer.mercadopago.com)
- [Status page](https://status.mercadopago.com)

### Problemas con NestJS
- [NestJS Docs](https://docs.nestjs.com)
- [Stackoverflow tag nestjs](https://stackoverflow.com/questions/tagged/nestjs)

### Problemas con Sequelize
- [Sequelize Docs](https://sequelize.org)

---

## 🎉 ¡Listo!

Si completaste todos estos pasos:

✅ Mercado Pago está **IMPLEMENTADO**
✅ Tu aplicación puede generar **LINKS DE PAGO**
✅ Clientes pueden pagar **DE FORMA SEGURA**
✅ Tienes **MÚLTIPLES PASARELAS** (Stripe + MP)

**Felicidades!** 🚀

---

**Última verificación:**
- [ ] Todos los endpoints funcionan
- [ ] BD actualizada
- [ ] Documentación revisada
- [ ] Testing completado
- [ ] Variables de entorno configuradas

**Estado:** ✅ LISTO PARA USAR
