import boto3
import json
from datetime import datetime
from typing import Dict, List, Any, Optional
from botocore.exceptions import ClientError

class DynamoDBClient:
    """Cliente para interactuar con las tablas de DynamoDB"""
    
    def __init__(self):
        self.dynamodb = boto3.resource('dynamodb')
        self.analistas_table = self.dynamodb.Table('horas-extra-analistas')
        self.registros_table = self.dynamodb.Table('horas-extra-registros')
        self.solicitudes_table = self.dynamodb.Table('horas-extra-solicitudes-aprobadas')
    
    # ============================================================================
    # OPERACIONES PARA ANALISTAS
    # ============================================================================
    
    def get_analistas(self, team: Optional[str] = None, search: Optional[str] = None) -> List[Dict]:
        """Obtener lista de analistas con filtros opcionales"""
        try:
            scan_kwargs = {}
            
            # Construir filtros
            filter_expressions = []
            expression_attrs = {}
            expression_values = {}
            
            if team and team != 'Todos los equipos':
                filter_expressions.append('#team = :team')
                expression_attrs['#team'] = 'Team'
                expression_values[':team'] = team
            
            if search:
                filter_expressions.append('contains(#name, :search) OR contains(#analistaId, :search)')
                expression_attrs['#name'] = 'Name'
                expression_attrs['#analistaId'] = 'AnalistaID'
                expression_values[':search'] = search.lower()
            
            if filter_expressions:
                scan_kwargs['FilterExpression'] = ' AND '.join(filter_expressions)
                scan_kwargs['ExpressionAttributeNames'] = expression_attrs
                scan_kwargs['ExpressionAttributeValues'] = expression_values
            
            response = self.analistas_table.scan(**scan_kwargs)
            return response.get('Items', [])
            
        except ClientError as e:
            print(f"Error getting analistas: {e}")
            raise
    
    def get_analista_by_id(self, analista_id: str) -> Optional[Dict]:
        """Obtener analista por ID"""
        try:
            response = self.analistas_table.get_item(Key={'AnalistaID': analista_id})
            return response.get('Item')
        except ClientError as e:
            print(f"Error getting analista by ID: {e}")
            raise
    
    def create_analista(self, analista_data: Dict) -> Dict:
        """Crear nuevo analista"""
        try:
            # Verificar si ya existe
            existing = self.get_analista_by_id(analista_data['AnalistaID'])
            if existing:
                raise ValueError(f"Analista con ID {analista_data['AnalistaID']} ya existe")
            
            # Agregar timestamps
            analista_data['CreatedAt'] = datetime.utcnow().isoformat()
            analista_data['UpdatedAt'] = datetime.utcnow().isoformat()
            
            self.analistas_table.put_item(Item=analista_data)
            return analista_data
            
        except ClientError as e:
            print(f"Error creating analista: {e}")
            raise
    
    def update_analista(self, analista_id: str, update_data: Dict) -> Dict:
        """Actualizar analista existente"""
        try:
            # Construir expresión de actualización
            update_expression = "SET "
            expression_attrs = {}
            expression_values = {}
            
            for key, value in update_data.items():
                if key != 'AnalistaID':  # No permitir actualizar el ID
                    update_expression += f"#{key} = :{key}, "
                    expression_attrs[f"#{key}"] = key
                    expression_values[f":{key}"] = value
            
            update_expression += "#UpdatedAt = :UpdatedAt"
            expression_attrs["#UpdatedAt"] = "UpdatedAt"
            expression_values[":UpdatedAt"] = datetime.utcnow().isoformat()
            
            response = self.analistas_table.update_item(
                Key={'AnalistaID': analista_id},
                UpdateExpression=update_expression,
                ExpressionAttributeNames=expression_attrs,
                ExpressionAttributeValues=expression_values,
                ReturnValues="ALL_NEW"
            )
            
            return response['Attributes']
            
        except ClientError as e:
            print(f"Error updating analista: {e}")
            raise
    
    def delete_analista(self, analista_id: str) -> bool:
        """Eliminar analista"""
        try:
            self.analistas_table.delete_item(Key={'AnalistaID': analista_id})
            return True
        except ClientError as e:
            print(f"Error deleting analista: {e}")
            raise
    
    # ============================================================================
    # OPERACIONES PARA REGISTROS
    # ============================================================================
    
    def get_registros_by_analyst(self, analista_id: str, date_from: Optional[str] = None, 
                                date_to: Optional[str] = None) -> List[Dict]:
        """Obtener registros de un analista con filtros de fecha"""
        try:
            query_kwargs = {
                'KeyConditionExpression': '#analistaId = :analistaId',
                'ExpressionAttributeNames': {'#analistaId': 'AnalistaID'},
                'ExpressionAttributeValues': {':analistaId': analista_id}
            }
            
            # Agregar filtros de fecha si se proporcionan
            if date_from or date_to:
                filter_expressions = []
                
                if date_from:
                    filter_expressions.append('#date >= :dateFrom')
                    query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                    query_kwargs['ExpressionAttributeValues'][':dateFrom'] = date_from
                
                if date_to:
                    filter_expressions.append('#date <= :dateTo')
                    query_kwargs['ExpressionAttributeNames']['#date'] = 'Date'
                    query_kwargs['ExpressionAttributeValues'][':dateTo'] = date_to
                
                if filter_expressions:
                    query_kwargs['FilterExpression'] = ' AND '.join(filter_expressions)
            
            response = self.registros_table.query(**query_kwargs)
            return response.get('Items', [])
            
        except ClientError as e:
            print(f"Error getting registros: {e}")
            raise
    
    def get_registro_by_id(self, analista_id: str, registro_id: str) -> Optional[Dict]:
        """Obtener registro específico"""
        try:
            print(f"DEBUG: Buscando registro con AnalistaID='{analista_id}' y RegisterID='{registro_id}'")
            
            # Volver a usar GetItem para item específico con ambas claves
            key = {
                'AnalistaID': analista_id,
                'RegisterID': registro_id
            }
            print(f"DEBUG: Key para DynamoDB: {key}")
            
            response = self.registros_table.get_item(Key=key)
            print(f"DEBUG: Respuesta de GetItem: {response}")
            
            item = response.get('Item')
            if item:
                print(f"DEBUG: Item encontrado: {item}")
                return item
            else:
                print(f"DEBUG: No se encontró el item")
                return None
                
        except ClientError as e:
            print(f"Error getting registro by ID: {e}")
            print(f"DEBUG: Error completo: {str(e)}")
            raise
    
    def create_registro(self, registro_data: Dict) -> Dict:
        """Crear nuevo registro y actualizar horas del analista"""
        try:
            print(f"DEBUG: Iniciando create_registro con datos: {registro_data}")
            
            # Verificar que el analista existe
            print(f"DEBUG: Verificando analista {registro_data['AnalistaID']}...")
            analista = self.get_analista_by_id(registro_data['AnalistaID'])
            if not analista:
                print(f"DEBUG: Analista {registro_data['AnalistaID']} no encontrado")
                raise ValueError(f"Analista {registro_data['AnalistaID']} no existe")
            
            print(f"DEBUG: Analista encontrado: {analista.get('Name', 'Sin nombre')}")
            
            # Generar RegisterID único si no se proporciona
            if 'RegisterID' not in registro_data:
                from shared.utils import generate_unique_id
                registro_data['RegisterID'] = generate_unique_id("R")
                print(f"DEBUG: Generado RegisterID único: {registro_data['RegisterID']}")
            
            # Calcular horas del registro
            print(f"DEBUG: Calculando horas entre {registro_data['StartTime']} y {registro_data['EndTime']}...")
            from shared.utils import calculate_hours_between_times
            horas_registro = calculate_hours_between_times(
                registro_data['StartTime'], 
                registro_data['EndTime']
            )
            print(f"DEBUG: Horas calculadas del registro: {horas_registro}")
            
            # Agregar timestamps
            registro_data['CreatedAt'] = datetime.utcnow().isoformat()
            registro_data['UpdatedAt'] = datetime.utcnow().isoformat()
            print(f"DEBUG: Timestamps agregados")
            
            # Crear el registro
            print(f"DEBUG: Creando registro en DynamoDB...")
            self.registros_table.put_item(Item=registro_data)
            print(f"DEBUG: Registro creado exitosamente en DynamoDB")
            
            # Actualizar horas del analista
            print(f"DEBUG: Actualizando horas del analista...")
            from decimal import Decimal
            horas_actuales = Decimal(str(analista.get('Hours', 0)))
            nuevas_horas = horas_actuales + horas_registro
            
            self.update_analista(registro_data['AnalistaID'], {
                'Hours': nuevas_horas
            })
            
            print(f"DEBUG: Analista {registro_data['AnalistaID']} actualizado: {horas_actuales} + {horas_registro} = {nuevas_horas} horas")
            print(f"DEBUG: create_registro completado exitosamente")
            
            return registro_data
            
        except ClientError as e:
            print(f"DEBUG: ClientError en create_registro: {e}")
            print(f"DEBUG: Error code: {e.response['Error']['Code']}")
            print(f"DEBUG: Error message: {e.response['Error']['Message']}")
            raise
        except Exception as e:
            print(f"DEBUG: Excepción general en create_registro: {str(e)}")
            print(f"DEBUG: Tipo de excepción: {type(e).__name__}")
            import traceback
            print(f"DEBUG: Traceback: {traceback.format_exc()}")
            raise
    
    def update_registro(self, analista_id: str, registro_id: str, update_data: Dict) -> Dict:
        """Actualizar registro existente"""
        try:
            # Construir expresión de actualización
            update_expression = "SET "
            expression_attrs = {}
            expression_values = {}
            
            # Lógica especial para archivo de registros
            if 'State' in update_data and update_data['State'] == 'Archived':
                # Si se está archivando, agregar campos específicos
                if 'Reason' not in update_data:
                    raise ValueError("Campo 'Reason' es requerido para archivar un registro")
                
                update_data['ArchivedAt'] = datetime.utcnow().isoformat()
                print(f"Archivando registro {registro_id} con razón: {update_data['Reason']}")
                
                # Restar horas del analista cuando se archiva
                registro_actual = self.get_registro_by_id(analista_id, registro_id)
                if registro_actual:
                    from shared.utils import calculate_hours_between_times
                    horas_registro = calculate_hours_between_times(
                        registro_actual['StartTime'],
                        registro_actual['EndTime']
                    )
                    
                    analista = self.get_analista_by_id(analista_id)
                    if analista:
                        from decimal import Decimal
                        horas_actuales = Decimal(str(analista.get('Hours', 0)))
                        nuevas_horas = max(Decimal('0'), horas_actuales - horas_registro)  # No permitir horas negativas
                        
                        self.update_analista(analista_id, {
                            'Hours': nuevas_horas
                        })
                        
                        print(f"Analista {analista_id} actualizado al archivar: {horas_actuales} - {horas_registro} = {nuevas_horas} horas")
            
            for key, value in update_data.items():
                if key not in ['AnalistaID', 'RegisterID']:  # No permitir actualizar las claves
                    update_expression += f"#{key} = :{key}, "
                    expression_attrs[f"#{key}"] = key
                    expression_values[f":{key}"] = value
            
            update_expression += "#UpdatedAt = :UpdatedAt"
            expression_attrs["#UpdatedAt"] = "UpdatedAt"
            expression_values[":UpdatedAt"] = datetime.utcnow().isoformat()
            
            response = self.registros_table.update_item(
                Key={
                    'AnalistaID': analista_id,
                    'RegisterID': registro_id
                },
                UpdateExpression=update_expression,
                ExpressionAttributeNames=expression_attrs,
                ExpressionAttributeValues=expression_values,
                ReturnValues="ALL_NEW"
            )
            
            return response['Attributes']
            
        except ClientError as e:
            print(f"Error updating registro: {e}")
            raise
    
    def delete_registro(self, analista_id: str, registro_id: str) -> bool:
        """Eliminar registro y restar horas del analista"""
        try:
            # Obtener el registro antes de eliminarlo para calcular horas
            registro = self.get_registro_by_id(analista_id, registro_id)
            if registro:
                # Solo restar horas si el registro no está archivado
                if registro.get('State') != 'Archived':
                    from shared.utils import calculate_hours_between_times
                    horas_registro = calculate_hours_between_times(
                        registro['StartTime'],
                        registro['EndTime']
                    )
                    
                    analista = self.get_analista_by_id(analista_id)
                    if analista:
                        from decimal import Decimal
                        horas_actuales = Decimal(str(analista.get('Hours', 0)))
                        nuevas_horas = max(Decimal('0'), horas_actuales - horas_registro)  # No permitir horas negativas
                        
                        self.update_analista(analista_id, {
                            'Hours': nuevas_horas
                        })
                        
                        print(f"Analista {analista_id} actualizado al eliminar: {horas_actuales} - {horas_registro} = {nuevas_horas} horas")
            
            # Eliminar el registro
            self.registros_table.delete_item(
                Key={
                    'AnalistaID': analista_id,
                    'RegisterID': registro_id
                }
            )
            return True
        except ClientError as e:
            print(f"Error deleting registro: {e}")
            raise
    
    # ============================================================================
    # OPERACIONES PARA SOLICITUDES
    # ============================================================================
    
    def get_solicitudes_by_analyst(self, analista_id: str) -> List[Dict]:
        """Obtener solicitudes de un analista"""
        try:
            response = self.solicitudes_table.query(
                KeyConditionExpression='#analistaId = :analistaId',
                ExpressionAttributeNames={'#analistaId': 'AnalistaID'},
                ExpressionAttributeValues={':analistaId': analista_id}
            )
            return response.get('Items', [])
        except ClientError as e:
            print(f"Error getting solicitudes: {e}")
            raise
    
    def get_solicitud_by_id(self, analista_id: str, request_id: str) -> Optional[Dict]:
        """Obtener solicitud específica"""
        try:
            response = self.solicitudes_table.get_item(
                Key={
                    'AnalistaID': analista_id,
                    'RequestID': request_id
                }
            )
            return response.get('Item')
        except ClientError as e:
            print(f"Error getting solicitud by ID: {e}")
            raise
    
    def create_solicitud(self, solicitud_data: Dict) -> Dict:
        """Crear nueva solicitud y restar horas del analista"""
        try:
            # Verificar que el analista existe y tiene horas suficientes
            analista = self.get_analista_by_id(solicitud_data['AnalistaID'])
            if not analista:
                raise ValueError(f"Analista {solicitud_data['AnalistaID']} no existe")
            
            from decimal import Decimal
            horas_actuales = Decimal(str(analista.get('Hours', 0)))
            horas_solicitadas = Decimal(str(solicitud_data['TotalHours']))
            
            if horas_actuales < horas_solicitadas:
                raise ValueError(f"Analista no tiene horas suficientes. Disponible: {horas_actuales}, Requerido: {horas_solicitadas}")
            
            # Generar RequestID único si no se proporciona
            if 'RequestID' not in solicitud_data:
                from shared.utils import generate_unique_id
                solicitud_data['RequestID'] = generate_unique_id("REQ")
                print(f"Generado RequestID único: {solicitud_data['RequestID']}")
            
            # Agregar timestamps
            solicitud_data['RequestDate'] = datetime.utcnow().strftime('%Y-%m-%d')
            solicitud_data['CreatedAt'] = datetime.utcnow().isoformat()
            solicitud_data['UpdatedAt'] = datetime.utcnow().isoformat()
            
            # Crear la solicitud
            self.solicitudes_table.put_item(Item=solicitud_data)
            
            # Restar horas del analista
            nuevas_horas = max(Decimal('0'), horas_actuales - horas_solicitadas)  # No permitir horas negativas
            
            self.update_analista(solicitud_data['AnalistaID'], {
                'Hours': nuevas_horas
            })
            
            print(f"Analista {solicitud_data['AnalistaID']} actualizado: {horas_actuales} - {horas_solicitadas} = {nuevas_horas} horas")
            
            return solicitud_data
            
        except ClientError as e:
            print(f"Error creating solicitud: {e}")
            raise
    
    def update_solicitud(self, analista_id: str, request_id: str, update_data: Dict) -> Dict:
        """Actualizar solicitud existente y ajustar horas del analista"""
        try:
            # Obtener solicitud actual para calcular diferencia de horas
            solicitud_actual = self.get_solicitud_by_id(analista_id, request_id)
            if not solicitud_actual:
                raise ValueError(f"Solicitud {request_id} no encontrada")
            
                            # Si se están actualizando las horas, calcular diferencia
                if 'TotalHours' in update_data:
                    from decimal import Decimal
                    horas_actuales_solicitud = Decimal(str(solicitud_actual.get('TotalHours', 0)))
                    horas_nuevas_solicitud = Decimal(str(update_data['TotalHours']))
                    diferencia_horas = horas_nuevas_solicitud - horas_actuales_solicitud
                    
                    # Verificar que el analista tenga horas suficientes si se aumentan
                    if diferencia_horas > 0:
                        analista = self.get_analista_by_id(analista_id)
                        if analista:
                            horas_actuales_analista = Decimal(str(analista.get('Hours', 0)))
                            if horas_actuales_analista < diferencia_horas:
                                raise ValueError(f"Analista no tiene horas suficientes para aumentar solicitud. Disponible: {horas_actuales_analista}, Requerido: {diferencia_horas}")
                    
                    # Ajustar horas del analista
                    if diferencia_horas != 0:
                        analista = self.get_analista_by_id(analista_id)
                        if analista:
                            horas_actuales_analista = Decimal(str(analista.get('Hours', 0)))
                            nuevas_horas_analista = max(Decimal('0'), horas_actuales_analista - diferencia_horas)
                            
                            self.update_analista(analista_id, {
                                'Hours': nuevas_horas_analista
                            })
                            
                            print(f"Analista {analista_id} actualizado al modificar solicitud: {horas_actuales_analista} - {diferencia_horas} = {nuevas_horas_analista} horas")
            
            # Construir expresión de actualización
            update_expression = "SET "
            expression_attrs = {}
            expression_values = {}
            
            for key, value in update_data.items():
                if key not in ['AnalistaID', 'RequestID']:  # No permitir actualizar las claves
                    update_expression += f"#{key} = :{key}, "
                    expression_attrs[f"#{key}"] = key
                    expression_values[f":{key}"] = value
            
            update_expression += "#UpdatedAt = :UpdatedAt"
            expression_attrs["#UpdatedAt"] = "UpdatedAt"
            expression_values[":UpdatedAt"] = datetime.utcnow().isoformat()
            
            response = self.solicitudes_table.update_item(
                Key={
                    'AnalistaID': analista_id,
                    'RequestID': request_id
                },
                UpdateExpression=update_expression,
                ExpressionAttributeNames=expression_attrs,
                ExpressionAttributeValues=expression_values,
                ReturnValues="ALL_NEW"
            )
            
            return response['Attributes']
            
        except ClientError as e:
            print(f"Error updating solicitud: {e}")
            raise
    
    def delete_solicitud(self, analista_id: str, request_id: str) -> bool:
        """Eliminar solicitud y devolver horas al analista"""
        try:
            # Obtener la solicitud antes de eliminarla para calcular horas
            solicitud = self.get_solicitud_by_id(analista_id, request_id)
            if solicitud:
                horas_solicitadas = float(solicitud.get('TotalHours', 0))
                
                analista = self.get_analista_by_id(analista_id)
                if analista:
                    from decimal import Decimal
                    horas_actuales = Decimal(str(analista.get('Hours', 0)))
                    horas_solicitadas = Decimal(str(solicitud.get('TotalHours', 0)))
                    nuevas_horas = horas_actuales + horas_solicitadas
                    
                    self.update_analista(analista_id, {
                        'Hours': nuevas_horas
                    })
                    
                    print(f"Analista {analista_id} actualizado al eliminar solicitud: {horas_actuales} + {horas_solicitadas} = {nuevas_horas} horas")
            
            # Eliminar la solicitud
            self.solicitudes_table.delete_item(
                Key={
                    'AnalistaID': analista_id,
                    'RequestID': request_id
                }
            )
            return True
        except ClientError as e:
            print(f"Error deleting solicitud: {e}")
            raise
    
    # ============================================================================
    # OPERACIONES DE ANALYTICS
    # ============================================================================
    
    def get_horas_periodo(self, analista_id: str, start_date: str, end_date: str) -> Dict:
        """Obtener horas trabajadas en un período específico"""
        try:
            registros = self.get_registros_by_analyst(analista_id, start_date, end_date)
            
            total_horas = 0
            registros_count = len(registros)
            
            for registro in registros:
                # Calcular horas trabajadas (implementar lógica según necesidad)
                start_time = registro.get('StartTime', '00:00')
                end_time = registro.get('EndTime', '00:00')
                # Aquí puedes implementar la lógica de cálculo de horas
                total_horas += 8  # Placeholder
            
            return {
                'analista_id': analista_id,
                'periodo': {'start_date': start_date, 'end_date': end_date},
                'total_horas': total_horas,
                'registros_count': registros_count,
                'registros': registros
            }
            
        except Exception as e:
            print(f"Error getting horas periodo: {e}")
            raise
    
    def get_equipo_stats(self, team: str) -> Dict:
        """Obtener estadísticas de un equipo"""
        try:
            analistas = self.get_analistas(team=team)
            
            total_analistas = len(analistas)
            total_horas = sum(analista.get('Hours', 0) for analista in analistas)
            promedio_horas = total_horas / total_analistas if total_analistas > 0 else 0
            
            return {
                'team': team,
                'total_analistas': total_analistas,
                'total_horas': total_horas,
                'promedio_horas': promedio_horas,
                'analistas': analistas
            }
            
        except Exception as e:
            print(f"Error getting equipo stats: {e}")
            raise
    
    def get_all_registros(self) -> List[Dict]:
        """Obtener todos los registros de la tabla"""
        try:
            response = self.registros_table.scan()
            return response.get('Items', [])
        except ClientError as e:
            print(f"Error getting all registros: {e}")
            raise
    
    def get_all_solicitudes(self) -> List[Dict]:
        """Obtener todas las solicitudes de la tabla"""
        try:
            response = self.solicitudes_table.scan()
            return response.get('Items', [])
        except ClientError as e:
            print(f"Error getting all solicitudes: {e}")
            raise

# Instancia global del cliente
db_client = DynamoDBClient() 