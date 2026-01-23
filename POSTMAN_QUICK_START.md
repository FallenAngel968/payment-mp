# 📮 POSTMAN - START HERE (2 Minutos)

## ⚡ OPCIÓN MÁS RÁPIDA - Importar Colección

### Paso 1: Copia el archivo JSON

Archivo: **`Mercado_Pago_Digybot.postman_collection.json`**

Selecciona TODO el contenido (Ctrl+A) y copia.

### Paso 2: Importa en Postman

1. Abre **Postman**
2. Click en **"Import"** (arriba izquierda)
3. Selecciona **"Paste Raw Text"**
4. **Pega el JSON**
5. Click **"Import"**

**¡Listo! Ya tienes los 7 endpoints configurados** ✅

---

## 🔑 Paso 3: Obtener Token JWT

### Primero haz LOGIN:

1. En Postman, busca: **"1. LOGIN"**
2. Click en el botón **"Send"**
3. Verás la respuesta con un `access_token` muy largo

**Ejemplo:**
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

### Opción A: Copiar Token Manualmente (Simple)

1. **Copia** todo el valor de `access_token` (sin comillas)
2. Ve a otro request (ejemplo: "2. CREATE CREDENTIAL")
3. Tab **"Headers"**
4. Busca la línea: `Authorization: Bearer {{TOKEN}}`
5. Reemplaza `{{TOKEN}}` con el token que copiaste
6. Click **"Send"**

### Opción B: Autosave del Token (Automático)

1. Click en **"1. LOGIN"**
2. Tab **"Tests"** (derecha)
3. Pega esto en la caja:

```javascript
if (pm.response.code === 200) {
  var jsonData = pm.response.json();
  pm.environment.set("TOKEN", jsonData.access_token);
}
```

4. Click **"Send"**
5. **Ahora** todos los requests que usan `{{TOKEN}}` funcionarán automáticamente ✅

---

## 📋 Flujo de Prueba Recomendado

**Sigue este orden:**

```
1️⃣ LOGIN
   ↓
2️⃣ CREATE CREDENTIAL
   ↓
3️⃣ LIST CREDENTIALS
   ↓
4️⃣ GET BY ID
   ↓
5️⃣ UPDATE CREDENTIAL
   ↓
7️⃣ CREATE CHECKOUT LINK
   ↓
6️⃣ DELETE CREDENTIAL
```

---

## 🎯 Endpoints Disponibles

| # | Método | Endpoint | Descripción |
|---|--------|----------|-------------|
| 1 | `POST` | `/login` | Obtener JWT token |
| 2 | `POST` | `/mercado-pago-digybot/credentials` | Crear credencial |
| 3 | `GET` | `/mercado-pago-digybot/credentials` | Listar credenciales |
| 4 | `GET` | `/mercado-pago-digybot/credentials/:id` | Obtener 1 credencial |
| 5 | `PUT` | `/mercado-pago-digybot/credentials/:id` | Actualizar credencial |
| 6 | `DELETE` | `/mercado-pago-digybot/credentials/:id` | Eliminar credencial |
| 7 | `POST` | `/mercado-pago-digybot/create-checkout-link` | Crear link de pago |

---

## 📚 Documentación Completa

Para más detalles, abre: **`POSTMAN_GUIDE.md`**

Tiene:
- Explicación paso a paso de cada endpoint
- Ejemplos completos de JSON
- Cómo usar variables
- Solución de problemas

---

## ✅ Checklist Rápido

- [ ] Abierto Postman
- [ ] Importada la colección JSON
- [ ] Hecho LOGIN
- [ ] Copiado el token
- [ ] Probado CREATE CREDENTIAL
- [ ] Probado LIST CREDENTIALS
- [ ] ¡Éxito! ✅

---

**¿Dudas? Abre `POSTMAN_GUIDE.md` para la guía completa** 📮
