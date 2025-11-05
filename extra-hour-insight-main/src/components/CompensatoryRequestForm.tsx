
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock, User } from 'lucide-react';
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useCreateSolicitud } from '../hooks/useSolicitudes';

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

interface CompensatoryRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  user: NequiUser | null;
}

const CompensatoryRequestForm = ({ isOpen, onClose, user }: CompensatoryRequestFormProps) => {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [authorizingLeader, setAuthorizingLeader] = useState('');
  const [dayType, setDayType] = useState('completo');
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const { toast } = useToast();
  const createSolicitud = useCreateSolicitud();

  const leaders = [
    'Sergio Durier',
    'Hernan Higuita',
    'Esteban Gomez',
    'Camila Graciano',
    'Juan Alberto Jaramillo',
    'Freddy Bermudez',
    'Otro'
  ];

  // Check if both dates are the same
  const isSameDate = startDate && endDate && 
    startDate.toDateString() === endDate.toDateString();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!startDate || !endDate || !authorizingLeader) {
      toast({
        title: "Error en el formulario",
        description: "Por favor complete todos los campos requeridos.",
        variant: "destructive",
      });
      return;
    }

    if (endDate < startDate) {
      toast({
        title: "Error en las fechas",
        description: "La fecha final debe ser posterior a la fecha de inicio.",
        variant: "destructive",
      });
      return;
    }

    if (!user) return;

    try {
      await createSolicitud.mutateAsync({
        AnalistaID: user.id || user.AnalistaID, // Support both interfaces
        authorizingLeader,
        StartDate: startDate.toISOString().split('T')[0],
        EndDate: endDate.toISOString().split('T')[0],
        TotalHours: isSameDate && dayType === 'medio' ? 4 : 8 // Example: 4 for half day, 8 for full day
      });
      toast({ title: 'Solicitud enviada', description: `Solicitud de compensatorio para ${user.name || user.Name} enviada correctamente.` });
      setStartDate(undefined);
      setEndDate(undefined);
      setAuthorizingLeader('');
      setDayType('completo');
      onClose();
    } catch (error: any) {
      toast({ title: 'Error al enviar solicitud', description: error.message || 'Ocurrió un error inesperado.', variant: 'destructive' });
    }
  };

  const handleClose = () => {
    setStartDate(undefined);
    setEndDate(undefined);
    setAuthorizingLeader('');
    setDayType('completo');
    onClose();
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-app-accent/20 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-app-accent flex items-center space-x-2">
            <Clock className="h-6 w-6" />
            <span>Solicitud de Compensatorio</span>
          </DialogTitle>
        </DialogHeader>

        {/* Información del Usuario */}
        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 mb-4">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-app-accent" />
            <div>
              <p className="text-sm text-gray-400">Analista</p>
              <p className="font-semibold">{user.name || user.Name}</p>
              <p className="text-sm text-gray-400">ID: {user.id || user.AnalistaID} • {user.hours || user.Hours} horas acumuladas</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Fecha de Inicio */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Fecha de Inicio *
            </label>
            <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-gray-800 border-gray-700 text-white hover:bg-gray-700",
                    !startDate && "text-gray-400"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'dd/MM/yyyy') : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 z-50 bg-gray-800 border-gray-700" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    setStartDate(date);
                    setStartDateOpen(false);
                  }}
                  initialFocus
                  className={cn("p-3 pointer-events-auto bg-gray-800 text-white")}
                  classNames={{
                    day_selected: "bg-app-accent text-white hover:bg-app-accent hover:text-white",
                    day_today: "bg-gray-700 text-white",
                    head_cell: "text-gray-400",
                    caption: "text-white",
                    nav_button: "text-gray-400 hover:text-white",
                    table: "text-white"
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Fecha Final */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Fecha Final *
            </label>
            <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal bg-gray-800 border-gray-700 text-white hover:bg-gray-700",
                    !endDate && "text-gray-400"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, 'dd/MM/yyyy') : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 z-50 bg-gray-800 border-gray-700" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    setEndDate(date);
                    setEndDateOpen(false);
                  }}
                  initialFocus
                  disabled={(date) => {
                    // Deshabilitar fechas anteriores a la fecha de inicio
                    if (startDate) {
                      return date < startDate;
                    }
                    return false;
                  }}
                  className={cn("p-3 pointer-events-auto bg-gray-800 text-white")}
                  classNames={{
                    day_selected: "bg-app-accent text-white hover:bg-app-accent hover:text-white",
                    day_today: "bg-gray-700 text-white",
                    head_cell: "text-gray-400",
                    caption: "text-white",
                    nav_button: "text-gray-400 hover:text-white",
                    table: "text-white"
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Tipo de Día - Solo aparece cuando las fechas son iguales */}
          {isSameDate && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">
                Tipo de día *
              </label>
              <RadioGroup value={dayType} onValueChange={setDayType} className="flex space-x-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value="completo" 
                    id="completo"
                    className="border-app-accent text-app-accent"
                  />
                  <label htmlFor="completo" className="text-sm text-gray-300 cursor-pointer">
                    Día completo
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value="medio" 
                    id="medio"
                    className="border-app-accent text-app-accent"
                  />
                  <label htmlFor="medio" className="text-sm text-gray-300 cursor-pointer">
                    Medio día
                  </label>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Líder que Autorizó */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Líder que Autorizó *
            </label>
            <Select value={authorizingLeader} onValueChange={setAuthorizingLeader}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700">
                <SelectValue placeholder="Seleccionar líder" />
              </SelectTrigger>
              <SelectContent className="z-50 bg-gray-800 border-gray-700 text-white">
                {leaders.map((leader) => (
                  <SelectItem 
                    key={leader} 
                    value={leader}
                    className="text-white hover:bg-gray-700 focus:bg-gray-700 cursor-pointer"
                  >
                    {leader}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Botones */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-app-accent hover:bg-app-accent-hover text-white"
            >
              Enviar Solicitud
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CompensatoryRequestForm;
