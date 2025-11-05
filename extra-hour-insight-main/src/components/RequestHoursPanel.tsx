
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Clock, Filter, FileText } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CompensatoryRequestForm from './CompensatoryRequestForm';
import HistoryModal from './HistoryModal';
import { useAnalistas } from '../hooks/useAnalistas';

interface Analyst {
  AnalistaID: string;
  Name: string;
  Hours: number;
  Team: string;
  Enterprise: string;
  Type: string;
}

const RequestHoursPanel = () => {
  const [selectedUser, setSelectedUser] = useState<Analyst | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyUser, setHistoryUser] = useState<Analyst | null>(null);
  const [teamFilter, setTeamFilter] = useState('Todos los equipos');
  const [analystIdFilter, setAnalystIdFilter] = useState('');

  // Fetch all users from API (no filters applied)
  const {
    data: analystsResponse,
    isLoading,
    error,
    refetch
  } = useAnalistas({
    sortBy: 'Name',
    sortOrder: 'asc',
  });

  // Apply all filters in frontend
  const allAnalysts: Analyst[] = analystsResponse?.data || [];
  const analysts: Analyst[] = allAnalysts
    .filter(analyst => analyst.Type === 'interno') // Only internal users
    .filter(analyst => {
      // Team filter
      if (teamFilter !== 'Todos los equipos') {
        return analyst.Team === teamFilter;
      }
      return true;
    })
    .filter(analyst => {
      // ID search filter
      if (analystIdFilter) {
        return analyst.AnalistaID.toLowerCase().includes(analystIdFilter.toLowerCase()) ||
               analyst.Name.toLowerCase().includes(analystIdFilter.toLowerCase());
      }
      return true;
    });

  const teams = [
    'Todos los equipos',
    ...Array.from(new Set(analysts.map(user => user.Team)))
  ];

  if (isLoading) return (
    <div className="flex justify-center items-center py-12">
      <span className="text-app-accent">Cargando usuarios...</span>
    </div>
  );
  if (error) return (
    <div className="flex flex-col items-center py-12">
      <span className="text-red-400 mb-2">Error al cargar usuarios.</span>
      <Button onClick={refetch} className="bg-app-accent">Reintentar</Button>
    </div>
  );

  const handleRequestCompensatory = (user: Analyst) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };

  const handleHistoryOpen = (user: Analyst) => {
    setHistoryUser(user);
    setIsHistoryOpen(true);
  };

  const handleHistoryClose = () => {
    setIsHistoryOpen(false);
    setHistoryUser(null);
  };

  const clearFilters = () => {
    setTeamFilter('Todos los equipos');
    setAnalystIdFilter('');
  };

  return (
    <div className="space-y-6">
      {/* Nota Informativa */}
      <Card className="bg-blue-900/20 border-blue-500/30">
        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <Clock className="h-6 w-6 text-blue-400 mt-1 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-blue-300 mb-2">
                Solicitud de Tiempo Compensatorio
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Este apartado es para solicitar el tiempo compensatorio de las horas extra, 
                solo para el personal interno de Nequi.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filtros */}
      <Card className="bg-gray-900/50 border-app-accent/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-app-accent" />
              <span>Filtros de Búsqueda</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearFilters}
              className="text-gray-400 hover:text-app-accent"
            >
              Limpiar
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Filtro por Equipo */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                Equipo CloudNative
              </label>
              <Select value={teamFilter} onValueChange={setTeamFilter}>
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

            {/* Filtro por ID del Analista */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                ID del Analista
              </label>
              <input
                type="text"
                placeholder="Buscar por ID (ej: iaavila)"
                value={analystIdFilter}
                onChange={(e) => setAnalystIdFilter(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-app-accent focus:border-transparent"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Usuarios */}
      <Card className="bg-gray-900/50 border-app-accent/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center space-x-2">
            <Users className="h-5 w-5 text-app-accent" />
            <span>Personal Interno de Nequi</span>
            <Badge variant="secondary" className="bg-app-accent/20 text-app-accent">
              {analysts.length} usuario{analysts.length !== 1 ? 's' : ''}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analysts.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No se encontraron usuarios con los filtros aplicados</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700">
                    <TableHead className="text-gray-300">#</TableHead>
                    <TableHead className="text-gray-300">ID Analista</TableHead>
                    <TableHead className="text-gray-300">Nombre</TableHead>
                    <TableHead className="text-gray-300">Horas</TableHead>
                    <TableHead className="text-gray-300">Equipo</TableHead>
                    <TableHead className="text-gray-300">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analysts.map((user, index) => (
                    <TableRow 
                      key={user.AnalistaID} 
                      className="border-gray-700 hover:bg-gray-800/50 transition-colors"
                    >
                      <TableCell className="text-gray-300 font-medium">
                        {index + 1}
                      </TableCell>
                      <TableCell className="text-white font-mono">
                        {user.AnalistaID}
                      </TableCell>
                      <TableCell className="text-white">
                        {user.Name}
                      </TableCell>
                      <TableCell className="text-app-accent font-semibold">
                        {user.Hours}h
                      </TableCell>
                      <TableCell className="text-gray-300">
                        <Badge 
                          variant="outline" 
                          className="border-gray-600 text-gray-300"
                        >
                          {user.Team.replace('CloudNative - ', '')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            onClick={() => handleRequestCompensatory(user)}
                            className="bg-app-accent hover:bg-app-accent-hover text-white"
                            size="sm"
                          >
                            Solicitud de Compensatorio
                          </Button>
                          <Button
                            onClick={() => handleHistoryOpen(user)}
                            variant="outline"
                            className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white"
                            size="sm"
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Histórico
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal del Formulario */}
      <CompensatoryRequestForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        user={selectedUser}
      />

      {/* Modal del Histórico */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={handleHistoryClose}
        user={historyUser}
      />
    </div>
  );
};

export default RequestHoursPanel;
