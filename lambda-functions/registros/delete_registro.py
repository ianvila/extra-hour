import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, handle_exception, log_request, log_response

def handler(event, context):
    """DELETE /api/registros/{analistaId}/{registroId} - Eliminar registro"""
    try:
        log_request(event, "DELETE Registro")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        analista_id = path_params.get('analistaId')
        registro_id = path_params.get('registroId')
        
        if not analista_id:
            return create_error_response(400, "MISSING_ANALYST_ID", "ID del analista es requerido")
        
        if not registro_id:
            return create_error_response(400, "MISSING_RECORD_ID", "ID del registro es requerido")
        
        # Verificar que el registro existe
        registro_existente = db_client.get_registro_by_id(analista_id, registro_id)
        if not registro_existente:
            return create_error_response(404, "RECORD_NOT_FOUND", f"Registro con ID {registro_id} no encontrado")
        
        # Eliminar registro de la base de datos
        db_client.delete_registro(analista_id, registro_id)
        
        response = create_success_response(
            data={'deleted_id': registro_id, 'analista_id': analista_id},
            message="Registro eliminado exitosamente"
        )
        
        log_response(response, "DELETE Registro")
        return response
        
    except Exception as e:
        return handle_exception(e, "DELETE Registro") 