import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, get_path_params, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """PATCH /api/solicitudes/{analistaId}/{requestId} - Actualizar solicitud existente"""
    try:
        log_request(event, "UPDATE Solicitud")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        request_id = path_params.get('requestId')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        if not request_id:
            return create_error_response(400, "MISSING_REQUEST_ID", "ID de la solicitud es requerido")
        
        # Parsear datos del evento
        data = parse_event(event)
        
        if not data:
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        
        # Verificar que la solicitud existe
        solicitud_existente = db_client.get_solicitud_by_id(analista_id, request_id)
        if not solicitud_existente:
            return create_error_response(404, "REQUEST_NOT_FOUND", f"Solicitud con ID {request_id} no encontrada")
        
        # Validar datos (permitir actualización parcial)
        # Solo validar los campos que se están actualizando
        validation_data = {**solicitud_existente, **data}
        is_valid, errors = validator.validate_solicitud_data(validation_data)
        if not is_valid:
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        # Actualizar solicitud en la base de datos
        solicitud_actualizada = db_client.update_solicitud(analista_id, request_id, data)
        
        response = create_success_response(
            data=solicitud_actualizada,
            message="Solicitud actualizada exitosamente"
        )
        
        log_response(response, "UPDATE Solicitud")
        return response
        
    except Exception as e:
        return handle_exception(e, "UPDATE Solicitud") 