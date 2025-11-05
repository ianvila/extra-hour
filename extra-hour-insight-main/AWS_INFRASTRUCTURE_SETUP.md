# 🚀 AWS Infrastructure Setup - Sistema de Horas Extra Nequi

## 📋 ÍNDICE

1. [Estructura de DynamoDB](#estructura-dynamodb)
2. [Estructura de Lambda Functions](#estructura-lambda-functions)
3. [API Gateway Configuration](#api-gateway-configuration)
4. [Código de Lambda Functions](#código-lambda-functions)
5. [Deployment Steps](#deployment-steps)

---

## 🗂️ Estructura de DynamoDB {#estructura-dynamodb}

### Tabla: `horas-extra-analistas`
```json
{
  "AnalistaID": "string",     // Partition Key
  "Enterprise": "string",     // Ej: "Nequi"
  "Hours": "number",          // Horas acumuladas
  "Name": "string",           // Nombre completo
  "Team": "string",           // Ej: "Plataformas"
  "Type": "string",           // Ej: "Interno"
  "CreatedAt": "string",      // ISO timestamp
  "UpdatedAt": "string"       // ISO timestamp
}
```

### Tabla: `horas-extra-registros`
```json
{
  "AnalistaID": "string",     // Partition Key
  "RegisterID": "string",     // Sort Key
  "Date": "string",           // YYYY-MM-DD
  "StartTime": "string",      // HH:MM
  "EndTime": "string",        // HH:MM
  "Description": "string",    // Descripción del trabajo
  "Link": "string",           // URL de evidencia
  "Category": "string",       // Ej: "Soporte", "Desarrollo"
  "State": "string",          // "Active", "Inactive"
  "CreatedAt": "string",      // ISO timestamp
  "UpdatedAt": "string"       // ISO timestamp
}
```

### Tabla: `horas-extra-solicitudes-aprobadas`
```json
{
  "AnalistaID": "string",        // Partition Key
  "RequestID": "string",         // Sort Key
  "authorizingLeader": "string", // Líder que autoriza
  "EndDate": "string",           // YYYY-MM-DD
  "RequestDate": "string",       // YYYY-MM-DD
  "StartDate": "string",         // YYYY-MM-DD
  "TotalHours": "number",        // Total de horas solicitadas
  "Status": "string",            // "pendiente", "aprobada", "rechazada"
  "CreatedAt": "string",         // ISO timestamp
  "UpdatedAt": "string"          // ISO timestamp
}
```

---

## 🏗️ Estructura de Lambda Functions {#estructura-lambda-functions}

### 📁 Estructura de Carpetas
```
lambda-functions/
├── shared/
│   ├── database.py           # Conexión DynamoDB
│   ├── auth.py              # Validación JWT
│   ├── validators.py        # Validaciones de datos
│   └── utils.py             # Utilidades comunes
│
├── analistas/
│   ├── get_analistas.py     # GET /api/analistas
│   ├── get_analista_by_id.py # GET /api/analistas/{id}
│   ├── create_analista.py   # POST /api/analistas
│   ├── update_analista.py   # PUT /api/analistas/{id}
│   └── delete_analista.py   # DELETE /api/analistas/{id}
│
├── registros/
│   ├── get_registros.py     # GET /api/registros/{analistaId}
│   ├── create_registro.py   # POST /api/registros
│   ├── update_registro.py   # PATCH /api/registros/{analistaId}/{registroId}
│   └── delete_registro.py   # DELETE /api/registros/{analistaId}/{registroId}
│
├── solicitudes/
│   ├── get_solicitudes.py   # GET /api/solicitudes/{analistaId}
│   ├── create_solicitud.py  # POST /api/solicitudes
│   ├── update_solicitud.py  # PATCH /api/solicitudes/{analistaId}/{requestId}
│   └── delete_solicitud.py  # DELETE /api/solicitudes/{analistaId}/{requestId}
│
└── analytics/
    ├── horas_periodo.py     # GET /api/analytics/horas-periodo/{analistaId}
    ├── equipo_stats.py      # GET /api/analytics/equipo/{team}
    └── dashboard.py         # GET /api/analytics/dashboard
```

---

## 🌐 API Gateway Configuration {#api-gateway-configuration}

### 📐 Estructura de Endpoints
```
https://your-api-gateway.amazonaws.com/prod/
├── /api/
│   ├── /analistas/
│   │   ├── GET /                    # Listar todos
│   │   ├── POST /                   # Crear nuevo
│   │   ├── GET /{id}               # Obtener por ID
│   │   ├── PUT /{id}               # Actualizar completo
│   │   └── DELETE /{id}            # Eliminar
│   │
│   ├── /registros/
│   │   ├── POST /                   # Crear registro
│   │   ├── GET /{analistaId}       # Listar por analista
│   │   ├── GET /{analistaId}/{registroId}  # Obtener específico
│   │   ├── PATCH /{analistaId}/{registroId} # Actualizar
│   │   └── DELETE /{analistaId}/{registroId} # Eliminar
│   │
│   ├── /solicitudes/
│   │   ├── POST /                   # Crear solicitud
│   │   ├── GET /{analistaId}       # Listar por analista
│   │   ├── GET /{analistaId}/{requestId}  # Obtener específico
│   │   ├── PATCH /{analistaId}/{requestId} # Actualizar
│   │   └── DELETE /{analistaId}/{requestId} # Eliminar
│   │
│   └── /analytics/
│       ├── /horas-periodo/{analistaId} # Horas por período
│       ├── /equipo/{team}          # Estadísticas por equipo
│       └── /dashboard              # Dashboard general
```

### 🔧 Configuración CORS
```yaml
Cors:
  AllowOrigin: "'https://your-cloudfront-domain.cloudfront.net'"
  AllowHeaders: "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
  AllowMethods: "'GET,POST,PUT,PATCH,DELETE,OPTIONS'"
  MaxAge: "'3600'"
```

---

## 🐍 Código de Lambda Functions {#código-lambda-functions}

### 📁 `shared/database.py`
```python
import boto3
import json
from typing import Dict, Any, List
from datetime import datetime

class DynamoDBClient:
    def __init__(self):
        self.dynamodb = boto3.resource('dynamodb')
        self.analistas_table = self.dynamodb.Table('horas-extra-analistas')
        self.registros_table = self.dynamodb.Table('horas-extra-registros')
        self.solicitudes_table = self.dynamodb.Table('horas-extra-solicitudes-aprobadas')
    
    def get_analistas(self, filters: Dict[str, Any] = None) -> List[Dict]:
        """Obtener analistas con filtros opcionales"""
        try:
            scan_kwargs = {}
            
            if filters:
                filter_expressions = []
                expression_attrs = {}
                
                if filters.get('team'):
                    filter_expressions.append('#team = :team')
                    expression_attrs['#team'] = 'Team'
                    expression_attrs[':team'] = filters['team']
                
                if filters.get('search'):
                    filter_expressions.append('contains(#name, :search) OR contains(#id, :search)')
                    expression_attrs['#name'] = 'Name'
                    expression_attrs['#id'] = 'AnalistaID'
                    expression_attrs[':search'] = filters['search']
                
                if filter_expressions:
                    scan_kwargs['FilterExpression'] = ' AND '.join(filter_expressions)
                    scan_kwargs['ExpressionAttributeNames'] = expression_attrs
            
            response = self.analistas_table.scan(**scan_kwargs)
            return response.get('Items', [])
            
        except Exception as e:
            print(f"Error getting analistas: {str(e)}")
            raise
    
    def get_analista_by_id(self, analista_id: str) -> Dict:
        """Obtener analista por ID"""
        try:
            response = self.analistas_table.get_item(
                Key={'AnalistaID': analista_id}
            )
            return response.get('Item')
        except Exception as e:
            print(f"Error getting analista by ID: {str(e)}")
            raise
    
    def create_analista(self, analista_data: Dict) -> Dict:
        """Crear nuevo analista"""
        try:
            analista_data['CreatedAt'] = datetime.utcnow().isoformat()
            analista_data['UpdatedAt'] = datetime.utcnow().isoformat()
            
            self.analistas_table.put_item(Item=analista_data)
            return analista_data
        except Exception as e:
            print(f"Error creating analista: {str(e)}")
            raise
    
    def update_analista(self, analista_id: str, update_data: Dict) -> Dict:
        """Actualizar analista"""
        try:
            update_expression = "SET "
            expression_attrs = {}
            
            for key, value in update_data.items():
                if key != 'AnalistaID':  # No permitir actualizar el ID
                    update_expression += f"#{key} = :{key}, "
                    expression_attrs[f"#{key}"] = key
                    expression_attrs[f":{key}"] = value
            
            update_expression += "#UpdatedAt = :UpdatedAt"
            expression_attrs["#UpdatedAt"] = "UpdatedAt"
            expression_attrs[":UpdatedAt"] = datetime.utcnow().isoformat()
            
            response = self.analistas_table.update_item(
                Key={'AnalistaID': analista_id},
                UpdateExpression=update_expression,
                ExpressionAttributeNames=expression_attrs,
                ExpressionAttributeValues={k: v for k, v in expression_attrs.items() if k.startswith(':')},
                ReturnValues="ALL_NEW"
            )
            
            return response['Attributes']
        except Exception as e:
            print(f"Error updating analista: {str(e)}")
            raise
    
    def get_registros_by_analyst(self, analista_id: str, filters: Dict = None) -> List[Dict]:
        """Obtener registros de un analista"""
        try:
            query_kwargs = {
                'KeyConditionExpression': '#analistaId = :analistaId',
                'ExpressionAttributeNames': {'#analistaId': 'AnalistaID'},
                'ExpressionAttributeValues': {':analistaId': analista_id}
            }
            
            if filters:
                filter_expressions = []
                
                if filters.get('dateFrom'):
                    filter_expressions.append('#date >= :dateFrom')
                    query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                    query_kwargs['ExpressionAttributeValues'][':dateFrom'] = filters['dateFrom']
                
                if filters.get('dateTo'):
                    filter_expressions.append('#date <= :dateTo')
                    query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                    query_kwargs['ExpressionAttributeValues'][':dateTo'] = filters['dateTo']
                
                if filter_expressions:
                    query_kwargs['FilterExpression'] = ' AND '.join(filter_expressions)
            
            response = self.registros_table.query(**query_kwargs)
            return response.get('Items', [])
            
        except Exception as e:
            print(f"Error getting registros: {str(e)}")
            raise
    
    def create_registro(self, registro_data: Dict) -> Dict:
        """Crear nuevo registro"""
        try:
            # Generar RegisterID único
            import uuid
            registro_data['RegisterID'] = f"R{uuid.uuid4().hex[:8].upper()}"
            registro_data['CreatedAt'] = datetime.utcnow().isoformat()
            registro_data['UpdatedAt'] = datetime.utcnow().isoformat()
            
            self.registros_table.put_item(Item=registro_data)
            return registro_data
        except Exception as e:
            print(f"Error creating registro: {str(e)}")
            raise

# Instancia global
db_client = DynamoDBClient()
```

### 📁 `shared/utils.py`
```python
import json
from typing import Dict, Any
from datetime import datetime

def create_response(status_code: int, body: Dict[str, Any]) -> Dict:
    """Crear respuesta estándar para API Gateway"""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
        },
        'body': json.dumps(body, default=str)
    }

def parse_event(event: Dict) -> Dict:
    """Parsear evento de API Gateway"""
    try:
        if event.get('body'):
            return json.loads(event['body'])
        return {}
    except json.JSONDecodeError:
        return {}

def validate_required_fields(data: Dict, required_fields: list) -> bool:
    """Validar campos requeridos"""
    return all(field in data and data[field] for field in required_fields)

def format_date(date_str: str) -> str:
    """Formatear fecha a YYYY-MM-DD"""
    try:
        date_obj = datetime.strptime(date_str, '%Y-%m-%d')
        return date_obj.strftime('%Y-%m-%d')
    except:
        return date_str
```

### 📁 `analistas/get_analistas.py`
```python
import json
from shared.database import db_client
from shared.utils import create_response

def handler(event, context):
    """GET /api/analistas - Obtener lista de analistas"""
    try:
        # Parsear query parameters
        query_params = event.get('queryStringParameters', {}) or {}
        
        filters = {}
        if query_params.get('team'):
            filters['team'] = query_params['team']
        if query_params.get('search'):
            filters['search'] = query_params['search']
        
        # Obtener analistas
        analistas = db_client.get_analistas(filters)
        
        return create_response(200, {
            'success': True,
            'data': analistas,
            'count': len(analistas),
            'message': 'Analistas obtenidos exitosamente'
        })
        
    except Exception as e:
        print(f"Error in get_analistas: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })
```

### 📁 `analistas/create_analista.py`
```python
import json
from shared.database import db_client
from shared.utils import create_response, parse_event, validate_required_fields

def handler(event, context):
    """POST /api/analistas - Crear nuevo analista"""
    try:
        data = parse_event(event)
        
        # Validar campos requeridos
        required_fields = ['AnalistaID', 'Name', 'Team', 'Type']
        if not validate_required_fields(data, required_fields):
            return create_response(400, {
                'success': False,
                'error': 'Campos requeridos faltantes',
                'message': f'Campos requeridos: {", ".join(required_fields)}'
            })
        
        # Verificar si el analista ya existe
        existing_analista = db_client.get_analista_by_id(data['AnalistaID'])
        if existing_analista:
            return create_response(409, {
                'success': False,
                'error': 'ANALYST_ID_EXISTS',
                'message': 'El AnalistaID ya existe'
            })
        
        # Valores por defecto
        data.setdefault('Enterprise', 'Nequi')
        data.setdefault('Hours', 0)
        
        # Crear analista
        new_analista = db_client.create_analista(data)
        
        return create_response(201, {
            'success': True,
            'data': new_analista,
            'message': 'Analista creado exitosamente'
        })
        
    except Exception as e:
        print(f"Error in create_analista: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })
```

### 📁 `registros/create_registro.py`
```python
import json
from shared.database import db_client
from shared.utils import create_response, parse_event, validate_required_fields

def handler(event, context):
    """POST /api/registros - Crear nuevo registro"""
    try:
        data = parse_event(event)
        
        # Validar campos requeridos
        required_fields = ['AnalistaID', 'Date', 'StartTime', 'EndTime', 'Description', 'Category']
        if not validate_required_fields(data, required_fields):
            return create_response(400, {
                'success': False,
                'error': 'Campos requeridos faltantes',
                'message': f'Campos requeridos: {", ".join(required_fields)}'
            })
        
        # Verificar que el analista existe
        analista = db_client.get_analista_by_id(data['AnalistaID'])
        if not analista:
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'El analista no existe'
            })
        
        # Valores por defecto
        data.setdefault('Link', '')
        data.setdefault('State', 'Active')
        
        # Crear registro
        new_registro = db_client.create_registro(data)
        
        return create_response(201, {
            'success': True,
            'data': new_registro,
            'message': 'Registro creado exitosamente'
        })
        
    except Exception as e:
        print(f"Error in create_registro: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })
```

### 📁 `solicitudes/create_solicitud.py`
```python
import json
from shared.database import db_client
from shared.utils import create_response, parse_event, validate_required_fields

def handler(event, context):
    """POST /api/solicitudes - Crear nueva solicitud"""
    try:
        data = parse_event(event)
        
        # Validar campos requeridos
        required_fields = ['AnalistaID', 'authorizingLeader', 'StartDate', 'EndDate', 'TotalHours']
        if not validate_required_fields(data, required_fields):
            return create_response(400, {
                'success': False,
                'error': 'Campos requeridos faltantes',
                'message': f'Campos requeridos: {", ".join(required_fields)}'
            })
        
        # Verificar que el analista existe y tiene horas suficientes
        analista = db_client.get_analista_by_id(data['AnalistaID'])
        if not analista:
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'El analista no existe'
            })
        
        if analista['Hours'] < data['TotalHours']:
            return create_response(400, {
                'success': False,
                'error': 'INSUFFICIENT_HOURS',
                'message': 'El analista no tiene horas suficientes'
            })
        
        # Generar RequestID único
        import uuid
        data['RequestID'] = f"REQ{uuid.uuid4().hex[:8].upper()}"
        data['RequestDate'] = datetime.utcnow().strftime('%Y-%m-%d')
        data['Status'] = 'pendiente'
        data['CreatedAt'] = datetime.utcnow().isoformat()
        data['UpdatedAt'] = datetime.utcnow().isoformat()
        
        # Crear solicitud
        db_client.solicitudes_table.put_item(Item=data)
        
        return create_response(201, {
            'success': True,
            'data': data,
            'message': 'Solicitud creada exitosamente'
        })
        
    except Exception as e:
        print(f"Error in create_solicitud: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })
```

---

## 🚀 Deployment Steps {#deployment-steps}

### 1. **Crear DynamoDB Tables**
```bash
# Usar AWS CLI o CloudFormation para crear las tablas
aws dynamodb create-table \
  --table-name horas-extra-analistas \
  --attribute-definitions AttributeName=AnalistaID,AttributeType=S \
  --key-schema AttributeName=AnalistaID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### 2. **Deploy Lambda Functions**
```bash
# Crear deployment package
cd lambda-functions
zip -r lambda-deployment.zip .

# Deploy cada función
aws lambda create-function \
  --function-name get-analistas \
  --runtime python3.9 \
  --handler get_analistas.handler \
  --zip-file fileb://lambda-deployment.zip \
  --role arn:aws:iam::YOUR-ACCOUNT:role/lambda-execution-role
```

### 3. **Configurar API Gateway**
- Crear REST API
- Crear recursos y métodos según la estructura
- Configurar CORS
- Integrar con Lambda functions

### 4. **Configurar CloudFront**
- Crear distribución
- Configurar S3 bucket como origen
- Configurar HTTPS
- Configurar cache policies

---

## 📝 Notas Importantes

1. **IAM Roles**: Asegúrate de que las Lambda functions tengan permisos para acceder a DynamoDB
2. **Environment Variables**: Configura las variables de entorno en las Lambda functions
3. **CORS**: Configura CORS en API Gateway para permitir requests desde CloudFront
4. **Error Handling**: Implementa manejo de errores robusto en todas las funciones
5. **Logging**: Usa CloudWatch para monitorear las funciones

---

*Esta configuración proporciona una base sólida para tu sistema de horas extra con AWS Lambda, DynamoDB y API Gateway.* 