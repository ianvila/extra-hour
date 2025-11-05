import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """POST /api/solicitudes - Crear nueva solicitud"""
    try:
        log_request(event, "CREATE Solicitud")
        
        # Parsear datos del evento
        data = parse_event(event)
        
        if not data:
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        
        # Validar datos
        is_valid, errors = validator.validate_solicitud_data(data)
        if not is_valid:
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        # Crear solicitud en la base de datos
        solicitud_creada = db_client.create_solicitud(data)
        
        response = create_success_response(
            data=solicitud_creada,
            message="Solicitud creada exitosamente"
        )
        
        # Cambiar status code a 201 para creación exitosa
        response['statusCode'] = 201
        
        log_response(response, "CREATE Solicitud")
        return response
        
    except ValueError as e:
        # Error de validación específico (ej: analista no existe, horas insuficientes)
        if "no existe" in str(e):
            return create_error_response(404, "ANALYST_NOT_FOUND", str(e))
        elif "horas suficientes" in str(e):
            return create_error_response(400, "INSUFFICIENT_HOURS", str(e))
        else:
            return create_error_response(400, "VALIDATION_ERROR", str(e))
    except Exception as e:
        return handle_exception(e, "CREATE Solicitud") 