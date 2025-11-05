import re
from datetime import datetime
from typing import Dict, List, Any, Optional, Tuple

class DataValidator:
    """Validador de datos para las APIs"""
    
    @staticmethod
    def validate_required_fields(data: Dict, required_fields: List[str]) -> Tuple[bool, List[str]]:
        """Validar campos requeridos"""
        missing_fields = []
        
        for field in required_fields:
            if field not in data or data[field] is None or data[field] == "":
                missing_fields.append(field)
        
        return len(missing_fields) == 0, missing_fields
    
    @staticmethod
    def validate_analista_data(data: Dict) -> Tuple[bool, List[str]]:
        """Validar datos de analista"""
        errors = []
        
        # Campos requeridos
        required_fields = ['AnalistaID', 'Name', 'Team', 'Type']
        is_valid, missing = DataValidator.validate_required_fields(data, required_fields)
        if not is_valid:
            errors.extend([f"Campo requerido faltante: {field}" for field in missing])
        
        # Validar formato de AnalistaID
        if 'AnalistaID' in data:
            if not re.match(r'^[a-zA-Z0-9]{3,10}$', data['AnalistaID']):
                errors.append("AnalistaID debe tener entre 3 y 10 caracteres alfanuméricos")
        
        # Validar Name
        if 'Name' in data:
            if len(data['Name'].strip()) < 2:
                errors.append("Name debe tener al menos 2 caracteres")
        
        # Validar Team
        valid_teams = [
            'CloudNative - Plataformas',
            'CloudNative - Gobierno', 
            'CloudNative - Operaciones',
            'CloudNative - AmbientesPre'
        ]
        if 'Team' in data and data['Team'] not in valid_teams:
            errors.append(f"Team debe ser uno de: {', '.join(valid_teams)}")
        
        # Validar Type
        valid_types = ['interno', 'externo']
        if 'Type' in data and data['Type'] not in valid_types:
            errors.append(f"Type debe ser uno de: {', '.join(valid_types)}")
        
        # Validar Hours (debe ser número positivo)
        if 'Hours' in data:
            try:
                hours = float(data['Hours'])
                if hours < 0:
                    errors.append("Hours debe ser un número positivo")
            except (ValueError, TypeError):
                errors.append("Hours debe ser un número válido")
        
        return len(errors) == 0, errors
    
    @staticmethod
    def validate_registro_data(data: Dict) -> Tuple[bool, List[str]]:
        """Validar datos de registro"""
        errors = []
        
        # Campos requeridos
        required_fields = ['AnalistaID', 'Date', 'StartTime', 'EndTime', 'Description', 'Category']
        is_valid, missing = DataValidator.validate_required_fields(data, required_fields)
        if not is_valid:
            errors.extend([f"Campo requerido faltante: {field}" for field in missing])
        
        # Validar campo State si está presente
        if 'State' in data:
            valid_states = ['Active', 'Archived']
            if data['State'] not in valid_states:
                errors.append(f"State debe ser uno de: {', '.join(valid_states)}")
        
        # Validar campo Link si está presente
        if 'Link' in data and data['Link']:
            if not data['Link'].startswith(('http://', 'https://')):
                errors.append("Link debe ser una URL válida que comience con http:// o https://")
        
        # Validar campo Reason si está presente
        if 'Reason' in data:
            if len(data['Reason'].strip()) < 5:
                errors.append("Reason debe tener al menos 5 caracteres")
        
        # Validar formato de fecha
        if 'Date' in data:
            try:
                datetime.strptime(data['Date'], '%Y-%m-%d')
            except ValueError:
                errors.append("Date debe tener formato YYYY-MM-DD")
        
        # Validar formato de hora
        time_pattern = r'^([01]?[0-9]|2[0-3]):[0-5][0-9]$'
        if 'StartTime' in data:
            if not re.match(time_pattern, data['StartTime']):
                errors.append("StartTime debe tener formato HH:MM")
        
        if 'EndTime' in data:
            if not re.match(time_pattern, data['EndTime']):
                errors.append("EndTime debe tener formato HH:MM")
        
        # Validar que EndTime != StartTime (permitir horarios nocturnos)
        if 'StartTime' in data and 'EndTime' in data:
            try:
                start = datetime.strptime(data['StartTime'], '%H:%M')
                end = datetime.strptime(data['EndTime'], '%H:%M')
                if end == start:
                    errors.append("EndTime no puede ser igual a StartTime")
                # Nota: Permitimos end < start para horarios nocturnos (ej: 22:00 a 02:00)
            except ValueError:
                pass  # Ya se validó el formato arriba
        
        
        # Validar Description
        if 'Description' in data:
            if len(data['Description'].strip()) < 5:
                errors.append("Description debe tener al menos 5 caracteres")
        
        return len(errors) == 0, errors
    
    @staticmethod
    def validate_solicitud_data(data: Dict) -> Tuple[bool, List[str]]:
        """Validar datos de solicitud"""
        errors = []
        
        # Campos requeridos
        required_fields = ['AnalistaID', 'authorizingLeader', 'StartDate', 'EndDate', 'TotalHours']
        is_valid, missing = DataValidator.validate_required_fields(data, required_fields)
        if not is_valid:
            errors.extend([f"Campo requerido faltante: {field}" for field in missing])
        
        # Validar formato de fechas
        if 'StartDate' in data:
            try:
                datetime.strptime(data['StartDate'], '%Y-%m-%d')
            except ValueError:
                errors.append("StartDate debe tener formato YYYY-MM-DD")
        
        if 'EndDate' in data:
            try:
                datetime.strptime(data['EndDate'], '%Y-%m-%d')
            except ValueError:
                errors.append("EndDate debe tener formato YYYY-MM-DD")
        
        # Validar que EndDate >= StartDate
        if 'StartDate' in data and 'EndDate' in data:
            try:
                start = datetime.strptime(data['StartDate'], '%Y-%m-%d')
                end = datetime.strptime(data['EndDate'], '%Y-%m-%d')
                if end < start:
                    errors.append("EndDate debe ser posterior o igual a StartDate")
            except ValueError:
                pass  # Ya se validó el formato arriba
        
        # Validar TotalHours
        if 'TotalHours' in data:
            try:
                hours = float(data['TotalHours'])
                if hours <= 0 or hours > 24:
                    errors.append("TotalHours debe ser un número entre 0 y 24")
            except (ValueError, TypeError):
                errors.append("TotalHours debe ser un número válido")
        
        # Validar authorizingLeader
        if 'authorizingLeader' in data:
            if len(data['authorizingLeader'].strip()) < 2:
                errors.append("authorizingLeader debe tener al menos 2 caracteres")
        
        return len(errors) == 0, errors
    
    @staticmethod
    def validate_query_params(params: Dict, allowed_params: List[str]) -> Tuple[bool, List[str]]:
        """Validar parámetros de query"""
        errors = []
        
        for param in params:
            if param not in allowed_params:
                errors.append(f"Parámetro no permitido: {param}")
        
        return len(errors) == 0, errors
    
    @staticmethod
    def sanitize_string(value: Any) -> str:
        """Sanitizar string"""
        if value is None:
            return ""
        return str(value).strip()
    
    @staticmethod
    def sanitize_number(value: Any) -> Optional[float]:
        """Sanitizar número"""
        if value is None:
            return None
        try:
            return float(value)
        except (ValueError, TypeError):
            return None

# Instancia global del validador
validator = DataValidator() 