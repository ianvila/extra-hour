import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, get_query_params, handle_exception, log_request, log_response
from shared.validators import validator

def handler(event, context):
    """GET /api/solicitudes/{analistaId} - Obtener solicitudes de un analista"""
    try:
        log_request(event, "GET Solicitudes")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        # Obtener parámetros de query
        query_params = get_query_params(event)
        
        # Validar parámetros permitidos
        allowed_params = ['status', 'dateFrom', 'dateTo', 'sortBy', 'sortOrder', 'page', 'limit']
        is_valid, errors = validator.validate_query_params(query_params, allowed_params)
        if not is_valid:
            return create_error_response(400, "INVALID_PARAMS", f"Parámetros no permitidos: {', '.join(errors)}")
        
        # Extraer parámetros
        status = query_params.get('status')
        date_from = query_params.get('dateFrom')
        date_to = query_params.get('dateTo')
        sort_by = query_params.get('sortBy', 'RequestDate')
        sort_order = query_params.get('sortOrder', 'desc')
        page = int(query_params.get('page', 1))
        limit = int(query_params.get('limit', 50))
        
        # Validar valores
        if page < 1:
            page = 1
        if limit < 1 or limit > 100:
            limit = 50
        
        # Verificar que el analista existe
        analista = db_client.get_analista_by_id(analista_id)
        if not analista:
            return create_error_response(404, "ANALYST_NOT_FOUND", f"Analista con ID {analista_id} no encontrado")
        
        # Obtener solicitudes de la base de datos
        solicitudes = db_client.get_solicitudes_by_analyst(analista_id)
        
        # Filtrar por estado si se especifica
        if status:
            solicitudes = [s for s in solicitudes if s.get('Status') == status]
        
        # Filtrar por fecha si se especifica
        if date_from:
            solicitudes = [s for s in solicitudes if s.get('StartDate') >= date_from]
        
        if date_to:
            solicitudes = [s for s in solicitudes if s.get('EndDate') <= date_to]
        
        # Ordenar resultados
        if sort_by in ['RequestDate', 'StartDate', 'EndDate', 'TotalHours', 'Status']:
            reverse_sort = sort_order.lower() == 'desc'
            solicitudes.sort(key=lambda x: x.get(sort_by, ''), reverse=reverse_sort)
        
        # Aplicar paginación
        start_index = (page - 1) * limit
        end_index = start_index + limit
        paginated_solicitudes = solicitudes[start_index:end_index]
        
        # Construir respuesta
        response_data = {
            'data': paginated_solicitudes,
            'count': len(paginated_solicitudes),
            'total_count': len(solicitudes),
            'analista': {
                'id': analista['AnalistaID'],
                'name': analista['Name'],
                'team': analista['Team'],
                'hours_available': analista.get('Hours', 0)
            },
            'pagination': {
                'page': page,
                'limit': limit,
                'total_pages': (len(solicitudes) + limit - 1) // limit,
                'has_next': end_index < len(solicitudes),
                'has_prev': page > 1
            },
            'filters': {
                'status': status,
                'dateFrom': date_from,
                'dateTo': date_to,
                'sortBy': sort_by,
                'sortOrder': sort_order
            }
        }
        
        response = create_success_response(
            data=response_data,
            message=f"Se encontraron {len(solicitudes)} solicitudes para el analista {analista['Name']}"
        )
        
        log_response(response, "GET Solicitudes")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Solicitudes") 