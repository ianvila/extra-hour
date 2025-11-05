import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, get_path_params, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """PATCH /api/registros/{analistaId}/{registroId} - Actualizar registro existente"""
    try:
        log_request(event, "UPDATE Registro")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        registro_id = path_params.get('registroId')  # Este viene de la URL como 'registroId'
        
        print(f"DEBUG: analista_id = '{analista_id}' (type: {type(analista_id)})")
        print(f"DEBUG: registro_id = '{registro_id}' (type: {type(registro_id)})")
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        if not registro_id:
            return create_error_response(400, "MISSING_RECORD_ID", "ID del registro es requerido")
        
        # Parsear datos del evento
        data = parse_event(event)
        
        if not data:
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        
        # Verificar que el registro existe
        registro_existente = db_client.get_registro_by_id(analista_id, registro_id)
        if not registro_existente:
            return create_error_response(404, "RECORD_NOT_FOUND", f"Registro con ID {registro_id} no encontrado")
        
        # Validar datos (permitir actualización parcial)
        # Solo validar los campos que se están actualizando
        validation_data = {**registro_existente, **data}
        is_valid, errors = validator.validate_registro_data(validation_data)
        if not is_valid:
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        # Actualizar registro en la base de datos
        registro_actualizado = db_client.update_registro(analista_id, registro_id, data)
        
        response = create_success_response(
            data=registro_actualizado,
            message="Registro actualizado exitosamente"
        )
        
        log_response(response, "UPDATE Registro")
        return response
        
    except Exception as e:
        return handle_exception(e, "UPDATE Registro") 