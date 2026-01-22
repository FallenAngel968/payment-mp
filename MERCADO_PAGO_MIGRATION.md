# 🗄️ Migración de Base de Datos - Mercado Pago

## Crear la tabla MercadoPagoCredential

Si usas migraciones manuales con SQL:

### SQL para crear la tabla

```sql
CREATE TABLE IF NOT EXISTS `MercadoPagoCredentials` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizationId` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `accessToken` longtext NOT NULL,
  `publicKey` varchar(255),
  `webhookDigybot` varchar(255),
  `webhookSign` varchar(255),
  `createdAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `organizationId` (`organizationId`),
  CONSTRAINT `MercadoPagoCredentials_ibfk_1` FOREIGN KEY (`organizationId`) REFERENCES `Organizaciones` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Si tienes Sequelize CLI

Si usas el CLI de Sequelize para migraciones:

```bash
# Generar migración
npx sequelize-cli migration:generate --name create-mercado-pago-credential

# El archivo generado estará en migrations/
# Reemplaza el contenido con lo siguiente:

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('MercadoPagoCredentials', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      organizationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Organizaciones',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      accessToken: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      publicKey: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      webhookDigybot: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      webhookSign: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('MercadoPagoCredentials');
  }
};

# Ejecutar migración
npx sequelize-cli db:migrate
```

---

## Verificar la Tabla

Después de crear la tabla, verifica que se creó correctamente:

```sql
DESCRIBE MercadoPagoCredentials;

-- O con información completa:
SELECT * FROM information_schema.TABLES 
WHERE TABLE_NAME = 'MercadoPagoCredentials' 
AND TABLE_SCHEMA = 'tu_base_de_datos';
```

---

## Índices (Opcional pero Recomendado)

```sql
-- Índice para búsquedas por organizationId (ya existe por FK)
-- Agregar si quieres búsquedas rápidas:

CREATE INDEX idx_mercadopago_org_id 
ON MercadoPagoCredentials(organizationId);

CREATE INDEX idx_mercadopago_name 
ON MercadoPagoCredentials(name);
```

---

## Rollback (Si es Necesario)

Si necesitas deshacer la migración:

```bash
npx sequelize-cli db:migrate:undo:all
```

O eliminar la tabla manualmente:

```sql
DROP TABLE IF EXISTS MercadoPagoCredentials;
```

---

## Checklist de Configuración

- [ ] Tabla `MercadoPagoCredentials` creada
- [ ] Modelo `MercadoPagoCredential.ts` importado en el módulo de Base de Datos
- [ ] Relación foreign key con `Organizaciones` establecida
- [ ] Índices creados (opcional)
- [ ] Permisos de lectura/escritura verificados
- [ ] Conexión a BD funcionando correctamente

---

## Integración con Sequelize TypeScript

El modelo ya está creado en:
```
src/databases/sequelize/modelsDigybot/MercadoPagoCredential.ts
```

Asegúrate de importarlo en tu archivo de configuración de Sequelize:

```typescript
import MercadoPagoCredential from 'src/databases/sequelize/modelsDigybot/MercadoPagoCredential';

// En la configuración de Sequelize:
models: [
  // ... otros modelos
  MercadoPagoCredential,
]
```

---

## Testing de la BD

Para verificar que todo funciona:

```bash
# Ejecutar los tests de servicio de conexión
npm run test -- mercado-pago-digybot-connection.service

# O crear una credencial desde la API
POST /mercado-pago-digybot/credentials
{
  "name": "Test",
  "accessToken": "APP_USR-test123"
}

# Y verificar que se guardó en la BD
SELECT * FROM MercadoPagoCredentials;
```

---

✅ **¡La migración está lista!**
