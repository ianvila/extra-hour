import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, User, Link, FileText } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import UserInfoForm from './UserInfoForm';
import VerificationModal from './VerificationModal';
import { useAnalista, useCreateAnalista } from '../hooks/useAnalistas';
import { useCreateRegistro } from '../hooks/useRegistros';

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

const OvertimeForm = () => {
  const [formData, setFormData] = useState<FormData>({
    analystId: '',
    activityDate: null,
    category: '',
    url: '',
    startTime: '',
    endTime: '',
    description: ''
  });
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showUserInfoForm, setShowUserInfoForm] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const { toast } = useToast();

  // Use real API to check if analyst exists
  const { data: analystResponse, isLoading: isLoadingAnalyst } = useAnalista(formData.analystId);
  const createAnalista = useCreateAnalista();
  const createRegistro = useCreateRegistro();

  const handleAnalystIdChange = (value: string) => {
    setFormData({ ...formData, analystId: value });
    if (userInfo) setUserInfo(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.analystId || !formData.activityDate || !formData.category || !formData.startTime || !formData.endTime || !formData.description) {
      toast({ title: 'Error', description: 'Por favor completa todos los campos obligatorios', variant: 'destructive' });
      return;
    }
    // If analyst does not exist and no userInfo, show user info form
    if (!analystResponse?.data && !userInfo) {
      setShowUserInfoForm(true);
      return;
    }
    setShowVerification(true);
  };

  const handleUserInfoSubmit = (newUserInfo: UserInfo) => {
    setUserInfo(newUserInfo);
    setShowUserInfoForm(false);
    setShowVerification(true);
  };

  const handleConfirmSubmit = async () => {
    try {
      // Si el analista no existe y tenemos la info del usuario, crearlo primero
      if (!analystResponse?.data && userInfo) {
        const isNequi = (userInfo.company || '').trim().toLowerCase() === 'nequi';
        await createAnalista.mutateAsync({
          AnalistaID: formData.analystId,
          Name: userInfo.name,
          Team: userInfo.team,
          Type: isNequi ? 'interno' : 'externo',
          Enterprise: userInfo.company || 'Nequi',
          Hours: 0,
        });
      }

      await createRegistro.mutateAsync({
        AnalistaID: formData.analystId,
        Date: formData.activityDate ? formData.activityDate.toISOString().split('T')[0] : '',
        StartTime: formData.startTime,
        EndTime: formData.endTime,
        Description: formData.description,
        Link: formData.url || '',  // Asegurar que siempre sea string
        Category: formData.category,
        State: 'Active'  // Estado inicial para nuevos registros
      });
      toast({ title: '¡Éxito!', description: `Hora extra registrada correctamente${userInfo ? ` para ${userInfo.name}` : ''}` });
      setFormData({ analystId: '', activityDate: null, category: '', url: '', startTime: '', endTime: '', description: '' });
      setUserInfo(null);
      setShowVerification(false);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Ocurrió un error inesperado', variant: 'destructive' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="bg-gray-900/50 border-app-accent/20 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-white flex items-center justify-center space-x-2">
            <Clock className="h-6 w-6 text-app-accent" />
            <span>Registro de Hora Extra</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ID Analista */}
            <div className="space-y-2">
              <Label htmlFor="analystId" className="text-white flex items-center space-x-2">
                <User className="h-4 w-4 text-app-accent" />
                <span>ID Analista *</span>
              </Label>
              <Input
                id="analystId"
                type="text"
                placeholder="Ej: iaavila"
                value={formData.analystId}
                onChange={(e) => handleAnalystIdChange(e.target.value)}
                className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-app-accent focus:ring-app-accent"
              />
            </div>

            {/* Fecha de Actividad */}
            <div className="space-y-2">
              <Label className="text-white flex items-center space-x-2">
                <CalendarIcon className="h-4 w-4 text-app-accent" />
                <span>Fecha de Actividad *</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-gray-800/50 border-gray-600 text-white hover:bg-gray-700/50",
                      !formData.activityDate && "text-gray-400"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-app-accent" />
                    {formData.activityDate ? format(formData.activityDate, "dd/MM/yyyy") : "Selecciona una fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-600" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.activityDate || undefined}
                    onSelect={(date) => setFormData({ ...formData, activityDate: date || null })}
                    initialFocus
                    className="bg-gray-800 text-white pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Categoría */}
            <div className="space-y-2">
              <Label className="text-white">Categoría *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="pp-ti" className="text-white hover:bg-app-accent/20">PP - TI</SelectItem>
                  <SelectItem value="standby-asd" className="text-white hover:bg-app-accent/20">Stand by (ASD calls)</SelectItem>
                  <SelectItem value="mesas-especiales" className="text-white hover:bg-app-accent/20">Mesas Especiales</SelectItem>
                  <SelectItem value="opsgenie-jsm" className="text-white hover:bg-app-accent/20">Opsgenie - JSM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* URL de TI o PP */}
            <div className="space-y-2">
              <Label htmlFor="url" className="text-white flex items-center space-x-2">
                <Link className="h-4 w-4 text-app-accent" />
                <span>URL de TI o PP</span>
              </Label>
              <Input
                id="url"
                type="url"
                placeholder="https://..."
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-app-accent focus:ring-app-accent"
              />
            </div>

            {/* Horas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-white">Hora de Inicio *</Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="bg-gray-800/50 border-gray-600 text-white focus:border-app-accent focus:ring-app-accent"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-white">Hora Final *</Label>
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="bg-gray-800/50 border-gray-600 text-white focus:border-app-accent focus:ring-app-accent"
                />
              </div>
            </div>

            {/* Descripción */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-white flex items-center space-x-2">
                <FileText className="h-4 w-4 text-app-accent" />
                <span>Descripción *</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Describe las actividades realizadas durante la hora extra..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-app-accent focus:ring-app-accent min-h-[100px]"
              />
            </div>

            {/* Botón de envío */}
            <Button 
              type="submit" 
              className="w-full bg-app-accent hover:bg-app-accent-hover text-white font-semibold py-3 transition-colors"
            >
              <Clock className="mr-2 h-4 w-4" />
              Registrar Hora Extra
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Modales */}
      {showUserInfoForm && (
        <UserInfoForm
          analystId={formData.analystId}
          onSubmit={handleUserInfoSubmit}
          onCancel={() => setShowUserInfoForm(false)}
        />
      )}

      {showVerification && (
        <VerificationModal
          formData={formData}
          userInfo={userInfo}
          onConfirm={handleConfirmSubmit}
          onCancel={() => setShowVerification(false)}
        />
      )}
    </div>
  );
};

export default OvertimeForm;
