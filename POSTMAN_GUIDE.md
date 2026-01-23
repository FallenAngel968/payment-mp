# 📮 POSTMAN - GUÍA COMPLETA

## 1️⃣ Instalación (Si no tienes Postman)

Descarga desde: https://www.postman.com/downloads/

---

## 2️⃣ IMPORTAR COLECCIÓN LISTA (Opción A - MÁS RÁPIDO)

### Paso 1: Copia la colección completa

Abre este archivo: **`POSTMAN_COLLECTION.json`**  
*(Lo crearemos abajo con todos los endpoints)*

### Paso 2: Importar en Postman

1. Abre Postman
2. Click en **"Import"** (arriba a la izquierda)
3. Pega el contenido JSON
4. Click **"Import"**

**¡Listo!** Ya tienes todos los endpoints configurados ✅

---

## 3️⃣ CREAR MANUALMENTE (Opción B - Paso a paso)

### 3.1 Crear colección nueva

1. Click **"File"** → **"New Collection"**
2. Nombre: `Mercado Pago Tests`
3. Click **"Create"**

### 3.2 Agregar variables de entorno

Click en **"Environments"** (arriba) → Click **"+"** → Nuevo environment

Agrega estas variables:

```
BASE_URL = http://localhost:3000
TOKEN = (dejaremos vacío por ahora, lo llenaremos después del login)
```

### 3.3 Crear Requests (Peticiones)

---

## 4️⃣ REQUESTS - COPIA Y PEGA

### REQUEST 1️⃣: LOGIN (Obtener Token JWT)

**Método:** `POST`  
**URL:** `http://localhost:3000/login`

**Body (JSON):**
```json
{
  "email": "admin@test.com",
  "password": "password123"
}
```

**Pasos en Postman:**
1. Click "+" para nueva request
2. Nombre: `1. LOGIN`
3. Método: `POST`
4. URL: `http://localhost:3000/login`
5. Tab **"Body"** → `raw` → `JSON`
6. Pega el JSON arriba
7. Click **"Send"**

**Respuesta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@test.com",
    "organizacion": 1
  }
}
```

**⚠️ COPIAR TOKEN:** Copia el valor de `access_token` completo (sin comillas)

---

### REQUEST 2️⃣: Crear Credencial

**Método:** `POST`  
**URL:** `http://localhost:3000/mercado-pago-digybot/credentials`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "Mi Mercado Pago",
  "accessToken": "APP_USR_1234567890123456",
  "publicKey": "APP_USR_PUBLIC_1234567890",
  "webhookDigybot": "https://tu-dominio.com/webhook",
  "webhookSign": "tu_signature_aqui"
}
```

**Pasos en Postman:**
1. Click "+"
2. Nombre: `2. CREATE CREDENTIAL`
3. Método: `POST`
4. URL: Copiar arriba
5. Tab **"Headers"** → Agrega:
   - Key: `Authorization`
   - Value: `Bearer eyJhbGciOi...` (el token del login)
6. Tab **"Body"** → `raw` → `JSON` → Pega JSON
7. Click **"Send"**

**Respuesta esperada:**
```json
{
  "id": 1,
  "organizationId": 1,
  "name": "Mi Mercado Pago",
  "accessToken": "APP_USR_1234567890123456",
  "publicKey": "APP_USR_PUBLIC_1234567890",
  "webhookDigybot": "https://tu-dominio.com/webhook",
  "webhookSign": "tu_signature_aqui"
}
```

---

### REQUEST 3️⃣: Listar Credenciales

**Método:** `GET`  
**URL:** `http://localhost:3000/mercado-pago-digybot/credentials`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
```

**Pasos en Postman:**
1. Click "+"
2. Nombre: `3. LIST CREDENTIALS`
3. Método: `GET`
4. URL: Copiar arriba
5. Tab **"Headers"** → Agrega `Authorization: Bearer ...`
6. Click **"Send"**

**Respuesta esperada:**
```json
[
  {
    "id": 1,
    "organizationId": 1,
    "name": "Mi Mercado Pago",
    "accessToken": "APP_USR_1234567890123456"
  }
]
```

---

### REQUEST 4️⃣: Obtener Una Credencial (por ID)

**Método:** `GET`  
**URL:** `http://localhost:3000/mercado-pago-digybot/credentials/1`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
```

**Pasos:** Igual que REQUEST 3, pero cambia URL a `/credentials/1`

---

### REQUEST 5️⃣: Actualizar Credencial

**Método:** `PUT`  
**URL:** `http://localhost:3000/mercado-pago-digybot/credentials/1`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "Mi Mercado Pago ACTUALIZADO",
  "publicKey": "APP_USR_PUBLIC_NUEVO"
}
```

**Pasos:**
1. Click "+"
2. Nombre: `5. UPDATE CREDENTIAL`
3. Método: `PUT`
4. URL: `http://localhost:3000/mercado-pago-digybot/credentials/1`
5. Headers: Agrega `Authorization: Bearer ...`
6. Body: Pega JSON
7. Click **"Send"**

---

### REQUEST 6️⃣: Eliminar Credencial

**Método:** `DELETE`  
**URL:** `http://localhost:3000/mercado-pago-digybot/credentials/1`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
```

**Pasos:**
1. Click "+"
2. Nombre: `6. DELETE CREDENTIAL`
3. Método: `DELETE`
4. URL: Copiar arriba
5. Headers: Agrega Authorization
6. Click **"Send"**

**Respuesta esperada:**
```json
{
  "message": "Credenciales de Mercado Pago eliminadas correctamente"
}
```

---

### REQUEST 7️⃣: Crear Checkout Link

**Método:** `POST`  
**URL:** `http://localhost:3000/mercado-pago-digybot/create-checkout-link`

**Headers:**
```
Authorization: Bearer {PEGA_TU_TOKEN_AQUI}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "order": {
    "id": 1,
    "total": 1500,
    "contactId": 101,
    "contact": {
      "name": "Juan García",
      "email": "juan@example.com",
      "phone": "+34 900 123 456"
    }
  },
  "products": [
    {
      "id": 1,
      "productId": 50,
      "quantity": 2,
      "price": "750",
      "currency": "ARS",
      "billingType": "puntual",
      "product": {
        "name": "Producto Premium",
        "description": "Descripción del producto"
      }
    }
  ]
}
```

**Pasos:**
1. Click "+"
2. Nombre: `7. CREATE CHECKOUT LINK`
3. Método: `POST`
4. URL: Copiar arriba
5. Headers: Agrega Authorization
6. Body: Pega JSON
7. Click **"Send"**

**Respuesta esperada:**
```json
{
  "checkoutUrl": "https://www.mercadopago.com.ar/checkout/v1/...",
  "contactName": "Juan García",
  "contactEmail": "juan@example.com",
  "contactId": 101,
  "orgId": 1,
  "orderId": 1,
  "mercadoPagoPreferenceId": "1234567890",
  "products": [...]
}
```

---

## 5️⃣ TRUCOS CON POSTMAN

### Automatizar el Token JWT

Después de hacer login, puedes guardar automáticamente el token en una variable:

1. Click en REQUEST 1 (LOGIN)
2. Tab **"Tests"**
3. Pega esto:

```javascript
if (pm.response.code === 200) {
  var jsonData = pm.response.json();
  pm.environment.set("TOKEN", jsonData.access_token);
}
```

4. Click **"Send"** en login
5. **Ahora** en los otros requests, en lugar de `Bearer ABC123`, usa `Bearer {{TOKEN}}`

**¡Automático! No tendrás que copiar/pegar tokens** ✅

---

### Usar Variables en URLs

En lugar de hardcodear URLs, usa variables:

```
URL: {{BASE_URL}}/mercado-pago-digybot/credentials
```

Donde `BASE_URL` = `http://localhost:3000`

---

## 6️⃣ FLUJO DE TEST RECOMENDADO

**Sigue este orden:**

1. ✅ REQUEST 1: **LOGIN** → Copia token
2. ✅ REQUEST 2: **CREATE CREDENTIAL** → Pega token, crea credencial
3. ✅ REQUEST 3: **LIST CREDENTIALS** → Pega token, ve la lista
4. ✅ REQUEST 4: **GET BY ID** → Obtén detalles
5. ✅ REQUEST 5: **UPDATE** → Modifica nombre
6. ✅ REQUEST 7: **CREATE CHECKOUT** → Pega token, crea pago
7. ✅ REQUEST 6: **DELETE** → Elimina credencial

---

## 7️⃣ ERRORES COMUNES

### Error: `401 Unauthorized`

❌ **Problema:** Token no enviado o inválido

✅ **Solución:**
- Asegúrate de que hiciste LOGIN primero
- Copia el token COMPLETO sin comillas
- En Headers, usa exactamente: `Authorization: Bearer eyJhb...`
- No olvides el espacio entre `Bearer` y el token

---

### Error: `400 Bad Request`

❌ **Problema:** Datos inválidos en Body

✅ **Solución:**
- Verifica que el JSON es válido (sin comas faltantes)
- El campo `name` es obligatorio en CREATE
- Los emails deben ser válidos
- Los números deben ser números (no strings)

---

### Error: `404 Not Found`

❌ **Problema:** URL incorrecta

✅ **Solución:**
- Verifica la URL exacta
- Asegúrate de que el servidor está corriendo (`npm run start`)
- Revisa que NO hay espacios extra en la URL

---

### Error: `500 Internal Server Error`

❌ **Problema:** Error en la BD o servidor

✅ **Solución:**
- Verifica que la BD está corriendo
- Revisa que las credenciales en `.env` son correctas
- Checa los logs del servidor (terminal)

---

## 8️⃣ CÓMO EXPORTAR COLECCIÓN

Si quieres compartir tu colección con el equipo:

1. Click derecho en colección → **"Export"**
2. Selecciona formato: **"Collection v2.1"**
3. Click **"Export"**
4. Guarda como `mercado-pago.postman_collection.json`

---

## 9️⃣ RESUMEN RÁPIDO

| Paso | Acción |
|------|--------|
| 1 | Abre Postman |
| 2 | Click **"Import"** |
| 3 | Pega colección JSON (si tienes) |
| 4 | O crea 7 requests manualmente (arriba) |
| 5 | Ejecuta LOGIN primero |
| 6 | Copia token |
| 7 | Pega en Headers de otros requests |
| 8 | ¡Haz requests! |

---

**¿Necesitas la colección JSON lista para importar? Copia el contenido de `POSTMAN_COLLECTION.json`** 📮
