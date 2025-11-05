import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Clock, User, FileText } from 'lucide-react';
import { format } from "date-fns";
import { useSolicitudes } from '../hooks/useSolicitudes';

interface Solicitud {
  SolicitudID: string;
  AnalistaID: string;
  StartDate: string;
  EndDate: string;
  TotalHours: number;
  AuthorizingLeader: string;
  CreatedAt: string;
  UpdatedAt: string;
}

interface NequiUser {
  id?: string;
  name?: string;
  hours?: number;
  team?: string;
  // Support Analyst interface
  AnalistaID?: string;
  Name?: string;
  Hours?: number;
  Team?: string;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: NequiUser | null;
}

const HistoryModal = ({ isOpen, onClose, user }: HistoryModalProps) => {
  // Get the correct user ID (support both interfaces)
  const userId = user?.id || user?.AnalistaID;
  
  // Fetch real solicitudes from API when modal is open and user is selected
  const { data: solicitudesResponse, isLoading, error, refetch } = useSolicitudes(userId || '', { 
    limit: 50, 
    sortBy: 'CreatedAt', 
    sortOrder: 'desc' 
  });
  
  const solicitudes: Solicitud[] = solicitudesResponse?.data || [];

  if (!user) return null;
  if (isLoading) return (
    <div className="flex justify-center items-center py-12">
      <span className="text-app-accent">Cargando solicitudes...</span>
    </div>
  );
  if (error) return (
    <div className="flex flex-col items-center py-12">
      <span className="text-red-400 mb-2">Error al cargar solicitudes.</span>
      <button 
        onClick={refetch}
        className="bg-app-accent hover:bg-app-accent-hover text-white px-4 py-2 rounded"
      >
        Reintentar
      </button>
    </div>
  );

  const formatDateRange = (startDate: string, endDate: string, totalHours: number) => {
    const start = format(new Date(startDate), 'dd/MM/yyyy');
    const end = format(new Date(endDate), 'dd/MM/yyyy');
    
    if (start === end) {
      const dayType = totalHours === 4 ? 'Medio día' : 'Día completo';
      return `${start} (${dayType})`;
    }
    
    return `${start} - ${end}`;
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-app-accent/20 text-white max-w-4xl h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-app-accent flex items-center space-x-2">
            <FileText className="h-6 w-6" />
            <span>Histórico de Solicitudes</span>
          </DialogTitle>
        </DialogHeader>

        {/* Información del Usuario */}
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 mb-4">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-app-accent" />
            <div>
              <p className="text-sm text-gray-400">Analista</p>
              <p className="font-semibold">{user.name || user.Name}</p>
              <p className="text-sm text-gray-400">ID: {user.id || user.AnalistaID} • {user.team || user.Team}</p>
            </div>
          </div>
        </div>

        {/* Tabla de Historial */}
        {solicitudes.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">No hay solicitudes previas registradas</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Fechas</TableHead>
                  <TableHead className="text-gray-300">Horas</TableHead>
                  <TableHead className="text-gray-300">Líder</TableHead>
                  <TableHead className="text-gray-300">Fecha Solicitud</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {solicitudes.map((solicitud) => (
                  <TableRow 
                    key={solicitud.SolicitudID} 
                    className="border-gray-700 hover:bg-gray-800/50 transition-colors"
                  >
                    <TableCell className="text-gray-300">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-app-accent" />
                        <span>{formatDateRange(solicitud.StartDate, solicitud.EndDate, solicitud.TotalHours)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-app-accent font-semibold">
                      {Number(solicitud.TotalHours || 0).toFixed(2)}h
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {solicitud.AuthorizingLeader}
                    </TableCell>
                    <TableCell className="text-gray-400">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4" />
                        <span>{format(new Date(solicitud.CreatedAt), 'dd/MM/yyyy')}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default HistoryModal;
