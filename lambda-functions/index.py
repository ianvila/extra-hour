import json

# Importa tus módulos aquí
from analistas import create_analista, get_analista_by_id, get_analistas, update_analista, delete_analista
from registros import create_registro, get_registros, update_registro, delete_registro
from registros.get_all_registros import handler as get_all_registros
from solicitudes import create_solicitud, get_solicitudes, update_solicitud, delete_solicitud
from solicitudes.get_all_solicitudes import handler as get_all_solicitudes
from analytics import dashboard, equipo_stats, horas_periodo

def lambda_handler(event, context):
    path = event.get("path", "")
    method = event.get("httpMethod", "")
    resource = event.get("resource", "")
    
    # Debug: imprimir todo el evento
    print(f"DEBUG: Path recibido: '{path}', Method: '{method}', Resource: '{resource}'")
    print(f"DEBUG: Evento completo: {json.dumps(event, indent=2)}")

    # Analistas
    if path.startswith("/api/v1/analistas") and method == "POST":
        return create_analista.handler(event, context)
    elif path.startswith("/api/v1/analistas") and method == "GET" and not path.startswith("/api/v1/analistas/"):
        return get_analistas.handler(event, context)
    elif path.startswith("/api/v1/analistas/") and method == "GET":
        return get_analista_by_id.handler(event, context)
    elif path.startswith("/api/v1/analistas/") and method == "PUT":
        print("DEBUG: Coincide con PUT /api/v1/analistas/")
        print(f"DEBUG: path.startswith('/api/v1/analistas/') = {path.startswith('/api/v1/analistas/')}")
        print(f"DEBUG: method == 'PUT' = {method == 'PUT'}")
        return update_analista.handler(event, context)
    elif path.startswith("/api/v1/analistas/") and method == "DELETE":
        return delete_analista.handler(event, context)

    # Registros
    elif path.startswith("/api/v1/registros") and method == "POST" and not path.startswith("/api/v1/registros/"):
        return create_registro.handler(event, context)
    elif path.startswith("/api/v1/registros") and method == "GET" and not path.startswith("/api/v1/registros/"):
        return get_all_registros(event, context)
    elif path.startswith("/api/v1/registros/") and method == "GET":
        return get_registros.handler(event, context)
    elif path.startswith("/api/v1/registros/") and method == "PATCH":
        return update_registro.handler(event, context)
    elif path.startswith("/api/v1/registros/") and method == "PUT":
        return update_registro.handler(event, context)
    elif path.startswith("/api/v1/registros/") and method == "DELETE":
        return delete_registro.handler(event, context)

    # Solicitudes
    elif path.startswith("/api/v1/solicitudes") and method == "POST" and not path.startswith("/api/v1/solicitudes/"):
        return create_solicitud.handler(event, context)
    elif path.startswith("/api/v1/solicitudes") and method == "GET" and not path.startswith("/api/v1/solicitudes/"):
        return get_all_solicitudes(event, context)
    elif path.startswith("/api/v1/solicitudes/") and method == "GET":
        return get_solicitudes.handler(event, context)
    elif path.startswith("/api/v1/solicitudes/") and method == "PUT":
        return update_solicitud.handler(event, context)
    elif path.startswith("/api/v1/solicitudes/") and method == "PATCH":
        return update_solicitud.handler(event, context)
    elif path.startswith("/api/v1/solicitudes/") and method == "DELETE":
        return delete_solicitud.handler(event, context)

    # Analytics
    elif path.startswith("/api/v1/analytics/dashboard") and method == "GET":
        return dashboard.handler(event, context)
    elif path.startswith("/api/v1/analytics/equipo/") and method == "GET":
        return equipo_stats.handler(event, context)
    elif path.startswith("/api/v1/analytics/equipo-stats") and method == "GET":
        return equipo_stats.handler(event, context)
    elif path.startswith("/api/v1/analytics/horas-periodo/") and method == "GET":
        return horas_periodo.handler(event, context)

    # Si no coincide ninguna ruta
    print(f"DEBUG: No coincidió ninguna ruta. Path: '{path}', Method: '{method}'")
    return {
        "statusCode": 404,
        "body": json.dumps({"error": "Ruta o método no soportado"})
    }