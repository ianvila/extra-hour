import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Filter, RefreshCw } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface FilterOptions {
  dateRange: 'current' | 'previous' | 'total' | 'custom';
  team: string;
  customDateRange?: {
    from: Date;
    to: Date;
  };
}

interface ReportFiltersProps {
  onFiltersChange: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
}

const ReportFilters = ({ onFiltersChange, currentFilters }: ReportFiltersProps) => {
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState<FilterOptions>(currentFilters);

  const teams = [
    'Todos los equipos',
    'CloudNative - Plataformas',
    'CloudNative - Gobierno', 
    'CloudNative - Operaciones',
    'CloudNative - AmbientesPre'
  ];

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  // Obtener los nombres de los meses dinámicamente
  const getCurrentMonthLabel = () => {
    const currentDate = new Date();
    const monthName = monthNames[currentDate.getMonth()];
    const year = currentDate.getFullYear();
    return `Mes Actual (${monthName} ${year})`;
  };

  const getPreviousMonthLabel = () => {
    const currentDate = new Date();
    const previousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const monthName = monthNames[previousMonth.getMonth()];
    const year = previousMonth.getFullYear();
    return `Mes Anterior (${monthName} ${year})`;
  };

  // Sincronizar filtros locales cuando cambien los filtros externos
  React.useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters]);

  const handleLocalFilterChange = (key: keyof FilterOptions, value: any) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const applyFilters = () => {
    onFiltersChange(localFilters);
  };

  const resetFilters = () => {
    const defaultFilters: FilterOptions = {
      dateRange: 'current',
      team: 'Todos los equipos'
    };
    setLocalFilters(defaultFilters);
    onFiltersChange(defaultFilters);
  };

  const dateRangeOptions = [
    { value: 'current', label: getCurrentMonthLabel() },
    { value: 'previous', label: getPreviousMonthLabel() },
    { value: 'total', label: 'Historial Completo' },
    { value: 'custom', label: 'Rango Personalizado' }
  ];

  const handleDateRangeChange = (value: string) => {
    const newFilters = {
      ...localFilters,
      dateRange: value as FilterOptions['dateRange']
    };

    // Si no es rango personalizado, limpiar customDateRange
    if (value !== 'custom') {
      delete newFilters.customDateRange;
    }

    setLocalFilters(newFilters);
  };

  const handleTeamChange = (value: string) => {
    setLocalFilters(prev => ({
      ...prev,
      team: value
    }));
  };

  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      const newCustomRange = {
        from: date,
        to: localFilters.customDateRange?.to || date
      };
      
      setLocalFilters(prev => ({
        ...prev,
        dateRange: 'custom',
        customDateRange: newCustomRange
      }));
      setStartDateOpen(false);
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      const newCustomRange = {
        from: localFilters.customDateRange?.from || date,
        to: date
      };
      
      setLocalFilters(prev => ({
        ...prev,
        dateRange: 'custom',
        customDateRange: newCustomRange
      }));
      setEndDateOpen(false);
    }
  };

  // Esta función ya está definida arriba, la elimino de aquí

  const getActiveFiltersCount = () => {
    let count = 0;
    if (localFilters.dateRange !== 'current') count++;
    if (localFilters.team && localFilters.team !== 'Todos los equipos') count++;
    return count;
  };

  const getDateRangeLabel = () => {
    if (localFilters.dateRange === 'custom' && localFilters.customDateRange) {
      return `${format(localFilters.customDateRange.from, 'dd/MM/yyyy')} - ${format(localFilters.customDateRange.to, 'dd/MM/yyyy')}`;
    }
    return dateRangeOptions.find(option => option.value === localFilters.dateRange)?.label || 'Seleccionar período';
  };

  return (
    <Card className="bg-gray-900/50 border-app-accent/20 mb-6">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-app-accent" />
            <span>Filtros de Reporte</span>
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary" className="bg-app-accent/20 text-app-accent">
                {getActiveFiltersCount()} activo{getActiveFiltersCount() > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Filtro de Rango de Fechas */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Período de Tiempo</span>
            </label>
            <Select value={localFilters.dateRange} onValueChange={handleDateRangeChange}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700">
                <SelectValue placeholder="Seleccionar período" />
              </SelectTrigger>
              <SelectContent className="z-50 bg-gray-800 border-gray-700 text-white">
                {dateRangeOptions.map((option) => (
                  <SelectItem 
                    key={option.value} 
                    value={option.value}
                    className="text-white hover:bg-gray-700 focus:bg-gray-700 cursor-pointer"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Selectores de fechas personalizadas */}
            {localFilters.dateRange === 'custom' && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {/* Fecha de Inicio */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Fecha de Inicio</label>
                    <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal bg-gray-800 border-gray-700 text-white hover:bg-gray-700",
                            !localFilters.customDateRange?.from && "text-gray-400"
                          )}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {localFilters.customDateRange?.from 
                            ? format(localFilters.customDateRange.from, 'dd/MM/yyyy')
                            : "Seleccionar"
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 z-50 bg-gray-800 border-gray-700" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={localFilters.customDateRange?.from}
                          onSelect={handleStartDateSelect}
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
                    <label className="text-xs font-medium text-gray-400">Fecha Final</label>
                    <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal bg-gray-800 border-gray-700 text-white hover:bg-gray-700",
                            !localFilters.customDateRange?.to && "text-gray-400"
                          )}
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {localFilters.customDateRange?.to 
                            ? format(localFilters.customDateRange.to, 'dd/MM/yyyy')
                            : "Seleccionar"
                          }
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 z-50 bg-gray-800 border-gray-700" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={localFilters.customDateRange?.to}
                          onSelect={handleEndDateSelect}
                          initialFocus
                          disabled={(date) => {
                            // Deshabilitar fechas anteriores a la fecha de inicio
                            if (localFilters.customDateRange?.from) {
                              return date < localFilters.customDateRange.from;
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
                </div>
              </div>
            )}
          </div>

          {/* Filtro de Equipos */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Equipo CloudNative
            </label>
            <Select value={localFilters.team} onValueChange={handleTeamChange}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-white hover:bg-gray-700">
                <SelectValue placeholder="Seleccionar equipo" />
              </SelectTrigger>
              <SelectContent className="z-50 bg-gray-800 border-gray-700 text-white">
                {teams.map((team) => (
                  <SelectItem 
                    key={team} 
                    value={team}
                    className="text-white hover:bg-gray-700 focus:bg-gray-700 cursor-pointer"
                  >
                    {team}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Mostrar rango seleccionado */}
        {localFilters.dateRange === 'custom' && localFilters.customDateRange && localFilters.customDateRange.from && localFilters.customDateRange.to && (
          <div className="mt-4 p-3 bg-app-accent/10 border border-app-accent/20 rounded-lg">
            <div className="flex items-center space-x-2 text-sm">
              <Calendar className="h-4 w-4 text-app-accent" />
              <span className="text-gray-300">Rango seleccionado:</span>
              <span className="text-app-accent font-medium">{getDateRangeLabel()}</span>
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div className="mt-6 flex justify-end space-x-3">
          <Button 
            variant="outline" 
            onClick={resetFilters}
            className="border-gray-600 bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white hover:border-gray-500"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Limpiar
          </Button>
          <Button 
            onClick={applyFilters}
            className="bg-app-accent hover:bg-app-accent/90 text-white"
          >
            <Filter className="h-4 w-4 mr-2" />
            Aplicar Filtros
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportFilters;
