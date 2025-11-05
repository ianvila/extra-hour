import json
import sys
import os
from urllib.parse import unquote_plus

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_path_params, handle_exception, log_request, log_response

def handler(event, context):
    """GET /api/analytics/equipo/{team} - Obtener estadísticas de un equipo"""
    try:
        log_request(event, "GET Equipo Stats")
        
        # Obtener parámetros de path
        path_params = get_path_params(event)
        team = path_params.get('team')
        # Decodificar por si viene URL-encoded (espacios como %20 o +)
        if isinstance(team, str):
            team = unquote_plus(team).strip()
        
        if not team:
            return create_error_response(400, "MISSING_TEAM", "Nombre del equipo es requerido")
        
        # Validar que el equipo es válido
        valid_teams = [
            'CloudNative - Plataformas',
            'CloudNative - Gobierno', 
            'CloudNative - Operaciones',
            'CloudNative - AmbientesPre'
        ]
        
        if team not in valid_teams:
            return create_error_response(400, "INVALID_TEAM", f"Equipo no válido. Equipos permitidos: {', '.join(valid_teams)}")
        
        # Obtener estadísticas del equipo
        stats = db_client.get_equipo_stats(team)
        
        response = create_success_response(
            data=stats,
            message=f"Estadísticas obtenidas para el equipo {team}"
        )
        
        log_response(response, "GET Equipo Stats")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Equipo Stats") 