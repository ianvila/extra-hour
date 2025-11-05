# Lambda Functions - Horas Extra API

Este directorio contiene todas las funciones Lambda para el sistema de gestión de horas extra.

## Estructura del Proyecto

```
lambda-functions/
├── shared/                    # Módulos compartidos
│   ├── database.py           # Cliente DynamoDB
│   ├── auth.py              # Autenticación JWT
│   ├── validators.py        # Validaciones de datos
│   └── utils.py             # Utilidades comunes
│
├── analistas/                # Endpoints de analistas
│   ├── get_analistas.py     # GET /api/analistas
│   ├── get_analista_by_id.py # GET /api/analistas/{id}
│   ├── create_analista.py   # POST /api/analistas
│   ├── update_analista.py   # PUT /api/analistas/{id}
│   └── delete_analista.py   # DELETE /api/analistas/{id}
│
├── registros/                # Endpoints de registros
│   ├── get_registros.py     # GET /api/registros/{analistaId}
│   ├── create_registro.py   # POST /api/registros
│   ├── update_registro.py   # PATCH /api/registros/{analistaId}/{registroId}
│   └── delete_registro.py   # DELETE /api/registros/{analistaId}/{registroId}
│
├── solicitudes/              # Endpoints de solicitudes
│   ├── get_solicitudes.py   # GET /api/solicitudes/{analistaId}
│   ├── create_solicitud.py  # POST /api/solicitudes
│   ├── update_solicitud.py  # PATCH /api/solicitudes/{analistaId}/{requestId}
│   └── delete_solicitud.py  # DELETE /api/solicitudes/{analistaId}/{requestId}
│
├── analytics/                # Endpoints de analytics
│   ├── horas_periodo.py     # GET /api/analytics/horas-periodo/{analistaId}
│   ├── equipo_stats.py      # GET /api/analytics/equipo/{team}
│   └── dashboard.py         # GET /api/analytics/dashboard
│
├── requirements.txt          # Dependencias Python
└── README.md               # Este archivo
```

## Configuración de DynamoDB

### Tablas Requeridas

1. **horas-extra-analistas**
   - Partition Key: `AnalistaID` (String)
   - Atributos: `Name`, `Team`, `Type`, `Hours`, `Enterprise`, `CreatedAt`, `UpdatedAt`

2. **horas-extra-registros**
   - Partition Key: `AnalistaID` (String)
   - Sort Key: `RegisterID` (String)
   - Atributos: `Date`, `StartTime`, `EndTime`, `Description`, `Category`, `Link`, `State`, `CreatedAt`, `UpdatedAt`

3. **horas-extra-solicitudes-aprobadas**
   - Partition Key: `AnalistaID` (String)
   - Sort Key: `RequestID` (String)
   - Atributos: `authorizingLeader`, `StartDate`, `EndDate`, `TotalHours`, `RequestDate`, `Status`, `CreatedAt`, `UpdatedAt`

## Variables de Entorno

Configurar las siguientes variables de entorno en cada Lambda:

```bash
# DynamoDB Tables
ANALISTAS_TABLE=horas-extra-analistas
REGISTROS_TABLE=horas-extra-registros
SOLICITUDES_TABLE=horas-extra-solicitudes-aprobadas

# JWT Secret (cambiar en producción)
JWT_SECRET=your-secret-key-change-in-production

# Logging
LOG_LEVEL=INFO
```

## Deployment

### 1. Instalar Dependencias

```bash
# Crear directorio de deployment
mkdir deployment
cd deployment

# Instalar dependencias
pip install -r ../requirements.txt -t .

# Copiar código
cp -r ../shared .
cp -r ../analistas .
cp -r ../registros .
cp -r ../solicitudes .
cp -r ../analytics .
```

### 2. Crear ZIP para cada Lambda

```bash
# Para cada función Lambda, crear un ZIP con sus dependencias
zip -r analistas-get.zip shared/ analistas/get_analistas.py
zip -r analistas-create.zip shared/ analistas/create_analista.py
# ... repetir para cada función
```

### 3. Desplegar en AWS

```bash
# Crear función Lambda
aws lambda create-function \
  --function-name horas-extra-get-analistas \
  --runtime python3.9 \
  --role arn:aws:iam::YOUR-ACCOUNT:role/lambda-execution-role \
  --handler get_analistas.handler \
  --zip-file fileb://analistas-get.zip \
  --environment Variables='{ANALISTAS_TABLE=horas-extra-analistas}'

# Actualizar función existente
aws lambda update-function-code \
  --function-name horas-extra-get-analistas \
  --zip-file fileb://analistas-get.zip
```

## API Gateway Configuration

### Endpoints

| Método | Endpoint | Lambda Function | Descripción |
|--------|----------|----------------|-------------|
| GET | `/api/analistas` | `get_analistas` | Listar analistas |
| GET | `/api/analistas/{id}` | `get_analista_by_id` | Obtener analista específico |
| POST | `/api/analistas` | `create_analista` | Crear analista |
| PUT | `/api/analistas/{id}` | `update_analista` | Actualizar analista |
| DELETE | `/api/analistas/{id}` | `delete_analista` | Eliminar analista |
| GET | `/api/registros/{analistaId}` | `get_registros` | Listar registros de analista |
| POST | `/api/registros` | `create_registro` | Crear registro |
| PATCH | `/api/registros/{analistaId}/{registroId}` | `update_registro` | Actualizar registro |
| DELETE | `/api/registros/{analistaId}/{registroId}` | `delete_registro` | Eliminar registro |
| GET | `/api/solicitudes/{analistaId}` | `get_solicitudes` | Listar solicitudes de analista |
| POST | `/api/solicitudes` | `create_solicitud` | Crear solicitud |
| PATCH | `/api/solicitudes/{analistaId}/{requestId}` | `update_solicitud` | Actualizar solicitud |
| DELETE | `/api/solicitudes/{analistaId}/{requestId}` | `delete_solicitud` | Eliminar solicitud |
| GET | `/api/analytics/horas-periodo/{analistaId}` | `horas_periodo` | Estadísticas de período |
| GET | `/api/analytics/equipo/{team}` | `equipo_stats` | Estadísticas de equipo |
| GET | `/api/analytics/dashboard` | `dashboard` | Dashboard general |

### CORS Configuration

Configurar CORS en API Gateway:

```json
{
  "AllowOrigin": "*",
  "AllowHeaders": "Content-Type,X-Amz-Date,Authorization,X-Api-Key",
  "AllowMethods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  "MaxAge": "86400"
}
```

## Autenticación

El sistema usa JWT para autenticación. Incluir el header:

```
Authorization: Bearer <token>
```

## Validaciones

### Analistas
- `AnalistaID`: 3-10 caracteres alfanuméricos
- `Name`: Mínimo 2 caracteres
- `Team`: Uno de los equipos válidos
- `Type`: Analista, Líder, o Arquitecto
- `Hours`: Número positivo

### Registros
- `Date`: Formato YYYY-MM-DD
- `StartTime`/`EndTime`: Formato HH:MM
- `EndTime` debe ser posterior a `StartTime`
- `Category`: Desarrollo, Reunión, Documentación, Testing, Otro
- `Description`: Mínimo 5 caracteres

### Solicitudes
- `StartDate`/`EndDate`: Formato YYYY-MM-DD
- `EndDate` debe ser posterior o igual a `StartDate`
- `TotalHours`: Entre 0 y 24
- `authorizingLeader`: Mínimo 2 caracteres

## Respuestas

### Formato de Respuesta Exitosa

```json
{
  "success": true,
  "message": "Operación exitosa",
  "data": { ... }
}
```

### Formato de Respuesta de Error

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Descripción del error"
}
```

## Logging

Todas las funciones incluyen logging detallado para debugging:

- Request/Response logging
- Error tracking
- Performance metrics

## Testing

### Ejemplos de Requests

```bash
# Obtener analistas
curl -X GET "https://your-api-gateway.amazonaws.com/prod/api/analistas?team=CloudNative%20-%20Plataformas"

# Crear analista
curl -X POST "https://your-api-gateway.amazonaws.com/prod/api/analistas" \
  -H "Content-Type: application/json" \
  -d '{
    "AnalistaID": "ABC123",
    "Name": "Juan Pérez",
    "Team": "CloudNative - Plataformas",
    "Type": "Analista"
  }'

# Crear registro
curl -X POST "https://your-api-gateway.amazonaws.com/prod/api/registros" \
  -H "Content-Type: application/json" \
  -d '{
    "AnalistaID": "ABC123",
    "Date": "2024-01-15",
    "StartTime": "09:00",
    "EndTime": "17:00",
    "Description": "Desarrollo de feature",
    "Category": "Desarrollo"
  }'
```

## Mantenimiento

### Monitoreo
- CloudWatch Logs para cada función
- Métricas de latencia y errores
- Alertas para errores 5xx

### Actualizaciones
1. Modificar código en el directorio correspondiente
2. Crear nuevo ZIP con dependencias
3. Actualizar función Lambda
4. Probar en staging antes de producción

### Backup
- DynamoDB tiene backup automático habilitado
- Considerar backup manual de configuraciones críticas

## Seguridad

- Usar IAM roles con mínimos permisos
- Rotar JWT secrets regularmente
- Validar todas las entradas
- Sanitizar datos antes de procesar
- Usar HTTPS en todas las comunicaciones 