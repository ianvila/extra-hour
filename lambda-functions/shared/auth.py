import jwt
import json
from typing import Dict, Optional
from datetime import datetime, timedelta

class AuthManager:
    """Gestor de autenticación JWT"""
    
    def __init__(self, secret_key: str = None):
        # En producción, esto debería venir de variables de entorno
        self.secret_key = secret_key or "your-secret-key-change-in-production"
        self.algorithm = "HS256"
    
    def create_token(self, user_data: Dict, expires_in_hours: int = 24) -> str:
        """Crear token JWT"""
        try:
            payload = {
                'user_id': user_data.get('user_id'),
                'username': user_data.get('username'),
                'role': user_data.get('role', 'user'),
                'exp': datetime.utcnow() + timedelta(hours=expires_in_hours),
                'iat': datetime.utcnow()
            }
            
            token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
            return token
            
        except Exception as e:
            print(f"Error creating token: {e}")
            raise
    
    def verify_token(self, token: str) -> Optional[Dict]:
        """Verificar token JWT"""
        try:
            if not token:
                return None
            
            # Remover 'Bearer ' si está presente
            if token.startswith('Bearer '):
                token = token[7:]
            
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
            
        except jwt.ExpiredSignatureError:
            print("Token expired")
            return None
        except jwt.InvalidTokenError as e:
            print(f"Invalid token: {e}")
            return None
        except Exception as e:
            print(f"Error verifying token: {e}")
            return None
    
    def extract_token_from_event(self, event: Dict) -> Optional[str]:
        """Extraer token del evento de API Gateway"""
        try:
            headers = event.get('headers', {}) or {}
            
            # Buscar en diferentes formatos de headers
            auth_header = (
                headers.get('Authorization') or 
                headers.get('authorization') or
                headers.get('X-Authorization') or
                headers.get('x-authorization')
            )
            
            return auth_header
            
        except Exception as e:
            print(f"Error extracting token: {e}")
            return None
    
    def authenticate_request(self, event: Dict) -> Optional[Dict]:
        """Autenticar request completo"""
        try:
            token = self.extract_token_from_event(event)
            if not token:
                return None
            
            payload = self.verify_token(token)
            return payload
            
        except Exception as e:
            print(f"Error authenticating request: {e}")
            return None
    
    def require_auth(self, event: Dict) -> Dict:
        """Middleware para requerir autenticación"""
        user = self.authenticate_request(event)
        
        if not user:
            return {
                'statusCode': 401,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
                    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
                },
                'body': json.dumps({
                    'success': False,
                    'error': 'UNAUTHORIZED',
                    'message': 'Token de autenticación requerido o inválido'
                })
            }
        
        return {'user': user}

# Instancia global del gestor de autenticación
auth_manager = AuthManager()

def create_auth_response(status_code: int, message: str, error_code: str = None) -> Dict:
    """Crear respuesta de autenticación estándar"""
    response_body = {
        'success': status_code < 400,
        'message': message
    }
    
    if error_code:
        response_body['error'] = error_code
    
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
        },
        'body': json.dumps(response_body)
    } 