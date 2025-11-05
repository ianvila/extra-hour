
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Clock, Calendar, LinkIcon, FileText, Building, Archive, Loader2 } from 'lucide-react';
import ArchiveConfirmationModal from './ArchiveConfirmationModal';
import { useRegistros, useUpdateRegistro } from '../hooks/useRegistros';
import { calculateDateRange, getPeriodLabel } from '../utils/dateFilters';
import { toast } from 'sonner';

interface UserDetailsModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
  dateRange?: string;
  customDateRange?: { from: Date; to: Date };
}

const UserDetailsModal = ({ user, isOpen, onClose, dateRange = 'current', customDateRange }: UserDetailsModalProps) => {
  const [archivedActivities, setArchivedActivities] = useState<(string | number)[]>([]);
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [archiveReasons, setArchiveReasons] = useState<{[key: string | number]: string}>({});
  const updateRegistro = useUpdateRegistro();
  
  // Calcular rango de fechas para el filtro
  const dateRangeFilter = calculateDateRange(dateRange, customDateRange);
  
  // Obtener registros reales del analista usando la API con filtros de fecha
  const { data: registrosResponse, isLoading: isLoadingRegistros, error: registrosError } = useRegistros(user?.id || '', {
    dateFrom: dateRangeFilter.dateFrom,
    dateTo: dateRangeFilter.dateTo
  });

  if (!user) return null;

  // Procesar datos reales de la API - el servicio ya normaliza la respuesta
  const historicalData = registrosResponse?.data || [];
  
  // Debug: Imprimir datos para verificar estructura
  console.log('🔍 Debug - registrosResponse completo:', registrosResponse);
  console.log('🔍 Debug - historicalData procesado:', historicalData);

  // Función para obtener el label del período
  const getPeriodLabelText = () => {
    return getPeriodLabel(dateRange, customDateRange);
  };

  // Función para calcular horas totales del período (solo registros activos)
  const calculateTotalHours = () => {
    if (!historicalData || historicalData.length === 0) return 0;
    
    return historicalData
      .filter(registro => registro.State === 'Active') // Solo registros activos
      .reduce((total, registro) => {
        // Calcular horas entre StartTime y EndTime
        const startTime = registro.StartTime || '00:00';
        const endTime = registro.EndTime || '00:00';
        
        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);
        
        const startTotal = startHour * 60 + startMin;
        let endTotal = endHour * 60 + endMin;
        
        // Manejar casos nocturnos (cuando end < start)
        if (endTotal <= startTotal) {
          endTotal += 24 * 60; // Agregar 24 horas
        }
        
        const hours = (endTotal - startTotal) / 60;
        return total + hours;
      }, 0);
  };

  const handleArchiveActivity = (activity: any) => {
    setSelectedActivity(activity);
    setArchiveModalOpen(true);
  };

  const confirmArchive = async (reason: string) => {
    if (selectedActivity) {
      try {
        // Llamar a la API para archivar el registro
        await updateRegistro.mutateAsync({
          analistaId: user.id,
          registroId: selectedActivity.RegisterID || selectedActivity.id,
          data: {
            State: 'Archived',
            Reason: reason,
            ArchivedAt: new Date().toISOString()
          }
        });
        
        // Actualizar estado local
        const activityId = selectedActivity.RegisterID || selectedActivity.id;
        setArchivedActivities([...archivedActivities, activityId]);
        setArchiveReasons({...archiveReasons, [activityId]: reason});
        setSelectedActivity(null);
        
        toast.success('Registro archivado exitosamente');
      } catch (error: any) {
        console.error('Error archiving registro:', error);
        toast.error(error.message || 'Error al archivar registro');
      }
    }
  };

  const isArchived = (activity: any) => {
    // Verificar si está en el estado local (recién archivado)
    const isLocallyArchived = archivedActivities.includes(activity.RegisterID || activity.id);
    
    // Verificar si está archivado en la base de datos
    const isDbArchived = activity.State === 'Archived';
    
    return isLocallyArchived || isDbArchived;
  };

  // Función para calcular horas entre dos tiempos
  const calculateHoursBetweenTimes = (startTime: string, endTime: string) => {
    if (!startTime || !endTime) return 0;
    
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startTotal = startHour * 60 + startMin;
    let endTotal = endHour * 60 + endMin;
    
    // Manejar casos nocturnos (cuando end < start)
    if (endTotal <= startTotal) {
      endTotal += 24 * 60; // Agregar 24 horas
    }
    
    const hours = (endTotal - startTotal) / 60;
    return Number(hours.toFixed(2));
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="bg-gray-900 border-app-accent/20 text-white max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-3 text-xl">
              <div className="bg-app-accent/20 p-2 rounded-lg">
                <User className="h-5 w-5 text-app-accent" />
              </div>
              <div>
                <span>Detalles de {user.name}</span>
                <p className="text-sm text-gray-400 font-normal">ID: {user.id}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Información del usuario */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Información General</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-400">Nombre</p>
                    <p className="text-white font-semibold">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">ID Analista</p>
                    <p className="text-white font-semibold">{user.id}</p>
                  </div>
                  {user.type === 'external' && (
                    <div>
                      <p className="text-sm text-gray-400">Empresa</p>
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4 text-app-accent" />
                        <span className="text-white font-semibold">{user.empresa}</span>
                      </div>
                    </div>
                  )}
                </div>
                
                {user.type === 'external' && (
                  <div className="bg-app-accent/20 p-4 rounded-lg text-center">
                    <p className="text-app-accent text-sm">Horas de {getPeriodLabelText()}</p>
                    <p className="text-app-accent font-bold text-2xl">{Number(calculateTotalHours()).toFixed(2)}</p>
                  </div>
                )}
                
                {user.type === 'internal' && (
                  <div className="bg-app-accent/20 p-4 rounded-lg text-center">
                    <p className="text-app-accent text-sm">Horas de {getPeriodLabelText()}</p>
                    <p className="text-app-accent font-bold text-2xl">{Number(calculateTotalHours()).toFixed(2)}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Histórico de actividades */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-lg flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-app-accent" />
                  <span>Histórico de Actividades</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingRegistros ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-app-accent mr-2" />
                    <span className="text-gray-400">Cargando registros...</span>
                  </div>
                ) : registrosError ? (
                  <div className="text-center py-8">
                    <p className="text-red-400 mb-2">Error al cargar registros</p>
                    <p className="text-gray-400 text-sm">{registrosError.message}</p>
                  </div>
                ) : historicalData.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">No hay registros disponibles</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {historicalData.map((activity) => {
                    const archived = isArchived(activity);
                    return (
                      <div 
                        key={activity.RegisterID || activity.id} 
                        className={`p-4 rounded-lg border ${
                          archived 
                            ? 'bg-gray-600/30 border-gray-500 opacity-60' 
                            : 'bg-gray-700/50 border-gray-600'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${
                              archived ? 'bg-gray-500/20' : 'bg-app-accent/20'
                            }`}>
                              <Calendar className={`h-4 w-4 ${
                                archived ? 'text-gray-400' : 'text-app-accent'
                              }`} />
                            </div>
                            <div>
                              <p className={`font-semibold ${archived ? 'text-gray-400' : 'text-white'}`}>
                                {activity.Date || activity.fecha}
                                {archived && (
                                  <span className="ml-2 text-xs bg-gray-500/30 px-2 py-1 rounded">
                                    ARCHIVADO
                                  </span>
                                )}
                              </p>
                              <p className={`text-sm ${archived ? 'text-gray-500' : 'text-gray-400'}`}>
                                {activity.StartTime || activity.horaInicio} - {activity.EndTime || activity.horaFin} ({calculateHoursBetweenTimes(activity.StartTime || activity.horaInicio, activity.EndTime || activity.horaFin)}h)
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={(activity.Category || activity.categoria) === 'Stand by' ? 'secondary' : 'outline'}
                              className={`${
                                archived 
                                  ? 'bg-gray-500/20 text-gray-500 border-gray-500' 
                                  : (activity.Category || activity.categoria) === 'Stand by' 
                                    ? "bg-orange-500/20 text-orange-400 border-orange-500" 
                                    : "bg-green-500/20 text-green-400 border-green-500"
                              }`}
                            >
                              {activity.Category || activity.categoria}
                            </Badge>
                            {/* Homologación: se elimina distinción diurna/nocturna para externos */}
                            {!archived && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleArchiveActivity(activity)}
                                className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-500"
                              >
                                <Archive className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-start space-x-2">
                            <FileText className={`h-4 w-4 mt-0.5 ${archived ? 'text-gray-500' : 'text-gray-400'}`} />
                            <p className={`text-sm ${archived ? 'text-gray-500' : 'text-gray-300'}`}>
                              {activity.Description || activity.descripcion}
                            </p>
                          </div>
                          {(activity.Link || activity.url) && (
                            <div className="flex items-center space-x-2">
                              <LinkIcon className={`h-4 w-4 ${archived ? 'text-gray-500' : 'text-app-accent'}`} />
                              <a 
                                href={activity.Link || activity.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className={`text-sm underline ${
                                  archived 
                                    ? 'text-gray-500 pointer-events-none' 
                                    : 'text-app-accent hover:text-app-accent-hover'
                                }`}
                              >
                                {activity.Link || activity.url}
                              </a>
                            </div>
                          )}
                          {archived && (
                            <div className="bg-gray-600/30 p-2 rounded text-xs text-gray-500 border-l-2 border-gray-500">
                              <strong>Razón del archivo:</strong> {archiveReasons[activity.RegisterID || activity.id] || activity.Reason || 'No especificada'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>

      <ArchiveConfirmationModal
        isOpen={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        onConfirm={confirmArchive}
        activityData={selectedActivity ? {
          fecha: selectedActivity.Date || selectedActivity.fecha,
          categoria: selectedActivity.Category || selectedActivity.categoria,
          descripcion: selectedActivity.Description || selectedActivity.descripcion
        } : null}
      />
    </>
  );
};

export default UserDetailsModal;
