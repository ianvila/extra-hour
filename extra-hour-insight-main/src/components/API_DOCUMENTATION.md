# Documentación de APIs - Sistema de Horas Extra Nequi

## Resumen de Endpoints

Este documento detalla todas las llamadas a la API necesarias para el sistema de gestión de horas extra de Nequi basado en las tablas DynamoDB.

---

## 📋 TABLA DE CONTENIDOS

1. [Estructura de Datos](#estructura-datos)
2. [GET - Obtener Analistas](#get-analistas)
3. [GET - Obtener Registros de Horas](#get-registros)
4. [GET - Obtener Solicitudes Aprobadas](#get-solicitudes)
5. [POST - Crear Analista](#post-analista)
6. [POST - Crear Registro de Horas](#post-registro)
7. [POST - Crear Solicitud](#post-solicitud)
8. [PUT - Actualizar Analista](#put-analista)
9. [PATCH - Actualizar Registro](#patch-registro)
10. [PATCH - Actualizar Solicitud](#patch-solicitud)
11. [DELETE - Eliminar Analista](#delete-analista)
12. [DELETE - Eliminar Registro](#delete-registro)
13. [DELETE - Eliminar Solicitud](#delete-solicitud)
14. [Consideraciones de Seguridad](#consideraciones-seguridad)
15. [Códigos de Error](#codigos-error)

---

## 🗂️ Estructura de Datos {#estructura-datos}

### Tabla: horas-extra-analistas
```json
{
  "AnalistaID": "string",     // Hash Key (Partition Key)
  "Enterprise": "string",     // Ej: "Nequi"
  "Hours": "number",          // Horas acumuladas
  "Name": "string",           // Nombre completo
  "Team": "string",           // Ej: "Plataformas"
  "Type": "string"            // Ej: "Interno"
}
```

### Tabla: horas-extra-registros
```json
{
  "AnalistaID": "string",     // Hash Key (Partition Key)
  "RegisterID": "string",     // Sort Key (Secondary Key)
  "Date": "string",           // Formato: "YYYY-MM-DD"
  "StartTime": "string",      // Formato: "HH:MM"
  "EndTime": "string",        // Formato: "HH:MM"
  "Description": "string",    // Descripción del trabajo
  "Link": "string",           // URL de evidencia
  "Category": "string",       // Ej: "Soporte", "Desarrollo"
  "State": "string"           // Ej: "Active", "Inactive"
}
```

### Tabla: horas-extra-solicitudes-aprobadas
```json
{
  "AnalistaID": "string",        // Hash Key (Partition Key)
  "RequestID": "string",         // Sort Key (Secondary Key)
  "authorizingLeader": "string", // Líder que autoriza
  "EndDate": "string",           // Formato: "YYYY-MM-DD"
  "RequestDate": "string",       // Formato: "YYYY-MM-DD"
  "StartDate": "string",         // Formato: "YYYY-MM-DD"
  "TotalHours": "number"         // Total de horas solicitadas
}
```

---

## 👥 GET - Obtener Analistas {#get-analistas}

**Ubicación en código:** `src/components/RequestHoursPanel.tsx`

```
ENDPOINT: GET /api/analistas
DESCRIPCIÓN: Obtiene la lista completa de analistas de Nequi con sus horas acumuladas
```

### Parámetros de Consulta (Opcionales)
- `team`: string - Filtrar por equipo específico
- `enterprise`: string - Filtrar por empresa (default: "Nequi")
- `type`: string - Filtrar por tipo ("Interno", "Externo")
- `search`: string - Buscar por nombre o AnalistaID
- `sortBy`: string - Campo de ordenamiento ('Name' | 'Hours' | 'Team')
- `sortOrder`: string - Orden ('asc' | 'desc')

### Respuesta Esperada
```json
{
  "success": true,
  "data": [
    {
      "AnalistaID": "iaavila",
      "Enterprise": "Nequi",
      "Hours": 51,
      "Name": "Ian Avila",
      "Team": "Plataformas",
      "Type": "Interno"
    }
  ],
  "count": 1,
  "message": "Analistas obtenidos exitosamente"
}
```

### Obtener Analista Específico
```
ENDPOINT: GET /api/analistas/{AnalistaID}
```

---

## ⏰ GET - Obtener Registros de Horas {#get-registros}

**Ubicación en código:** `src/components/HistoryModal.tsx`

```
ENDPOINT: GET /api/registros/{AnalistaID}
DESCRIPCIÓN: Obtiene todos los registros de horas para un analista específico
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)

### Parámetros de Consulta (Opcionales)
- `dateFrom`: string - Filtrar desde fecha (YYYY-MM-DD)
- `dateTo`: string - Filtrar hasta fecha (YYYY-MM-DD)
- `category`: string - Filtrar por categoría
- `state`: string - Filtrar por estado ("Active", "Inactive")
- `sortBy`: string - Campo de ordenamiento ('Date' | 'RegisterID')
- `sortOrder`: string - Orden ('asc' | 'desc')
- `limit`: number - Límite de resultados

### Respuesta Esperada
```json
{
  "success": true,
  "data": [
    {
      "AnalistaID": "iaavila",
      "RegisterID": "R00000001",
      "Date": "2025-07-21",
      "StartTime": "21:00",
      "EndTime": "23:00",
      "Description": "Soporte a cliente",
      "Link": "https://meet.link",
      "Category": "Soporte",
      "State": "Active"
    }
  ],
  "count": 1,
  "message": "Registros obtenidos exitosamente"
}
```

### Obtener Registro Específico
```
ENDPOINT: GET /api/registros/{AnalistaID}/{RegisterID}
```

---

## 📋 GET - Obtener Solicitudes Aprobadas {#get-solicitudes}

```
ENDPOINT: GET /api/solicitudes/{AnalistaID}
DESCRIPCIÓN: Obtiene todas las solicitudes aprobadas para un analista específico
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)

### Parámetros de Consulta (Opcionales)
- `dateFrom`: string - Filtrar desde fecha de solicitud (YYYY-MM-DD)
- `dateTo`: string - Filtrar hasta fecha de solicitud (YYYY-MM-DD)
- `authorizingLeader`: string - Filtrar por líder autorizador
- `sortBy`: string - Campo de ordenamiento ('RequestDate' | 'TotalHours')
- `sortOrder`: string - Orden ('asc' | 'desc')

### Respuesta Esperada
```json
{
  "success": true,
  "data": [
    {
      "AnalistaID": "iaavila",
      "RequestID": "R00000001",
      "authorizingLeader": "Sergio Durier",
      "EndDate": "2025-07-31",
      "RequestDate": "2025-07-21",
      "StartDate": "2025-07-30",
      "TotalHours": 16
    }
  ],
  "count": 1,
  "message": "Solicitudes obtenidas exitosamente"
}
```

---

## 👤 POST - Crear Analista {#post-analista}

**Ubicación en código:** `src/components/UserInfoForm.tsx` / `src/components/ModifyUserModal.tsx`

```
ENDPOINT: POST /api/analistas
DESCRIPCIÓN: Crea un nuevo analista en el sistema
```

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud
```json
{
  "AnalistaID": "iaavila",
  "Enterprise": "Nequi",
  "Name": "Ian Avila",
  "Team": "Plataformas",
  "Type": "Interno",
  "Hours": 0
}
```

### Campos Requeridos
- `AnalistaID`: string - ID único del analista (no debe existir previamente)
- `Enterprise`: string - Empresa a la que pertenece
- `Name`: string - Nombre completo del analista
- `Team`: string - Equipo de trabajo
- `Type`: string - Tipo de contrato ("Interno" | "Externo")

### Campos Opcionales
- `Hours`: number - Horas acumuladas (default: 0)

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "Enterprise": "Nequi",
    "Hours": 0,
    "Name": "Ian Avila",
    "Team": "Plataformas",
    "Type": "Interno",
    "CreatedAt": "2025-07-22T10:30:00Z",
    "CreatedBy": "admin@nequi.com"
  },
  "message": "Analista creado exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe ser único (no puede existir previamente)
- `AnalistaID` debe seguir formato alfanumérico (ej: "iaavila", "jperez")
- `Name` debe contener solo letras y espacios
- `Team` debe estar en la lista de equipos válidos de Nequi
- `Type` debe ser "Interno" o "Externo"
- `Enterprise` debe ser "Nequi" (por ahora)
- `Hours` debe ser un número >= 0

### Códigos de Error Específicos
- `409` - ANALYST_ID_EXISTS: El AnalistaID ya existe
- `400` - INVALID_ANALYST_ID: Formato de ID inválido
- `400` - INVALID_TEAM: Equipo no válido
- `400` - INVALID_TYPE: Tipo no válido

---

## ➕ POST - Crear Registro de Horas {#post-registro}

**Ubicación en código:** `src/components/OvertimeForm.tsx`

```
ENDPOINT: POST /api/registros
DESCRIPCIÓN: Crea un nuevo registro de horas extra
```

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud
```json
{
  "AnalistaID": "iaavila",
  "Date": "2025-07-21",
  "StartTime": "21:00",
  "EndTime": "23:00",
  "Description": "Soporte a cliente",
  "Link": "https://meet.link",
  "Category": "Soporte"
}
```

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RegisterID": "R00000002",
    "Date": "2025-07-21",
    "StartTime": "21:00",
    "EndTime": "23:00",
    "Description": "Soporte a cliente",
    "Link": "https://meet.link",
    "Category": "Soporte",
    "State": "Active"
  },
  "message": "Registro creado exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla `horas-extra-analistas`
- `EndTime` debe ser posterior a `StartTime`
- `Date` debe ser válida y no futura
- `RegisterID` se genera automáticamente (secuencial)
- `State` se establece como "Active" por defecto

---

## 📝 POST - Crear Solicitud {#post-solicitud}

**Ubicación en código:** `src/components/CompensatoryRequestForm.tsx`

```
ENDPOINT: POST /api/solicitudes
DESCRIPCIÓN: Crea una nueva solicitud de horas compensatorias
```

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud
```json
{
  "AnalistaID": "iaavila",
  "authorizingLeader": "Sergio Durier",
  "StartDate": "2025-07-30",
  "EndDate": "2025-07-31",
  "TotalHours": 16
}
```

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RequestID": "R00000002",
    "authorizingLeader": "Sergio Durier",
    "EndDate": "2025-07-31",
    "RequestDate": "2025-07-22",
    "StartDate": "2025-07-30",
    "TotalHours": 16
  },
  "message": "Solicitud creada exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla `horas-extra-analistas`
- El analista debe tener horas suficientes (`Hours >= TotalHours`)
- `EndDate` debe ser posterior o igual a `StartDate`
- `RequestID` se genera automáticamente
- `RequestDate` se establece como la fecha actual

---

## 🔄 PUT - Actualizar Analista {#put-analista}

**Ubicación en código:** `src/components/ModifyUserModal.tsx`

```
ENDPOINT: PUT /api/analistas/{AnalistaID}
DESCRIPCIÓN: Actualiza completamente la información de un analista existente
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud
```json
{
  "Enterprise": "Nequi",
  "Name": "Ian Avila García",
  "Team": "DevOps",
  "Type": "Interno",
  "Hours": 45
}
```

### Campos Actualizables
- `Enterprise`: string - Empresa a la que pertenece
- `Name`: string - Nombre completo del analista
- `Team`: string - Equipo de trabajo
- `Type`: string - Tipo de contrato ("Interno" | "Externo")
- `Hours`: number - Horas acumuladas

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "Enterprise": "Nequi",
    "Hours": 45,
    "Name": "Ian Avila García",
    "Team": "DevOps",
    "Type": "Interno",
    "UpdatedAt": "2025-07-22T11:15:00Z",
    "UpdatedBy": "admin@nequi.com"
  },
  "message": "Analista actualizado exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla
- `Name` debe contener solo letras y espacios
- `Team` debe estar en la lista de equipos válidos de Nequi
- `Type` debe ser "Interno" o "Externo"
- `Enterprise` debe ser "Nequi"
- `Hours` debe ser un número >= 0
- No se puede cambiar el `AnalistaID` (es inmutable)

### Códigos de Error Específicos
- `404` - ANALYST_NOT_FOUND: El AnalistaID no existe
- `400` - INVALID_TEAM: Equipo no válido
- `400` - INVALID_TYPE: Tipo no válido
- `400` - INVALID_HOURS: Horas inválidas (negativas)
- `403` - IMMUTABLE_FIELD: Intento de cambiar AnalistaID

---

## ✏️ PATCH - Actualizar Registro {#patch-registro}

```
ENDPOINT: PATCH /api/registros/{AnalistaID}/{RegisterID}
DESCRIPCIÓN: Actualiza un registro de horas existente
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)
- `RegisterID`: string - ID del registro (requerido)

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud (Campos Opcionales)
```json
{
  "Date": "2025-07-21",
  "StartTime": "20:00",
  "EndTime": "23:30",
  "Description": "Soporte extendido a cliente",
  "Link": "https://new-meet.link",
  "Category": "Soporte",
  "State": "Active"
}
```

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RegisterID": "R00000001",
    "Date": "2025-07-21",
    "StartTime": "20:00",
    "EndTime": "23:30",
    "Description": "Soporte extendido a cliente",
    "Link": "https://new-meet.link",
    "Category": "Soporte",
    "State": "Active"
  },
  "message": "Registro actualizado exitosamente"
}
```

---

## ✏️ PATCH - Actualizar Solicitud {#patch-solicitud}

```
ENDPOINT: PATCH /api/solicitudes/{AnalistaID}/{RequestID}
DESCRIPCIÓN: Actualiza una solicitud de horas compensatorias existente
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)
- `RequestID`: string - ID de la solicitud (requerido)

### Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer {token}
```

### Body de la Solicitud (Campos Opcionales)
```json
{
  "authorizingLeader": "Ana García",
  "StartDate": "2025-08-01",
  "EndDate": "2025-08-03",
  "TotalHours": 24
}
```

### Campos Actualizables
- `authorizingLeader`: string - Líder que autoriza la solicitud
- `StartDate`: string - Fecha de inicio (YYYY-MM-DD)
- `EndDate`: string - Fecha de fin (YYYY-MM-DD)
- `TotalHours`: number - Total de horas solicitadas

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RequestID": "R00000001",
    "authorizingLeader": "Ana García",
    "EndDate": "2025-08-03",
    "RequestDate": "2025-07-21",
    "StartDate": "2025-08-01",
    "TotalHours": 24,
    "UpdatedAt": "2025-07-22T12:00:00Z",
    "UpdatedBy": "admin@nequi.com"
  },
  "message": "Solicitud actualizada exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla `horas-extra-analistas`
- El `RequestID` debe existir para el analista especificado
- El analista debe tener horas suficientes (`Hours >= TotalHours`)
- `EndDate` debe ser posterior o igual a `StartDate`
- `TotalHours` debe ser un número > 0
- Solo se pueden modificar solicitudes en estado "Pendiente" o "Aprobada"

### Códigos de Error Específicos
- `404` - REQUEST_NOT_FOUND: RequestID no encontrado
- `400` - INSUFFICIENT_HOURS: Horas insuficientes para la nueva cantidad
- `400` - INVALID_DATE_RANGE: Rango de fechas inválido
- `403` - REQUEST_LOCKED: Solicitud ya procesada y no modificable

---

## 🗑️ DELETE - Eliminar Analista {#delete-analista}

**Ubicación en código:** `src/components/ModifyUserModal.tsx`

```
ENDPOINT: DELETE /api/analistas/{AnalistaID}
DESCRIPCIÓN: Elimina un analista del sistema (soft delete)
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)

### Headers Requeridos
```
Authorization: Bearer {token}
```

### Parámetros de Consulta (Opcionales)
- `force`: boolean - Forzar eliminación física (solo admin)
- `reason`: string - Razón de la eliminación

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "Status": "Inactive",
    "DeletedAt": "2025-07-22T13:00:00Z",
    "DeletedBy": "admin@nequi.com",
    "Reason": "Usuario solicitó baja"
  },
  "message": "Analista eliminado exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla
- Solo admin puede realizar eliminación física (`force=true`)
- Verificar que no tenga registros activos pendientes
- Verificar que no tenga solicitudes pendientes de aprobación
- En caso de soft delete, cambiar estado a "Inactive"

### Efectos Secundarios
Al eliminar un analista:
1. Todos sus registros cambian a estado "Archived"
2. Todas sus solicitudes pendientes se cancelan
3. Se mantiene histórico para auditoría
4. Se notifica al equipo correspondiente

### Códigos de Error Específicos
- `404` - ANALYST_NOT_FOUND: El AnalistaID no existe
- `409` - HAS_PENDING_RECORDS: Tiene registros pendientes
- `409` - HAS_PENDING_REQUESTS: Tiene solicitudes pendientes
- `403` - INSUFFICIENT_PERMISSIONS: Solo admin puede forzar eliminación

---

## 🗑️ DELETE - Eliminar Registro {#delete-registro}

```
ENDPOINT: DELETE /api/registros/{AnalistaID}/{RegisterID}
DESCRIPCIÓN: Elimina un registro de horas (cambia State a "Inactive")
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)
- `RegisterID`: string - ID del registro (requerido)

### Headers Requeridos
```
Authorization: Bearer {token}
```

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RegisterID": "R00000001",
    "State": "Inactive"
  },
  "message": "Registro eliminado exitosamente"
}
```

**Nota:** Se recomienda "soft delete" cambiando el `State` a "Inactive" en lugar de eliminación física.

---

## 🗑️ DELETE - Eliminar Solicitud {#delete-solicitud}

```
ENDPOINT: DELETE /api/solicitudes/{AnalistaID}/{RequestID}
DESCRIPCIÓN: Elimina una solicitud de horas compensatorias (soft delete)
```

### Parámetros de Ruta
- `AnalistaID`: string - ID del analista (requerido)
- `RequestID`: string - ID de la solicitud (requerido)

### Headers Requeridos
```
Authorization: Bearer {token}
```

### Parámetros de Consulta (Opcionales)
- `force`: boolean - Forzar eliminación física (solo admin)
- `reason`: string - Razón de la eliminación

### Respuesta Esperada
```json
{
  "success": true,
  "data": {
    "AnalistaID": "iaavila",
    "RequestID": "R00000001",
    "Status": "Cancelled",
    "CancelledAt": "2025-07-22T14:00:00Z",
    "CancelledBy": "iaavila",
    "Reason": "Cambio de planes"
  },
  "message": "Solicitud eliminada exitosamente"
}
```

### Validaciones del Backend
- El `AnalistaID` debe existir en la tabla
- El `RequestID` debe existir para el analista especificado
- Solo se pueden eliminar solicitudes en estado "Pendiente" o "Aprobada"
- Las solicitudes "Procesadas" no se pueden eliminar
- Si la solicitud ya fue procesada, devolver las horas al analista

### Efectos Secundarios
Al eliminar una solicitud:
1. Si estaba "Aprobada", devolver las horas al saldo del analista
2. Cambiar estado a "Cancelled" (soft delete)
3. Registrar quién y cuándo la canceló
4. Notificar al líder autorizador sobre la cancelación
5. Mantener histórico para auditoría

### Códigos de Error Específicos
- `404` - REQUEST_NOT_FOUND: RequestID no encontrado
- `409` - REQUEST_ALREADY_PROCESSED: Solicitud ya procesada
- `403` - CANNOT_DELETE_REQUEST: No se puede eliminar en estado actual
- `403` - INSUFFICIENT_PERMISSIONS: Solo admin puede forzar eliminación

---

## 🔒 Consideraciones de Seguridad {#consideraciones-seguridad}

### Autenticación
- Todas las APIs requieren token de autenticación válido
- Los tokens deben tener tiempo de expiración apropiado
- Implementar refresh tokens para sesiones largas

### Autorización
- **Usuarios:** Solo pueden ver/crear/modificar sus propias solicitudes
- **Líderes:** Pueden aprobar/rechazar solicitudes de su equipo
- **Admin:** Acceso completo a todas las operaciones

### Validaciones
- Sanitizar todas las entradas del usuario
- Validar tipos de datos y rangos permitidos
- Implementar rate limiting para prevenir spam
- Logging de todas las operaciones sensibles

---

## ⚠️ Códigos de Error {#codigos-error}

### Códigos HTTP Estándar
- `200` - Éxito
- `201` - Creado exitosamente
- `400` - Solicitud incorrecta (datos inválidos)
- `401` - No autorizado (token inválido/expirado)
- `403` - Prohibido (sin permisos)
- `404` - No encontrado
- `409` - Conflicto (solicitud duplicada)
- `422` - Entidad no procesable (validación fallida)
- `500` - Error interno del servidor

### Formato de Respuesta de Error
```json
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string",
    "details": "string | object"
  },
  "timestamp": "string (ISO)"
}
```

### Códigos de Error Personalizados
- `ANALYST_NOT_FOUND` - AnalistaID no existe
- `INSUFFICIENT_HOURS` - Horas insuficientes para solicitud
- `INVALID_TIME_RANGE` - Rango de tiempo inválido
- `REGISTER_NOT_FOUND` - RegisterID no encontrado
- `UNAUTHORIZED_ACCESS` - Acceso no autorizado al AnalistaID
- `DUPLICATE_REGISTER` - Registro duplicado para la misma fecha/hora
- `FUTURE_DATE_NOT_ALLOWED` - No se permiten fechas futuras

---

## 🔧 Estructura de DynamoDB

### Índices Recomendados

#### horas-extra-registros
- **GSI1:** `Date-AnalistaID-index` para búsquedas por fecha
- **GSI2:** `Category-Date-index` para reportes por categoría

#### horas-extra-solicitudes-aprobadas
- **GSI1:** `RequestDate-index` para búsquedas por fecha de solicitud
- **GSI2:** `authorizingLeader-index` para consultas por líder

### Operaciones de Batch
```json
// Para obtener múltiples registros eficientemente
{
  "RequestItems": {
    "horas-extra-registros": {
      "Keys": [
        {"AnalistaID": "iaavila", "RegisterID": "R00000001"},
        {"AnalistaID": "iaavila", "RegisterID": "R00000002"}
      ]
    }
  }
}
```

---

## 📊 Consultas Avanzadas

### Obtener Horas por Período
```
ENDPOINT: GET /api/analytics/horas-periodo/{AnalistaID}?startDate=2025-07-01&endDate=2025-07-31
```

### Reportes por Equipo
```
ENDPOINT: GET /api/analytics/equipo/{Team}?period=monthly
```

### Dashboard de Líderes
```
ENDPOINT: GET /api/analytics/lider/{LeaderName}
```

Estas consultas requieren uso de GSI y agregaciones en el backend para optimizar el rendimiento en DynamoDB.

---

## 📝 Notas de Implementación

### Estados de la Aplicación
Al implementar las APIs, considerar estos estados adicionales en los componentes:

```typescript
// Estados adicionales recomendados
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [refreshing, setRefreshing] = useState(false);
```

### Optimizaciones DynamoDB
1. **Caché:** Implementar caché para la lista de analistas
2. **Debounce:** Para búsquedas en tiempo real
3. **Paginación:** Usar tokens de continuación de DynamoDB
4. **Polling:** Para actualizar estados en tiempo real
5. **Batch Operations:** Agrupar operaciones para mejor rendimiento

### Consideraciones de Autorización DynamoDB
- **Analistas:** Solo pueden acceder a sus propios registros (`AnalistaID` del token)
- **Líderes:** Pueden ver registros de su equipo
- **Admin:** Acceso completo a todas las operaciones
- Implementar validación de `AnalistaID` en cada request
- Usar IAM roles para controlar acceso a las tablas