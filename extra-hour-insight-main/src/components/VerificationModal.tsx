
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CheckCircle, Clock, Calendar, User, Link, FileText, Building, Users } from 'lucide-react';

interface FormData {
  analystId: string;
  activityDate: Date | null;
  category: string;
  url: string;
  startTime: string;
  endTime: string;
  description: string;
}

interface UserInfo {
  company: string;
  name: string;
  team: string;
}

interface VerificationModalProps {
  formData: FormData;
  userInfo?: UserInfo;
  onConfirm: () => void;
  onCancel: () => void;
}

const VerificationModal = ({ formData, userInfo, onConfirm, onCancel }: VerificationModalProps) => {
  const calculateDuration = (start: string, end: string) => {
    if (!start || !end) return 0;
    const [startHour, startMin] = start.split(':').map(Number);
    const [endHour, endMin] = end.split(':').map(Number);
    const startTotal = startHour * 60 + startMin;
    let endTotal = endHour * 60 + endMin;
    
    // Manejar casos nocturnos (cuando end < start)
    if (endTotal <= startTotal) {
      endTotal += 24 * 60; // Agregar 24 horas
    }
    
    return (endTotal - startTotal) / 60;
  };

  const duration = calculateDuration(formData.startTime, formData.endTime);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="bg-gray-900/95 border-app-accent/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-white flex items-center justify-center space-x-2">
            <CheckCircle className="h-6 w-6 text-app-accent" />
            <span>Verificar Registro</span>
          </CardTitle>
          <p className="text-gray-400">Revisa la información antes de enviar</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Información del Usuario */}
          {userInfo && (
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <h3 className="text-white font-semibold mb-3 flex items-center space-x-2">
                <User className="h-4 w-4 text-app-accent" />
                <span>Información del Usuario</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-gray-400 text-sm">Empresa</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Building className="h-4 w-4 text-app-accent" />
                    <span className="text-white">{userInfo.company}</span>
                    <Badge variant={userInfo.company === 'Nequi' ? 'default' : 'secondary'} className="text-xs">
                      {userInfo.company === 'Nequi' ? 'Interno' : 'Externo'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-400 text-sm">Nombre</Label>
                  <p className="text-white mt-1">{userInfo.name}</p>
                </div>
                <div>
                  <Label className="text-gray-400 text-sm">Equipo</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Users className="h-4 w-4 text-app-accent" />
                    <span className="text-white text-sm">{userInfo.team}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Información del Registro */}
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <h3 className="text-white font-semibold mb-3 flex items-center space-x-2">
              <Clock className="h-4 w-4 text-app-accent" />
              <span>Detalles del Registro</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-400 text-sm">ID Analista</Label>
                <p className="text-white mt-1">{formData.analystId}</p>
              </div>
              <div>
                <Label className="text-gray-400 text-sm">Fecha de Actividad</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Calendar className="h-4 w-4 text-app-accent" />
                  <span className="text-white">
                    {formData.activityDate ? format(formData.activityDate, "dd/MM/yyyy") : 'No especificada'}
                  </span>
                </div>
              </div>
              <div>
                <Label className="text-gray-400 text-sm">Categoría</Label>
                <Badge variant="outline" className="border-app-accent text-app-accent mt-1">
                  {formData.category}
                </Badge>
              </div>
              <div>
                <Label className="text-gray-400 text-sm">Duración</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Clock className="h-4 w-4 text-app-accent" />
                  <span className="text-white font-semibold">{duration.toFixed(1)} horas</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <Label className="text-gray-400 text-sm">Hora de Inicio</Label>
                <p className="text-white mt-1 font-mono">{formData.startTime}</p>
              </div>
              <div>
                <Label className="text-gray-400 text-sm">Hora Final</Label>
                <p className="text-white mt-1 font-mono">{formData.endTime}</p>
              </div>
            </div>

            {formData.url && (
              <div className="mt-4">
                <Label className="text-gray-400 text-sm">URL de TI o PP</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <Link className="h-4 w-4 text-app-accent" />
                  <a 
                    href={formData.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-app-accent hover:text-app-accent-hover underline break-all"
                  >
                    {formData.url}
                  </a>
                </div>
              </div>
            )}

            <div className="mt-4">
              <Label className="text-gray-400 text-sm flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Descripción</span>
              </Label>
              <div className="bg-gray-700/50 rounded-md p-3 mt-1">
                <p className="text-white text-sm whitespace-pre-wrap">{formData.description}</p>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={onCancel}
              className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-700/50"
            >
              Editar
            </Button>
            <Button
              onClick={onConfirm}
              className="flex-1 bg-app-accent hover:bg-app-accent-hover text-white font-semibold"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Confirmar y Enviar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const Label = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <label className={className}>{children}</label>
);

export default VerificationModal;
