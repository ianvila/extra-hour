import json
import traceback
import uuid
import time
from decimal import Decimal
from typing import Dict, Any, Optional
from datetime import datetime

def create_response(status_code: int, body: Dict[str, Any], headers: Optional[Dict] = None) -> Dict:
    """Crear respuesta estándar para API Gateway"""
    default_headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
    }
    
    if headers:
        default_headers.update(headers)
    
    return {
        'statusCode': status_code,
        'headers': default_headers,
        'body': json.dumps(body, default=str)
    }

def create_success_response(data: Any = None, message: str = "Operación exitosa") -> Dict:
    """Crear respuesta de éxito"""
    body = {
        'success': True,
        'message': message
    }
    
    if data is not None:
        body['data'] = data
    
    return create_response(200, body)

def create_error_response(status_code: int, error_code: str, message: str, details: Any = None) -> Dict:
    """Crear respuesta de error"""
    body = {
        'success': False,
        'error': error_code,
        'message': message
    }
    
    if details:
        body['details'] = details
    
    return create_response(status_code, body)

def parse_event(event: Dict) -> Dict:
    """Parsear evento de API Gateway"""
    try:
        if event.get('body'):
            return json.loads(event['body'])
        return {}
    except json.JSONDecodeError as e:
        print(f"Error parsing event body: {e}")
        return {}

def get_query_params(event: Dict) -> Dict:
    """Obtener parámetros de query del evento"""
    try:
        params = event.get('queryStringParameters', {}) or {}
        return params
    except Exception as e:
        print(f"Error getting query params: {e}")
        return {}

def get_path_params(event: Dict) -> Dict:
    """Obtener parámetros de path del evento"""
    try:
        print(f"DEBUG: get_path_params - event = {event}")
        params = event.get('pathParameters', {}) or {}
        print(f"DEBUG: get_path_params - params = {params}")
        return params
    except Exception as e:
        print(f"Error getting path params: {e}")
        return {}

def validate_required_fields(data: Dict, required_fields: list) -> tuple[bool, list[str]]:
    """Validar campos requeridos"""
    missing_fields = []
    
    for field in required_fields:
        if field not in data or data[field] is None or data[field] == "":
            missing_fields.append(field)
    
    return len(missing_fields) == 0, missing_fields

def handle_exception(e: Exception, context: str = "Unknown") -> Dict:
    """Manejar excepciones y crear respuesta de error"""
    error_message = f"Error en {context}: {str(e)}"
    print(error_message)
    print(traceback.format_exc())
    
    # Determinar tipo de error
    if isinstance(e, ValueError):
        return create_error_response(400, "VALIDATION_ERROR", str(e))
    elif isinstance(e, KeyError):
        return create_error_response(400, "MISSING_FIELD", f"Campo requerido faltante: {str(e)}")
    elif "not found" in str(e).lower() or "no existe" in str(e).lower():
        return create_error_response(404, "NOT_FOUND", str(e))
    elif "already exists" in str(e).lower() or "ya existe" in str(e).lower():
        return create_error_response(409, "ALREADY_EXISTS", str(e))
    else:
        return create_error_response(500, "INTERNAL_ERROR", "Error interno del servidor")

def format_datetime(dt: datetime) -> str:
    """Formatear datetime a string ISO"""
    return dt.isoformat()

def parse_datetime(date_string: str) -> Optional[datetime]:
    """Parsear string a datetime"""
    try:
        return datetime.fromisoformat(date_string.replace('Z', '+00:00'))
    except ValueError:
        try:
            return datetime.strptime(date_string, '%Y-%m-%d')
        except ValueError:
            return None

def sanitize_input(data: Dict) -> Dict:
    """Sanitizar datos de entrada"""
    sanitized = {}
    
    for key, value in data.items():
        if isinstance(value, str):
            sanitized[key] = value.strip()
        else:
            sanitized[key] = value
    
    return sanitized

def build_filter_expression(filters: Dict) -> tuple[str, Dict, Dict]:
    """Construir expresión de filtro para DynamoDB"""
    if not filters:
        return "", {}, {}
    
    filter_expressions = []
    expression_attrs = {}
    expression_values = {}
    
    for key, value in filters.items():
        if value is not None and value != "":
            filter_expressions.append(f"#{key} = :{key}")
            expression_attrs[f"#{key}"] = key
            expression_values[f":{key}"] = value
    
    filter_expression = " AND ".join(filter_expressions) if filter_expressions else ""
    
    return filter_expression, expression_attrs, expression_values

def paginate_results(items: list, page: int = 1, limit: int = 50) -> Dict:
    """Paginación de resultados"""
    start_index = (page - 1) * limit
    end_index = start_index + limit
    
    paginated_items = items[start_index:end_index]
    total_items = len(items)
    total_pages = (total_items + limit - 1) // limit
    
    return {
        'items': paginated_items,
        'pagination': {
            'page': page,
            'limit': limit,
            'total_items': total_items,
            'total_pages': total_pages,
            'has_next': page < total_pages,
            'has_prev': page > 1
        }
    }

def log_request(event: Dict, context: str = "Lambda"):
    """Log de request para debugging"""
    print(f"=== {context} Request ===")
    print(f"Path: {event.get('path', 'N/A')}")
    print(f"Method: {event.get('httpMethod', 'N/A')}")
    print(f"Headers: {event.get('headers', {})}")
    print(f"Query Params: {get_query_params(event)}")
    print(f"Path Params: {get_path_params(event)}")
    print(f"Body: {event.get('body', 'N/A')}")
    print("=" * 30)

def log_response(response: Dict, context: str = "Lambda"):
    """Log de response para debugging"""
    print(f"=== {context} Response ===")
    print(f"Status Code: {response.get('statusCode', 'N/A')}")
    print(f"Headers: {response.get('headers', {})}")
    print(f"Body: {response.get('body', 'N/A')}")
    print("=" * 30)

def generate_unique_id(prefix: str = "R") -> str:
    """
    Generar ID único combinando timestamp y UUID
    
    Args:
        prefix: Prefijo del ID (ej: 'R' para registros)
    
    Returns:
        ID único con formato: {prefix}{timestamp}{uuid_8_chars}
        Ejemplo: R1703123456789ABCD1234
    """
    timestamp = int(time.time() * 1000)  # Milisegundos para mayor precisión
    uuid_hex = uuid.uuid4().hex.upper()
    return f"{prefix}{timestamp}{uuid_hex[:8]}"

def calculate_hours_between_times(start_time: str, end_time: str) -> Decimal:
    """
    Calcular horas entre dos tiempos en formato HH:MM
    
    Args:
        start_time: Tiempo de inicio (ej: "14:00")
        end_time: Tiempo de fin (ej: "17:00")
    
    Returns:
        Horas calculadas como Decimal (ej: Decimal('3.0'))
    
    Raises:
        ValueError: Si los tiempos no son válidos
    """
    try:
        # Parsear tiempos
        start_hour, start_minute = map(int, start_time.split(':'))
        end_hour, end_minute = map(int, end_time.split(':'))
        
        # Validar rangos
        if not (0 <= start_hour <= 23 and 0 <= start_minute <= 59):
            raise ValueError(f"Tiempo de inicio inválido: {start_time}")
        if not (0 <= end_hour <= 23 and 0 <= end_minute <= 59):
            raise ValueError(f"Tiempo de fin inválido: {end_time}")
        
        # Calcular diferencia en minutos
        start_total_minutes = start_hour * 60 + start_minute
        end_total_minutes = end_hour * 60 + end_minute
        
        # Manejar casos donde end_time es menor que start_time (día siguiente)
        if end_total_minutes <= start_total_minutes:
            end_total_minutes += 24 * 60  # Agregar 24 horas
        
        # Calcular diferencia y convertir a horas
        difference_minutes = end_total_minutes - start_total_minutes
        hours = Decimal(str(difference_minutes)) / Decimal('60')
        
        return round(hours, 2)  # Redondear a 2 decimales
        
    except (ValueError, AttributeError) as e:
        raise ValueError(f"Error calculando horas entre {start_time} y {end_time}: {str(e)}") 