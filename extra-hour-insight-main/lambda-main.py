import json
import boto3
from datetime import datetime
from typing import Dict, Any, List

# Configuración de DynamoDB
dynamodb = boto3.resource('dynamodb')
analistas_table = dynamodb.Table('horas-extra-analistas')
registros_table = dynamodb.Table('horas-extra-registros')
solicitudes_table = dynamodb.Table('horas-extra-solicitudes-aprobadas')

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

# ============================================================================
# FUNCIONES PARA ANALISTAS
# ============================================================================

def get_analistas(event: Dict) -> Dict:
    """GET /api/analistas - Obtener lista de analistas"""
    try:
        query_params = event.get('queryStringParameters', {}) or {}
        
        # Construir filtros
        scan_kwargs = {}
        if query_params.get('team'):
            scan_kwargs['FilterExpression'] = '#team = :team'
            scan_kwargs['ExpressionAttributeNames'] = {'#team': 'Team'}
            scan_kwargs['ExpressionAttributeValues'] = {':team': query_params['team']}
        
        response = analistas_table.scan(**scan_kwargs)
        analistas = response.get('Items', [])
        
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

def get_analista_by_id(event: Dict) -> Dict:
    """GET /api/analistas/{id} - Obtener analista por ID"""
    try:
        analista_id = event['pathParameters']['id']
        
        response = analistas_table.get_item(Key={'AnalistaID': analista_id})
        analista = response.get('Item')
        
        if not analista:
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'Analista no encontrado'
            })
        
        return create_response(200, {
            'success': True,
            'data': analista,
            'message': 'Analista obtenido exitosamente'
        })
    except Exception as e:
        print(f"Error in get_analista_by_id: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

def create_analista(event: Dict) -> Dict:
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
        existing = analistas_table.get_item(Key={'AnalistaID': data['AnalistaID']})
        if existing.get('Item'):
            return create_response(409, {
                'success': False,
                'error': 'ANALYST_ID_EXISTS',
                'message': 'El AnalistaID ya existe'
            })
        
        # Valores por defecto
        data.setdefault('Enterprise', 'Nequi')
        data.setdefault('Hours', 0)
        data['CreatedAt'] = datetime.utcnow().isoformat()
        data['UpdatedAt'] = datetime.utcnow().isoformat()
        
        analistas_table.put_item(Item=data)
        
        return create_response(201, {
            'success': True,
            'data': data,
            'message': 'Analista creado exitosamente'
        })
    except Exception as e:
        print(f"Error in create_analista: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

def update_analista(event: Dict) -> Dict:
    """PUT /api/analistas/{id} - Actualizar analista"""
    try:
        analista_id = event['pathParameters']['id']
        data = parse_event(event)
        
        # Verificar que el analista existe
        existing = analistas_table.get_item(Key={'AnalistaID': analista_id})
        if not existing.get('Item'):
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'Analista no encontrado'
            })
        
        # Construir expresión de actualización
        update_expression = "SET "
        expression_attrs = {}
        
        for key, value in data.items():
            if key != 'AnalistaID':  # No permitir actualizar el ID
                update_expression += f"#{key} = :{key}, "
                expression_attrs[f"#{key}"] = key
                expression_attrs[f":{key}"] = value
        
        update_expression += "#UpdatedAt = :UpdatedAt"
        expression_attrs["#UpdatedAt"] = "UpdatedAt"
        expression_attrs[":UpdatedAt"] = datetime.utcnow().isoformat()
        
        response = analistas_table.update_item(
            Key={'AnalistaID': analista_id},
            UpdateExpression=update_expression,
            ExpressionAttributeNames=expression_attrs,
            ExpressionAttributeValues={k: v for k, v in expression_attrs.items() if k.startswith(':')},
            ReturnValues="ALL_NEW"
        )
        
        return create_response(200, {
            'success': True,
            'data': response['Attributes'],
            'message': 'Analista actualizado exitosamente'
        })
    except Exception as e:
        print(f"Error in update_analista: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

# ============================================================================
# FUNCIONES PARA REGISTROS
# ============================================================================

def get_registros(event: Dict) -> Dict:
    """GET /api/registros/{analistaId} - Obtener registros de un analista"""
    try:
        analista_id = event['pathParameters']['analistaId']
        query_params = event.get('queryStringParameters', {}) or {}
        
        # Construir query
        query_kwargs = {
            'KeyConditionExpression': '#analistaId = :analistaId',
            'ExpressionAttributeNames': {'#analistaId': 'AnalistaID'},
            'ExpressionAttributeValues': {':analistaId': analista_id}
        }
        
        # Agregar filtros si existen
        if query_params.get('dateFrom') or query_params.get('dateTo'):
            filter_expressions = []
            if query_params.get('dateFrom'):
                filter_expressions.append('#date >= :dateFrom')
                query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                query_kwargs['ExpressionAttributeValues'][':dateFrom'] = query_params['dateFrom']
            
            if query_params.get('dateTo'):
                filter_expressions.append('#date <= :dateTo')
                query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                query_kwargs['ExpressionAttributeValues'][':dateTo'] = query_params['dateTo']
            
            if filter_expressions:
                query_kwargs['FilterExpression'] = ' AND '.join(filter_expressions)
        
        response = registros_table.query(**query_kwargs)
        registros = response.get('Items', [])
        
        return create_response(200, {
            'success': True,
            'data': registros,
            'count': len(registros),
            'message': 'Registros obtenidos exitosamente'
        })
    except Exception as e:
        print(f"Error in get_registros: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

def create_registro(event: Dict) -> Dict:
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
        analista = analistas_table.get_item(Key={'AnalistaID': data['AnalistaID']})
        if not analista.get('Item'):
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'El analista no existe'
            })
        
        # Generar RegisterID único
        import uuid
        data['RegisterID'] = f"R{uuid.uuid4().hex[:8].upper()}"
        data.setdefault('Link', '')
        data.setdefault('State', 'Active')  # Estado inicial para nuevos registros
        data['CreatedAt'] = datetime.utcnow().isoformat()
        data['UpdatedAt'] = datetime.utcnow().isoformat()
        
        registros_table.put_item(Item=data)
        
        return create_response(201, {
            'success': True,
            'data': data,
            'message': 'Registro creado exitosamente'
        })
    except Exception as e:
        print(f"Error in create_registro: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

def update_registro(event: Dict) -> Dict:
    """PATCH /api/registros/{analistaId}/{registroId} - Actualizar registro"""
    try:
        analista_id = event['pathParameters']['analistaId']
        registro_id = event['pathParameters']['registroId']
        update_data = parse_event(event)
        
        # Verificar que el registro existe
        registro = registros_table.get_item(
            Key={
                'AnalistaID': analista_id,
                'RegisterID': registro_id
            }
        )
        
        if not registro.get('Item'):
            return create_response(404, {
                'success': False,
                'error': 'RECORD_NOT_FOUND',
                'message': 'El registro no existe'
            })
        
        # Actualizar campos permitidos
        allowed_fields = ['Date', 'StartTime', 'EndTime', 'Description', 'Link', 'Category', 'State', 'Reason', 'ArchivedAt']
        update_expressions = []
        expression_attribute_names = {}
        expression_attribute_values = {}
        
        for field, value in update_data.items():
            if field in allowed_fields:
                update_expressions.append(f"#{field} = :{field}")
                expression_attribute_names[f"#{field}"] = field
                expression_attribute_values[f":{field}"] = value
        
        # Agregar UpdatedAt
        update_expressions.append("#UpdatedAt = :UpdatedAt")
        expression_attribute_names["#UpdatedAt"] = "UpdatedAt"
        expression_attribute_values[":UpdatedAt"] = datetime.utcnow().isoformat()
        
        if not update_expressions:
            return create_response(400, {
                'success': False,
                'error': 'NO_VALID_FIELDS',
                'message': 'No se proporcionaron campos válidos para actualizar'
            })
        
        # Ejecutar actualización
        registros_table.update_item(
            Key={
                'AnalistaID': analista_id,
                'RegisterID': registro_id
            },
            UpdateExpression=f"SET {', '.join(update_expressions)}",
            ExpressionAttributeNames=expression_attribute_names,
            ExpressionAttributeValues=expression_attribute_values,
            ReturnValues="ALL_NEW"
        )
        
        # Obtener registro actualizado
        updated_registro = registros_table.get_item(
            Key={
                'AnalistaID': analista_id,
                'RegisterID': registro_id
            }
        )
        
        return create_response(200, {
            'success': True,
            'data': updated_registro['Item'],
            'message': 'Registro actualizado exitosamente'
        })
        
    except Exception as e:
        print(f"Error in update_registro: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

# ============================================================================
# FUNCIONES PARA SOLICITUDES
# ============================================================================

def get_solicitudes(event: Dict) -> Dict:
    """GET /api/solicitudes/{analistaId} - Obtener solicitudes de un analista"""
    try:
        analista_id = event['pathParameters']['analistaId']
        
        response = solicitudes_table.query(
            KeyConditionExpression='#analistaId = :analistaId',
            ExpressionAttributeNames={'#analistaId': 'AnalistaID'},
            ExpressionAttributeValues={':analistaId': analista_id}
        )
        
        solicitudes = response.get('Items', [])
        
        return create_response(200, {
            'success': True,
            'data': solicitudes,
            'count': len(solicitudes),
            'message': 'Solicitudes obtenidas exitosamente'
        })
    except Exception as e:
        print(f"Error in get_solicitudes: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        })

def create_solicitud(event: Dict) -> Dict:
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
        analista = analistas_table.get_item(Key={'AnalistaID': data['AnalistaID']})
        if not analista.get('Item'):
            return create_response(404, {
                'success': False,
                'error': 'ANALYST_NOT_FOUND',
                'message': 'El analista no existe'
            })
        
        if analista['Item']['Hours'] < data['TotalHours']:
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
        
        solicitudes_table.put_item(Item=data)
        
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

# ============================================================================
# ROUTER PRINCIPAL
# ============================================================================

def handler(event, context):
    """Función principal que maneja todas las rutas"""
    try:
        # Obtener información de la ruta
        path = event.get('path', '')
        method = event.get('httpMethod', '')
        
        print(f"Request: {method} {path}")
        
        # Router basado en path y method
        if path.startswith('/api/analistas'):
            if method == 'GET':
                if '{id}' in path:
                    return get_analista_by_id(event)
                else:
                    return get_analistas(event)
            elif method == 'POST':
                return create_analista(event)
            elif method == 'PUT':
                return update_analista(event)
        
        elif path.startswith('/api/registros'):
            if method == 'GET':
                return get_registros(event)
            elif method == 'POST':
                return create_registro(event)
            elif method == 'PATCH':
                return update_registro(event)
        
        elif path.startswith('/api/solicitudes'):
            if method == 'GET':
                return get_solicitudes(event)
            elif method == 'POST':
                return create_solicitud(event)
        
        # Ruta no encontrada
        return create_response(404, {
            'success': False,
            'error': 'NOT_FOUND',
            'message': 'Ruta no encontrada'
        })
        
    except Exception as e:
        print(f"Error in main handler: {str(e)}")
        return create_response(500, {
            'success': False,
            'error': 'Error interno del servidor',
            'message': str(e)
        }) 