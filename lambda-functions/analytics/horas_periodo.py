import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, get_query_params, handle_exception, log_request, log_response
from shared.validators import validator

def handler(event, context):
    """GET /api/analytics/horas-periodo/{analistaId} - Obtener horas trabajadas en un período"""
    try:
        log_request(event, "GET Horas Periodo")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        # Obtener parámetros de query
        query_params = get_query_params(event)
        
        # Validar parámetros permitidos
        allowed_params = ['startDate', 'endDate']
        is_valid, errors = validator.validate_query_params(query_params, allowed_params)
        if not is_valid:
            return create_error_response(400, "INVALID_PARAMS", f"Parámetros no permitidos: {', '.join(errors)}")
        
        # Extraer parámetros
        start_date = query_params.get('startDate')
        end_date = query_params.get('endDate')
        
        # Validar fechas requeridas
        if not start_date or not end_date:
            return create_error_response(400, "MISSING_DATES", "startDate y endDate son requeridos")
        
        # Verificar que el analista existe
        analista = db_client.get_analista_by_id(analista_id)
        if not analista:
            return create_error_response(404, "ANALYST_NOT_FOUND", f"Analista con ID {analista_id} no encontrado")
        
        # Obtener estadísticas de horas del período
        stats = db_client.get_horas_periodo(analista_id, start_date, end_date)
        
        # Agregar información del analista
        stats['analista'] = {
            'id': analista['AnalistaID'],
            'name': analista['Name'],
            'team': analista['Team'],
            'hours_available': analista.get('Hours', 0)
        }
        
        response = create_success_response(
            data=stats,
            message=f"Estadísticas obtenidas para el período {start_date} - {end_date}"
        )
        
        log_response(response, "GET Horas Periodo")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Horas Periodo") 