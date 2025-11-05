import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, parse_event, handle_exception, log_request, log_response, sanitize_input
from shared.validators import validator

def handler(event, context):
    """POST /api/registros - Crear nuevo registro"""
    try:
        log_request(event, "CREATE Registro")
        
        # Parsear datos del evento
        data = parse_event(event)
        print(f"DEBUG: Datos parseados: {data}")
        
        if not data:
            print("DEBUG: Error - cuerpo de la petición vacío")
            return create_error_response(400, "EMPTY_BODY", "El cuerpo de la petición está vacío")
        
        # Sanitizar datos de entrada
        data = sanitize_input(data)
        print(f"DEBUG: Datos sanitizados: {data}")
        
        # Validar datos
        print("DEBUG: Iniciando validación de datos...")
        is_valid, errors = validator.validate_registro_data(data)
        print(f"DEBUG: Validación resultado - Válido: {is_valid}, Errores: {errors}")
        
        if not is_valid:
            print(f"DEBUG: Error de validación: {errors}")
            return create_error_response(400, "VALIDATION_ERROR", "Datos de entrada inválidos", errors)
        
        print("DEBUG: Validación exitosa, creando registro en la base de datos...")
        
        # Crear registro en la base de datos
        registro_creado = db_client.create_registro(data)
        print(f"DEBUG: Registro creado exitosamente: {registro_creado}")
        
        response = create_success_response(
            data=registro_creado,
            message="Registro creado exitosamente"
        )
        
        # Cambiar status code a 201 para creación exitosa
        response['statusCode'] = 201
        
        log_response(response, "CREATE Registro")
        return response
        
    except ValueError as e:
        # Error de validación específico (ej: analista no existe)
        print(f"DEBUG: ValueError capturado: {str(e)}")
        return create_error_response(404, "ANALYST_NOT_FOUND", str(e))
    except Exception as e:
        print(f"DEBUG: Excepción general capturada: {str(e)}")
        print(f"DEBUG: Tipo de excepción: {type(e).__name__}")
        import traceback
        print(f"DEBUG: Traceback: {traceback.format_exc()}")
        return handle_exception(e, "CREATE Registro") 