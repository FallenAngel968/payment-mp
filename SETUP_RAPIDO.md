# ⚡ SETUP RÁPIDO - BD + LOGIN + TESTS REALES

## 1️⃣ Prerequisitos (2 minutos)

Necesitas:
- MySQL corriendo (`mysql-server` instalado)
- El proyecto compilado (`npm run build` ya se hizo)

---

## 2️⃣ Crear Base de Datos (1 minuto)

Abre **MySQL Workbench** o **Command Line** y ejecuta:

```sql
-- Crear BD si no existe
CREATE DATABASE IF NOT EXISTS digybot;

-- Crear tabla Organizaciones (necesaria para FK)
CREATE TABLE IF NOT EXISTS digybot.Organizaciones (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de Usuarios
CREATE TABLE IF NOT EXISTS digybot.Users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  organizacionId INT NOT NULL,
  profile VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizacionId) REFERENCES Organizaciones(id)
);

-- Crear tabla Mercado Pago Credenciales
CREATE TABLE IF NOT EXISTS digybot.MercadoPagoCredentials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  organizationId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  accessToken TEXT NOT NULL,
  publicKey VARCHAR(255),
  webhookDigybot VARCHAR(255),
  webhookSign VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organizationId) REFERENCES Organizaciones(id)
);

-- Insertar organización de prueba
INSERT INTO digybot.Organizaciones (id, nombre, email) VALUES (1, 'Test Org', 'test@example.com');

-- Insertar usuario de prueba (password: password123)
INSERT INTO digybot.Users (email, password_hash, organizacionId, profile) 
VALUES ('admin@test.com', '$2b$10$YixZaYV34HLkwX3ztJxF2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW', 1, 'admin');

COMMIT;
```

**O usando MySQL CLI:**

```bash
mysql -u root -p < setup.sql
```

---

## 3️⃣ Actualizar `.env` con tus Datos

Actualiza el archivo `.env`:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASS=tu_password_mysql
DB_NAME=digybot
JWT_SECRET=tu-secret-super-seguro-aqui
FRONTEND_DNS=http://localhost:3001/
```

---

## 4️⃣ Agregar MercadoPagoCredential a Sequelize

**Edita** `src/databases/sequelize/sequelize.providers.ts`:

**Busca esta línea (aprox línea 3):**
```typescript
import ProductVariantGroups from './modelsDigybot/ProductVariantGroups';
```

**Agrega debajo:**
```typescript
import MercadoPagoCredential from './modelsDigybot/MercadoPagoCredential';
```

**Luego busca la array `models:` (aprox línea 90)**, y agrega:
```typescript
MercadoPagoCredential,  // ← Agregar esta línea
```

---

## 5️⃣ Iniciar Servidor + Test Real

```bash
# Terminal 1: Servidor
npm run start

# Terminal 2: Test 1 - Login
Invoke-WebRequest -Uri "http://localhost:3000/login" `
  -Method POST `
  -Body (@{ email = "admin@test.com"; password = "password123" } | ConvertTo-Json) `
  -ContentType "application/json" `
  -UseBasicParsing
```

**Esperado:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": 1, "email": "admin@test.com", "organizacion": 1 }
}
```

---

## 6️⃣ Test 2 - Crear Credencial CON JWT

```powershell
# Primero copia el access_token del login
$token = "eyJhbGciOiJIUzI1NiIs..."

# Ahora crea la credencial
$body = @{
    name = "Mi Mercado Pago"
    accessToken = "APP_USR_1234567890"
    publicKey = "APP_USR_PUBLIC_1234567890"
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

Invoke-WebRequest -Uri "http://localhost:3000/mercado-pago-digybot/credentials" `
  -Method POST `
  -Body $body `
  -Headers $headers `
  -UseBasicParsing
```

**Esperado:**
```json
{
  "id": 1,
  "organizationId": 1,
  "name": "Mi Mercado Pago",
  "accessToken": "APP_USR_1234567890",
  "publicKey": "APP_USR_PUBLIC_1234567890"
}
```

---

## 7️⃣ Test 3 - Listar Credenciales CON JWT

```powershell
$token = "eyJhbGciOiJIUzI1NiIs..."

$headers = @{
    "Authorization" = "Bearer $token"
}

Invoke-WebRequest -Uri "http://localhost:3000/mercado-pago-digybot/credentials" `
  -Headers $headers `
  -UseBasicParsing
```

**Esperado:**
```json
[
  {
    "id": 1,
    "organizationId": 1,
    "name": "Mi Mercado Pago",
    "accessToken": "APP_USR_1234567890"
  }
]
```

---

## ⚡ Resumen Paso a Paso Rápido

| Paso | Comando | Tiempo |
|------|---------|--------|
| 1. Crear BD | `CREATE DATABASE digybot;` | 10s |
| 2. Crear tablas | Ejecutar SQL arriba | 20s |
| 3. Actualizar .env | Editar variables | 1m |
| 4. Agregar modelo | Import en sequelize.providers.ts | 1m |
| 5. Compilar | `npm run build` | 30s |
| 6. Test Login | POST /login | 5s |
| 7. Test Mercado Pago | POST /credentials + JWT | 5s |

**TOTAL: ~4 minutos** ⏱️

---

## 🔐 Notas Importantes

✅ El usuario `admin@test.com` ya existe en la BD  
✅ Password: `password123`  
✅ OrganizationId: `1`  
✅ El JWT token durará 24 horas (configurable)  
✅ Todos los endpoints de Mercado Pago requieren JWT + organizationId válida  

---

## 🚨 Si Algo Falla

### Error: "Access denied for user 'root'@'localhost'"
```bash
# Usa la contraseña correcta de MySQL
mysql -u root -p
```

### Error: "Table 'digybot.Users' doesn't exist"
```bash
# Asegúrate de ejecutar TODO el SQL arriba
```

### Error: "Unknown column 'MercadoPagoCredential'"
```bash
# Verificar que agregaste el import en sequelize.providers.ts
```

### Error 401 en endpoints
```bash
# Asegúrate de incluir el Authorization header con el token JWT
```

---

**¿Listo? ¡Ahora tienes un sistema REAL funcionando!** 🚀
