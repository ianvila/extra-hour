import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_query_params, handle_exception, log_request, log_response
from shared.validators import validator

def handler(event, context):
    """GET /api/v1/solicitudes - Obtener todas las solicitudes"""
    try:
        log_request(event, "GET All Solicitudes")
        
        # Obtener parámetros de query
        query_params = get_query_params(event)
        
        # Validar parámetros permitidos
        allowed_params = ['status', 'dateFrom', 'dateTo', 'team', 'sortBy', 'sortOrder', 'page', 'limit']
        is_valid, errors = validator.validate_query_params(query_params, allowed_params)
        if not is_valid:
            return create_error_response(400, "INVALID_PARAMS", f"Parámetros no permitidos: {', '.join(errors)}")
        
        # Extraer parámetros
        status = query_params.get('status')
        date_from = query_params.get('dateFrom')
        date_to = query_params.get('dateTo')
        team = query_params.get('team')
        sort_by = query_params.get('sortBy', 'RequestDate')
        sort_order = query_params.get('sortOrder', 'desc')
        page = int(query_params.get('page', 1))
        limit = int(query_params.get('limit', 100))
        
        # Validar valores
        if page < 1:
            page = 1
        if limit < 1 or limit > 500:  # Límite más alto para obtener todos
            limit = 100
        
        # Obtener todas las solicitudes de la base de datos
        solicitudes = db_client.get_all_solicitudes()
        
        # Aplicar filtros
        filtered_solicitudes = solicitudes
        
        if status:
            filtered_solicitudes = [s for s in filtered_solicitudes if s.get('Status') == status]
        
        if date_from:
            filtered_solicitudes = [s for s in filtered_solicitudes if s.get('StartDate', '') >= date_from]
        
        if date_to:
            filtered_solicitudes = [s for s in filtered_solicitudes if s.get('EndDate', '') <= date_to]
        
        if team:
            # Necesitamos obtener el equipo del analista
            filtered_solicitudes = []
            for s in solicitudes:
                analista = db_client.get_analista_by_id(s.get('AnalistaID'))
                if analista and analista.get('Team') == team:
                    filtered_solicitudes.append(s)
        
        # Ordenar resultados
        if sort_by in ['RequestDate', 'StartDate', 'EndDate', 'TotalHours', 'Status', 'AnalistaID']:
            reverse_sort = sort_order.lower() == 'desc'
            filtered_solicitudes.sort(key=lambda x: x.get(sort_by, ''), reverse=reverse_sort)
        
        # Aplicar paginación
        start_index = (page - 1) * limit
        end_index = start_index + limit
        paginated_solicitudes = filtered_solicitudes[start_index:end_index]
        
        # Construir respuesta
        response_data = {
            'data': paginated_solicitudes,
            'count': len(paginated_solicitudes),
            'total_count': len(filtered_solicitudes),
            'pagination': {
                'page': page,
                'limit': limit,
                'total_pages': (len(filtered_solicitudes) + limit - 1) // limit,
                'has_next': end_index < len(filtered_solicitudes),
                'has_prev': page > 1
            },
            'filters': {
                'status': status,
                'dateFrom': date_from,
                'dateTo': date_to,
                'team': team,
                'sortBy': sort_by,
                'sortOrder': sort_order
            }
        }
        
        response = create_success_response(
            data=response_data,
            message=f"Se encontraron {len(filtered_solicitudes)} solicitudes en total"
        )
        
        log_response(response, "GET All Solicitudes")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET All Solicitudes")
