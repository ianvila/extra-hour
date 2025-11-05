import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, get_path_params, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """PUT /api/analistas/{id} - Actualizar analista existente"""
    try:
        print("DEBUG: Iniciando update_analista.handler")
        log_request(event, "UPDATE Analista")
        
        # Obtener parámetros de path
        print("DEBUG: Obteniendo path_params...")
        path_params = get_path_params(event)
        print(f"DEBUG: path_params = {path_params}")
        analista_id = path_params.get('id')
        print(f"DEBUG: analista_id = {analista_id}")
        
        if not analista_id:
            print("DEBUG: Error - analista_id es None o vacío")
            return create_error_response(400, "MISSING_ID", "ID del analista es requerido")
        
        # Parsear datos del evento
        data = parse_event(event)
        
        if not data:
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        
        # Verificar que el analista existe
        analista_existente = db_client.get_analista_by_id(analista_id)
        if not analista_existente:
            return create_error_response(404, "ANALYST_NOT_FOUND", f"Analista con ID {analista_id} no encontrado")
        
        # Validar datos (permitir actualización parcial)
        # Solo validar los campos que se están actualizando
        validation_data = {**analista_existente, **data}
        is_valid, errors = validator.validate_analista_data(validation_data)
        if not is_valid:
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        # Actualizar analista en la base de datos
        analista_actualizado = db_client.update_analista(analista_id, data)
        
        response = create_success_response(
            data=analista_actualizado,
            message="Analista actualizado exitosamente"
        )
        
        log_response(response, "UPDATE Analista")
        return response
        
    except Exception as e:
        return handle_exception(e, "UPDATE Analista") 