import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """POST /api/analistas - Crear nuevo analista"""
    try:
        log_request(event, "CREATE Analista")
        
        # Parsear datos del evento
        data = parse_event(event)
        
        if not data:
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        
        # Validar datos
        is_valid, errors = validator.validate_analista_data(data)
        if not is_valid:
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        # Crear analista en la base de datos
        analista_creado = db_client.create_analista(data)
        
        response = create_success_response(
            data=analista_creado,
            message="Analista creado exitosamente"
        )
        
        # Cambiar status code a 201 para creación exitosa
        response['statusCode'] = 201
        
        log_response(response, "CREATE Analista")
        return response
        
    except ValueError as e:
        # Error de validación específico (ej: analista ya existe)
        return create_error_response(409, "ANALYST_EXISTS", str(e))
    except Exception as e:
        return handle_exception(e, "CREATE Analista") 