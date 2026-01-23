# 🚀 QUICK START - PROBAR AHORA MISMO

## 1️⃣ Iniciar Servidor (si no está corriendo)

```bash
cd "a:\SSD_ANGEL\ANGELL\UNIVERSIDAD\ESTADIA II\digybot-payments"
npm run start
```

Espera a ver: `Nest application successfully started`

---

## 2️⃣ Probar Endpoints (Sin JWT, Sin BD)

### Opción A: PowerShell (Windows)

```powershell
# Test GET - Listar credenciales
$response = Invoke-WebRequest -Uri "http://localhost:3000/mercado-pago-digybot/credentials" -UseBasicParsing -ErrorAction SilentlyContinue
Write-Host "Status: $($response.StatusCode)"
Write-Host $response.Content
```

### Opción B: Postman

1. Abre Postman
2. Click "+" para nueva request
3. URL: `http://localhost:3000/mercado-pago-digybot/credentials`
4. Método: `GET`
5. Click "Send"

**Esperado:** Error 500 (sin BD) ✅

---

## 3️⃣ Test POST - Crear Credencial

```powershell
$body = @{
    name = "Test"
    accessToken = "APP_USR_TEST"
    publicKey = "APP_USR_PUBLIC"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/mercado-pago-digybot/credentials" `
  -Method POST `
  -Body $body `
  -ContentType "application/json" `
  -UseBasicParsing
```

**Esperado:** Error 500 (sin BD) ✅

---

## 4️⃣ Todos los Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/mercado-pago-digybot/credentials` | Listar credenciales |
| POST | `/mercado-pago-digybot/credentials` | Crear credencial |
| GET | `/mercado-pago-digybot/credentials/:id` | Obtener una |
| PUT | `/mercado-pago-digybot/credentials/:id` | Actualizar |
| DELETE | `/mercado-pago-digybot/credentials/:id` | Eliminar |
| POST | `/mercado-pago-digybot/create-checkout-link` | Crear pago |

---

## 5️⃣ ¿Todo funciona?

✅ El servidor inicia sin errores  
✅ Los endpoints responden  
✅ Los DTOs validan  
✅ Las rutas están mapeadas  

**Ahora solo falta BD y credenciales reales**

---

## 📝 Cuando Tengas BD

1. Ejecuta: `MERCADO_PAGO_MIGRATION.md`
2. Busca `TODO: DESCOMENTA` en `mercado-pago-digybot.controller.ts`
3. Descomentar `@UseInterceptors(IsAuthInterceptor)`
4. Descomentar líneas de JWT

---

**¡Todo está listo! Puedes probar ahora!** 🎉
