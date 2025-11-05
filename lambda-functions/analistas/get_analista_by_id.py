import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, handle_exception, log_request, log_response

def handler(event, context):
    """GET /api/analistas/{id} - Obtener analista por ID"""
    try:
        log_request(event, "GET Analista by ID")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('id')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ID", "ID del analista es requerido")
        
        # Obtener analista de la base de datos
        analista = db_client.get_analista_by_id(analista_id)
        
        if not analista:
            return create_error_response(404, "ANALYST_NOT_FOUND", f"Analista con ID {analista_id} no encontrado")
        
        response = create_success_response(
            data=analista,
            message="Analista obtenido exitosamente"
        )
        
        log_response(response, "GET Analista by ID")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Analista by ID") 