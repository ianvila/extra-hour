import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Clock, Eye, TrendingUp, Calendar, Settings, Loader2 } from 'lucide-react';
import UserDetailsModal from './UserDetailsModal';
import ModifyUserModal from './ModifyUserModal';
import ReportFilters, { FilterOptions } from './ReportFilters';
import { useReports } from '../hooks/useReports';
import { getPeriodLabel as getPeriodLabelUtil } from '../utils/dateFilters';

const ReportsPanel = () => {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);
  const [modifyingUser, setModifyingUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'internal' | 'external'>('internal'); // Estado persistente de pestaña
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: 'current',
    team: 'Todos los equipos'
  });

  // Usar hook real para obtener datos
  const { 
    internalUsers, 
    externalUsers, 
    loading, 
    error,
    isApplyingFilters
  } = useReports(filters);

  // Mostrar loading mientras se cargan los datos
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-app-accent mx-auto mb-4" />
          <p className="text-gray-400">Cargando reportes...</p>
        </div>
      </div>
    );
  }

  // Mostrar error si algo falló
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-400 mb-2">Error al cargar reportes</p>
          <p className="text-gray-400 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const openUserDetails = (user: any, type: 'internal' | 'external') => {
    setSelectedUser({ ...user, type });
    setIsModalOpen(true);
  };

  const openModifyUser = (user: any, type: 'internal' | 'external') => {
    setModifyingUser({ ...user, type });
    setIsModifyModalOpen(true);
  };

  const handleUserUpdated = (updatedUser: any) => {
    // Aquí actualizarías el estado o harías la llamada a la API
    console.log('Usuario actualizado:', updatedUser);
  };

  const handleUserDeleted = (userId: string) => {
    // Aquí eliminarías el usuario del estado o harías la llamada a la API
    console.log('Usuario eliminado:', userId);
  };

  const handleFiltersChange = (newFilters: FilterOptions) => {
    console.log('Cambiando filtros:', newFilters);
    setFilters(newFilters);
  };

  const getPeriodLabel = () => {
    return getPeriodLabelUtil(filters.dateRange, filters.customDateRange);
  };

  const isPlataformasTeam = (team: string) => {
    return team === 'CloudNative - Plataformas';
  };

  return (
    <div className="space-y-6">
      {/* Header del panel */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Panel de Reportes</h2>
        <p className="text-gray-400">Visualización y análisis de horas extras</p>
      </div>

      {/* Sección de Filtros */}
      <ReportFilters 
        onFiltersChange={handleFiltersChange}
        currentFilters={filters}
      />

      {/* Indicador de filtros aplicándose */}
      {isApplyingFilters && (
        <div className="flex items-center justify-center py-2">
          <div className="flex items-center space-x-2 text-app-accent">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Aplicando filtros...</span>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'internal' | 'external')} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-app-dark border border-app-accent/20 rounded-lg p-1">
          <TabsTrigger 
            value="internal" 
            className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400"
          >
            <Users className="h-4 w-4" />
            <span>Personal Interno ({internalUsers.length})</span>
          </TabsTrigger>
          <TabsTrigger 
            value="external" 
            className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400"
          >
            <TrendingUp className="h-4 w-4" />
            <span>Personal Externo ({externalUsers.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* Vista para Personal Interno */}
        <TabsContent value="internal" className="space-y-6 animate-fade-in">
          <Card className="bg-gray-900/50 border-app-accent/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <Users className="h-5 w-5 text-app-accent" />
                <span>Top Horas Extras - {getPeriodLabel()}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {internalUsers.map((user, index) => (
                  <div 
                    key={user.id}
                    className={`flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border transition-colors ${
                      isPlataformasTeam(user.team) 
                        ? 'border-yellow-500/50 hover:border-yellow-400/70' 
                        : 'border-gray-700 hover:border-app-accent/50'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-app-accent/20 rounded-full w-10 h-10 flex items-center justify-center">
                        <span className="text-app-accent font-bold">#{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{user.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <span>ID: {user.id}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{user.team}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center space-x-2 text-app-accent font-bold text-lg">
                          <Clock className="h-4 w-4" />
                          <span>Horas Sin Redimir: {Number(user.horasSinRedimir || 0).toFixed(2)}h</span>
                        </div>
                        <div className="flex items-center space-x-2 text-app-accent font-semibold text-sm">
                          <TrendingUp className="h-4 w-4" />
                          <span>Horas Realizadas en {getPeriodLabel()}: {Number(user.horasRealizadas || 0).toFixed(2)}h</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-gray-400 hover:text-app-accent"
                          onClick={() => openUserDetails(user, 'internal')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Ver detalles
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-app-accent/50 text-app-accent hover:bg-app-accent/10"
                          onClick={() => openModifyUser(user, 'internal')}
                        >
                          <Settings className="h-4 w-4 mr-1" />
                          Modificar Usuario
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vista para Personal Externo */}
        <TabsContent value="external" className="space-y-6 animate-fade-in">
          <Card className="bg-gray-900/50 border-app-accent/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-app-accent" />
                <span>Reporte Mensual Externo - {getPeriodLabel()}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {externalUsers.map((user, index) => (
                  <div 
                    key={user.id}
                    className={`flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border transition-colors ${
                      isPlataformasTeam(user.team) 
                        ? 'border-yellow-500/50 hover:border-yellow-400/70' 
                        : 'border-gray-700 hover:border-app-accent/50'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-app-accent/20 rounded-full w-10 h-10 flex items-center justify-center">
                        <span className="text-app-accent font-bold">#{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{user.name}</h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <span>ID: {user.id}</span>
                          <span>•</span>
                          <span>{user.empresa}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{user.team}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="space-y-2 mb-3">
                        {/* Espaciador para mantener mismo tamaño que internos */}
                        <div className="h-6"></div>
                        <div className="flex items-center space-x-2 text-app-accent font-bold text-lg">
                          <TrendingUp className="h-4 w-4" />
                          <span>Horas Realizadas en {getPeriodLabel()}: {Number(user.horasRealizadas || 0).toFixed(2)}h</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-gray-400 hover:text-app-accent"
                          onClick={() => openUserDetails(user, 'external')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Ver detalles
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-app-accent/50 text-app-accent hover:bg-app-accent/10"
                          onClick={() => openModifyUser(user, 'external')}
                        >
                          <Settings className="h-4 w-4 mr-1" />
                          Modificar Usuario
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal de detalles del usuario */}
      <UserDetailsModal 
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        dateRange={filters.dateRange}
        customDateRange={filters.customDateRange}
      />

      {/* Modal de modificar usuario */}
      <ModifyUserModal
        user={modifyingUser}
        isOpen={isModifyModalOpen}
        onClose={() => setIsModifyModalOpen(false)}
        onUserUpdated={handleUserUpdated}
        onUserDeleted={handleUserDeleted}
      />
    </div>
  );
};

export default ReportsPanel;
