# Ejemplos de eventos JSON para pruebas Lambda

A continuación se muestran ejemplos de eventos (event) que puedes usar para probar cada uno de los handlers de tu proyecto usando la consola de AWS Lambda o pruebas unitarias.

---

## Analistas

### Crear Analista (`analistas/create_analista.py`)
```json
{
  "resource": "/analistas",
  "path": "/analistas",
  "httpMethod": "POST",
  "headers": {"Content-Type": "application/json"},
  "body": "{\"AnalistaID\": \"juaaperez\", \"Name\": \"Juan Perez\", \"Team\": \"CloudNative - Plataformas\", \"Type\": \"interno\", \"Hours\": 40}",
  "isBase64Encoded": false
}
```

### Obtener Analistas (`analistas/get_analistas.py`)
```json
{
  "resource": "/analistas",
  "path": "/analistas",
  "httpMethod": "GET",
  "queryStringParameters": {}
}
```

### Obtener Analista por ID (`analistas/get_analista_by_id.py`)
```json
{
  "resource": "/analistas/{id}",
  "path": "/analistas/123",
  "httpMethod": "GET",
  "pathParameters": {"id": "123"}
}
```

### Actualizar Analista (`analistas/update_analista.py`)
```json
{
  "resource": "/analistas/{id}",
  "path": "/analistas/iaavila",
  "httpMethod": "PUT",
  "pathParameters": {"id": "iaavila"},
  "body": "{\"Team\": \"CloudNative - Gobierno\", \"Hours\": 35}",
  "isBase64Encoded": false
}
```

### Eliminar Analista (`analistas/delete_analista.py`)
```json
{
  "resource": "/analistas/{id}",
  "path": "/analistas/123",
  "httpMethod": "DELETE",
  "pathParameters": {"id": "123"}
}
```

---

## Registros

### Crear Registro (`registros/create_registro.py`)
```json
{
  "resource": "/registros",
  "path": "/registros",
  "httpMethod": "POST",
  "headers": {"Content-Type": "application/json"},
  "body": "{\"AnalistaID\": \"iaavila\", \"Date\": \"2024-05-01\", \"StartTime\": \"09:00\", \"EndTime\": \"17:00\", \"Category\": \"Desarrollo\", \"Description\": \"Implementación de feature X\", \"Link\": \"https://github.com/project/issue\", \"State\": \"Active\"}",
  "isBase64Encoded": false
}

**Nota:** El campo `RegisterID` se genera automáticamente con formato único (ej: R1703123456789ABCD1234)

**Importante:** Al crear un registro, las horas se calculan automáticamente y se suman al analista.
```

### Obtener Registros (`registros/get_registros.py`)
```json
{
  "resource": "/registros/{analistaId}",
  "path": "/registros/123",
  "httpMethod": "GET",
  "pathParameters": {"analistaId": "123"},
  "queryStringParameters": {
    "dateFrom": "2024-05-01",
    "dateTo": "2024-05-31",
    "category": "Desarrollo",
    "sortBy": "Date",
    "sortOrder": "desc",
    "page": "1",
    "limit": "10"
  }
}
```

### Archivar Registro (`registros/update_registro.py`)

**IMPORTANTE:** Para archivar un registro, primero debes crear uno usando el endpoint POST `/registros` y usar el ID que devuelve.

**Paso 1: Crear un registro (para obtener un ID válido)**
```json
{
  "resource": "/registros",
  "path": "/registros",
  "httpMethod": "POST",
  "headers": {"Content-Type": "application/json"},
  "body": "{\"AnalistaID\": \"iaavila\", \"Date\": \"2024-01-15\", \"StartTime\": \"09:00\", \"EndTime\": \"17:00\", \"Description\": \"Desarrollo de funcionalidad\", \"Category\": \"Desarrollo\", \"Link\": \"https://github.com/project/issue\"}",
  "isBase64Encoded": false
}
```

**Paso 2: Archivar el registro usando el ID devuelto**
```json
{
  "resource": "/registros/{analistaId}/{registroId}",
  "path": "/registros/iaavila/R1703123456789ABCD1234",
  "httpMethod": "PATCH",
  "pathParameters": {"analistaId": "iaavila", "registroId": "R1703123456789ABCD1234"},
  "body": "{\"State\": \"Archived\", \"Reason\": \"Registro duplicado, se creó por error\"}",
  "isBase64Encoded": false
}
```

**Nota:** Reemplaza `R1703123456789ABCD1234` con el ID real que devuelve el paso 1.

### Eliminar Registro (`registros/delete_registro.py`)
```json
{
  "resource": "/registros/{analistaId}/{registroId}",
  "path": "/registros/123/456",
  "httpMethod": "DELETE",
  "pathParameters": {"analistaId": "123", "registroId": "456"}
}
```

---

## Solicitudes

### Crear Solicitud (`solicitudes/create_solicitud.py`)
```json
{
  "resource": "/solicitudes",
  "path": "/solicitudes",
  "httpMethod": "POST",
  "headers": {"Content-Type": "application/json"},
  "body": "{\"AnalistaID\": \"123\", \"authorizingLeader\": \"Juan Pérez\", \"StartDate\": \"2024-05-01\", \"EndDate\": \"2024-05-10\", \"TotalHours\": 8}",
  "isBase64Encoded": false
}
```

**Nota:** El campo `RequestID` se genera automáticamente con formato único (ej: REQ1703123456789ABCD1234)

**Importante:** Al crear una solicitud, las horas se restan automáticamente del analista.

### Obtener Solicitudes (`solicitudes/get_solicitudes.py`)
```json
{
  "resource": "/solicitudes/{analistaId}",
  "path": "/solicitudes/123",
  "httpMethod": "GET",
  "pathParameters": {"analistaId": "123"},
  "queryStringParameters": {
    "status": "aprobada",
    "dateFrom": "2024-05-01",
    "dateTo": "2024-05-31",
    "sortBy": "RequestDate",
    "sortOrder": "desc",
    "page": "1",
    "limit": "10"
  }
}
```

### Actualizar Solicitud (`solicitudes/update_solicitud.py`)
```json
{
  "resource": "/solicitudes/{analistaId}/{requestId}",
  "path": "/solicitudes/123/789",
  "httpMethod": "PATCH",
  "pathParameters": {"analistaId": "123", "requestId": "789"},
  "body": "{\"status\": \"aprobada\"}",
  "isBase64Encoded": false
}
```

### Eliminar Solicitud (`solicitudes/delete_solicitud.py`)
```json
{
  "resource": "/solicitudes/{analistaId}/{requestId}",
  "path": "/solicitudes/123/789",
  "httpMethod": "DELETE",
  "pathParameters": {"analistaId": "123", "requestId": "789"}
}
```

---

## Analytics

### Dashboard (`analytics/dashboard.py`)
```json
{
  "resource": "/analytics/dashboard",
  "path": "/analytics/dashboard",
  "httpMethod": "GET"
}
```

### Equipo Stats (`analytics/equipo_stats.py`)
```json
{
  "resource": "/analytics/equipo/{team}",
  "path": "/analytics/equipo/CloudNative%20-%20Plataformas",
  "httpMethod": "GET",
  "pathParameters": {"team": "CloudNative - Plataformas"}
}
```

### Horas Periodo (`analytics/horas_periodo.py`)
```json
{
  "resource": "/analytics/horas-periodo/{analistaId}",
  "path": "/analytics/horas-periodo/123",
  "httpMethod": "GET",
  "pathParameters": {"analistaId": "123"},
  "queryStringParameters": {
    "startDate": "2024-05-01",
    "endDate": "2024-05-31"
  }
}
``` 