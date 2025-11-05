import json
import sys
import os

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, handle_exception, log_request, log_response

def handler(event, context):
    """GET /api/analytics/dashboard - Obtener estadísticas del dashboard"""
    try:
        log_request(event, "GET Dashboard")
        
        # Obtener estadísticas generales
        dashboard_stats = {
            'total_analistas': 0,
            'total_horas': 0,
            'equipos': {},
            'recent_activity': [],
            'top_analistas': []
        }
        
        # Obtener todos los analistas
        all_analistas = db_client.get_analistas()
        dashboard_stats['total_analistas'] = len(all_analistas)
        
        # Calcular total de horas
        total_horas = sum(analista.get('Hours', 0) for analista in all_analistas)
        dashboard_stats['total_horas'] = total_horas
        
        # Estadísticas por equipo
        equipos = {}
        for analista in all_analistas:
            team = analista.get('Team', 'Sin equipo')
            if team not in equipos:
                equipos[team] = {
                    'count': 0,
                    'total_hours': 0,
                    'analistas': []
                }
            
            equipos[team]['count'] += 1
            equipos[team]['total_hours'] += analista.get('Hours', 0)
            equipos[team]['analistas'].append({
                'id': analista['AnalistaID'],
                'name': analista['Name'],
                'hours': analista.get('Hours', 0)
            })
        
        dashboard_stats['equipos'] = equipos
        
        # Top 5 analistas por horas
        sorted_analistas = sorted(all_analistas, key=lambda x: x.get('Hours', 0), reverse=True)
        dashboard_stats['top_analistas'] = [
            {
                'id': a['AnalistaID'],
                'name': a['Name'],
                'team': a['Team'],
                'hours': a.get('Hours', 0)
            }
            for a in sorted_analistas[:5]
        ]
        
        # Actividad reciente (últimos registros)
        # Nota: Esto requeriría una función adicional en db_client para obtener registros recientes
        # Por ahora lo dejamos vacío
        dashboard_stats['recent_activity'] = []
        
        response = create_success_response(
            data=dashboard_stats,
            message="Estadísticas del dashboard obtenidas exitosamente"
        )
        
        log_response(response, "GET Dashboard")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET Dashboard") 