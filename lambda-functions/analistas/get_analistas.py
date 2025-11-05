import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_query_params, handle_exception, log_request, log_response
from shared.validators import validator

def handler(event, context):
    """GET /api/analistas - Obtener lista de analistas"""
    try:
        log_request(event, "GET Analistas")
        
        # Obtener parámetros de query
        query_params = get_query_params(event)
        
        # Validar parámetros permitidos
        allowed_params = ['team', 'search', 'sortBy', 'sortOrder', 'page', 'limit']
        is_valid, errors = validator.validate_query_params(query_params, allowed_params)
        if not is_valid:
            return create_error_response(400, "INVALID_PARAMS", f"Parámetros no permitidos: {', '.join(errors)}")
        
        # Extraer parámetros
        team = query_params.get('team')
        search = query_params.get('search')
        sort_by = query_params.get('sortBy', 'Name')
        sort_order = query_params.get('sortOrder', 'asc')
        page = int(query_params.get('page', 1))
        limit = int(query_params.get('limit', 50))
        
        # Validar valores
        if page < 1:
            page = 1
        if limit < 1 or limit > 100:
            limit = 50
        
        # Obtener analistas de la base de datos
        analistas = db_client.get_analistas(team=team, search=search)
        
        # Ordenar resultados
        if sort_by in ['Name', 'AnalistaID', 'Team', 'Type', 'Hours']:
            reverse_sort = sort_order.lower() == 'desc'
            analistas.sort(key=lambda x: x.get(sort_by, ''), reverse=reverse_sort)
        
        # Aplicar paginación
        start_index = (page - 1) * limit
        end_index = start_index + limit
        paginated_analistas = analistas[start_index:end_index]
        
        # Construir respuesta
        response_data = {
            'data': paginated_analistas,
            'count': len(paginated_analistas),
            'total_count': len(analistas),
            'pagination': {
                'page': page,
                'limit': limit,
                'total_pages': (len(analistas) + limit - 1) // limit,
                'has_next': end_index < len(analistas),
                'has_prev': page > 1
            },
            'filters': {
                'team': team,
                'search': search,
                'sortBy': sort_by,
                'sortOrder': sort_order
            }
        }
        
        response = create_success_response(
            data=response_data,
            message=f"Se encontraron {len(analistas)} analistas"
        )
        
        log_response(response, "GET Analistas")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Analistas") 