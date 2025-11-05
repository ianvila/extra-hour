import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, handle_exception, log_request, log_response

def handler(event, context):
    """DELETE /api/solicitudes/{analistaId}/{requestId} - Eliminar solicitud"""
    try:
        log_request(event, "DELETE Solicitud")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        request_id = path_params.get('requestId')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        if not request_id:
            return create_error_response(400, "MISSING_REQUEST_ID", "ID de la solicitud es requerido")
        
        # Verificar que la solicitud existe
        solicitud_existente = db_client.get_solicitud_by_id(analista_id, request_id)
        if not solicitud_existente:
            return create_error_response(404, "REQUEST_NOT_FOUND", f"Solicitud con ID {request_id} no encontrada")
        
        # Eliminar solicitud de la base de datos
        db_client.delete_solicitud(analista_id, request_id)
        
        response = create_success_response(
            data={'deleted_id': request_id, 'analista_id': analista_id},
            message="Solicitud eliminada exitosamente"
        )
        
        log_response(response, "DELETE Solicitud")
        return response
        
    except Exception as e:
        return handle_exception(e, "DELETE Solicitud") 