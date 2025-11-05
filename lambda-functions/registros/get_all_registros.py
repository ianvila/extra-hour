import json
import sys
import os
from datetime import datetime, timedelta

# Agregar el directorio shared al path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'shared'))

from shared.database import db_client
from shared.utils import create_success_response, create_error_response, get_query_params, handle_exception, log_request, log_response
from shared.validators import validator

def handler(event, context):
    """GET /api/registros - Obtener todos los registros con filtros de fecha"""
    try:
        log_request(event, "GET All Registros")
        
        # Obtener parámetros de query
        query_params = get_query_params(event)
        
        # Validar parámetros permitidos
        allowed_params = ['dateFrom', 'dateTo', 'category', 'team', 'sortBy', 'sortOrder', 'page', 'limit']
        is_valid, errors = validator.validate_query_params(query_params, allowed_params)
        if not is_valid:
            return create_error_response(400, "INVALID_PARAMS", f"Parámetros no permitidos: {', '.join(errors)}")
        
        # Extraer parámetros y limpiar valores undefined
        date_from = query_params.get('dateFrom')
        date_to = query_params.get('dateTo')
        category = query_params.get('category')
        team = query_params.get('team')
        sort_by = query_params.get('sortBy', 'Date')
        sort_order = query_params.get('sortOrder', 'desc')
        page = int(query_params.get('page', 1))
        limit = int(query_params.get('limit', 1000))  # Límite más alto para reportes
        
        # Limpiar parámetros undefined
        if team == 'undefined':
            team = None
        if category == 'undefined':
            category = None
        
        # Validar valores
        if page < 1:
            page = 1
        if limit < 1 or limit > 2000:
            limit = 1000
        
        # Si no se especifican fechas, usar rango por defecto (último año)
        if not date_from or not date_to:
            end_date = datetime.now()
            start_date = end_date - timedelta(days=365)
            date_from = start_date.strftime('%Y-%m-%d')
            date_to = end_date.strftime('%Y-%m-%d')
        
        print(f"DEBUG: Filtros aplicados - Desde: {date_from}, Hasta: {date_to}, Equipo: {team}, Categoría: {category}")
        
        # Obtener todos los registros de la base de datos
        all_registros = db_client.get_all_registros()
        print(f"DEBUG: Total registros obtenidos: {len(all_registros)}")
        
        # Mostrar algunos registros de ejemplo para debug
        if all_registros:
            print(f"DEBUG: Primer registro de ejemplo: {all_registros[0]}")
        else:
            print("DEBUG: No se encontraron registros en la base de datos")
        
        # Filtrar por rango de fechas y estado (solo registros activos)
        filtered_registros = []
        for registro in all_registros:
            registro_date = registro.get('Date', '')
            registro_state = registro.get('State', 'Active')
            
            # Solo incluir registros activos en el rango de fechas
            if (registro_date and date_from <= registro_date <= date_to and 
                registro_state == 'Active'):
                filtered_registros.append(registro)
        
        print(f"DEBUG: Registros después del filtro de fechas y estado: {len(filtered_registros)}")
        
        # Filtrar por categoría si se especifica
        if category:
            filtered_registros = [r for r in filtered_registros if r.get('Category') == category]
            print(f"DEBUG: Registros después del filtro de categoría: {len(filtered_registros)}")
        
        # Nota: El filtrado por equipo ahora se hace en el frontend
        # La Lambda solo filtra por fechas y categoría, no por equipo
        if team and team != 'Todos los equipos' and team != 'undefined':
            print(f"DEBUG: Parámetro team recibido pero ignorado: {team}")
            print("DEBUG: El filtrado por equipo se hace en el frontend")
        
        # Agrupar por analista y calcular horas
        analistas_summary = {}
        print(f"DEBUG: Procesando {len(filtered_registros)} registros filtrados...")
        
        for i, registro in enumerate(filtered_registros):
            print(f"DEBUG: Procesando registro {i+1}/{len(filtered_registros)}: {registro.get('RegisterID')} - {registro.get('StartTime')} a {registro.get('EndTime')}")
            analista_id = registro.get('AnalistaID')
            if not analista_id:
                continue
                
            if analista_id not in analistas_summary:
                analistas_summary[analista_id] = {
                    'AnalistaID': analista_id,
                    'total_hours': 0,
                    'diurnas_hours': 0,
                    'nocturnas_hours': 0,
                    'registros_count': 0
                }
            
            # Calcular horas del registro usando StartTime y EndTime
            from shared.utils import calculate_hours_between_times
            start_time = registro.get('StartTime', '00:00')
            end_time = registro.get('EndTime', '00:00')
            
            try:
                horas = float(calculate_hours_between_times(start_time, end_time))
            except:
                horas = 0.0
                print(f"DEBUG: Error calculando horas para registro {registro.get('RegisterID')}: {start_time} - {end_time}")
            
            analistas_summary[analista_id]['total_hours'] += horas
            analistas_summary[analista_id]['registros_count'] += 1
            
            # Calcular horas diurnas vs nocturnas
            start_hour = int(start_time.split(':')[0])
            
            if 6 <= start_hour < 22:  # Diurno: 6:00 a 22:00
                analistas_summary[analista_id]['diurnas_hours'] += horas
            else:  # Nocturno: 22:00 a 6:00
                analistas_summary[analista_id]['nocturnas_hours'] += horas
                
            print(f"DEBUG: Registro {registro.get('RegisterID')}: {start_time}-{end_time} = {horas}h (diurno: {6 <= start_hour < 22})")
        
        print(f"DEBUG: Resumen de analistas: {len(analistas_summary)}")
        
        # Mostrar resumen detallado para debug
        for analista_id, summary in analistas_summary.items():
            print(f"DEBUG: {analista_id}: {summary['total_hours']}h totales ({summary['diurnas_hours']}h diurnas, {summary['nocturnas_hours']}h nocturnas) - {summary['registros_count']} registros")
        
        # Convertir a lista y ordenar por horas totales
        summary_list = list(analistas_summary.values())
        summary_list.sort(key=lambda x: x['total_hours'], reverse=(sort_order.lower() == 'desc'))
        
        # Aplicar paginación al resumen
        start_index = (page - 1) * limit
        end_index = start_index + limit
        paginated_summary = summary_list[start_index:end_index]
        
        # Construir respuesta
        response_data = {
            'data': paginated_summary,
            'count': len(paginated_summary),
            'total_count': len(summary_list),
            'pagination': {
                'page': page,
                'limit': limit,
                'total_pages': (len(summary_list) + limit - 1) // limit,
                'has_next': end_index < len(summary_list),
                'has_prev': page > 1
            },
            'filters': {
                'dateFrom': date_from,
                'dateTo': date_to,
                'category': category,
                'team': team,
                'sortBy': sort_by,
                'sortOrder': sort_order
            }
        }
        
        response = create_success_response(
            data=response_data,
            message=f"Se encontraron {len(summary_list)} analistas con registros en el rango especificado"
        )
        
        log_response(response, "GET All Registros")
        return response
        
    except Exception as e:
        return handle_exception(e, "GET All Registros")