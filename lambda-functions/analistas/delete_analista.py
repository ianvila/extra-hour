import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, handle_exception, log_request, log_response

def handler(event, context):
    """DELETE /api/analistas/{id} - Eliminar analista"""
    try:
        log_request(event, "DELETE Analista")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('id')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ID", "ID del analista es requerido")
        
        # Verificar que el analista existe
        analista_existente = db_client.get_analista_by_id(analista_id)
        if not analista_existente:
            return create_error_response(404, "ANALYST_NOT_FOUND", f"Analista con ID {analista_id} no encontrado")
        
        # Eliminar analista de la base de datos
        db_client.delete_analista(analista_id)
        
        response = create_success_response(
            data={'deleted_id': analista_id},
            message="Analista eliminado exitosamente"
        )
        
        log_response(response, "DELETE Analista")
        return response
        
    except Exception as e:
        return handle_exception(e, "DELETE Analista") 