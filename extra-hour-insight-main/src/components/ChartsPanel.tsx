import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Clock, BarChart3, PieChart as PieChartIcon, Activity, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReportFilters, { FilterOptions } from './ReportFilters';
import RankingChart from './RankingChart';
import DistributionChart from './DistributionChart';
import { useReports } from '../hooks/useReports';
import { getPeriodLabel as getPeriodLabelUtil } from '../utils/dateFilters';

const ChartsPanel = () => {
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: 'current',
    team: 'Todos los equipos'
  });

  // Usar hook real para obtener datos
  const { 
    internalUsers, 
    externalUsers, 
    allUsers, // Lista ya ordenada globalmente
    teamData, 
    distributionData, 
    loading, 
    error 
  } = useReports(filters);

  // Usar la lista ya ordenada globalmente para el ranking
  const overtimeData = allUsers.map(user => ({
    name: user.name,
    hours: user.totalHours,
    team: user.team,
    type: user.type
  }));

  // Mostrar loading mientras se cargan los datos
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-app-accent mx-auto mb-4" />
          <p className="text-gray-400">Cargando gráficas...</p>
        </div>
      </div>
    );
  }

  // Mostrar error si algo falló
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-400 mb-2">Error al cargar gráficas</p>
          <p className="text-gray-400 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  // Los datos ya vienen filtrados del hook useReports

  const totalHours = Number(overtimeData.reduce((sum, item) => sum + item.hours, 0).toFixed(2));
  const activePersons = overtimeData.length;
  const averageHours = activePersons > 0 ? (totalHours / activePersons).toFixed(2) : 0;
  const activeTeams = teamData.length;

  const handleFiltersChange = (newFilters: FilterOptions) => {
    console.log('Cambiando filtros en gráficas:', newFilters);
    setFilters(newFilters);
  };

  const getPeriodLabel = () => {
    return getPeriodLabelUtil(filters.dateRange, filters.customDateRange);
  };

  const getChartHeight = () => {
    const baseHeight = 300;
    const itemHeight = 40; // Altura por cada barra
    const calculatedHeight = Math.max(baseHeight, overtimeData.length * itemHeight + 100);
    return Math.min(calculatedHeight, 600); // Máximo 600px
  };

  return (
    <div className="space-y-6">
      {/* Header del panel */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Panel de Gráficas</h2>
        <p className="text-gray-400">Análisis visual de horas extras</p>
      </div>

      {/* Sección de Filtros */}
      <ReportFilters 
        onFiltersChange={handleFiltersChange}
        currentFilters={filters}
      />

      <Tabs defaultValue="ranking" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-app-dark border border-app-accent/20 rounded-lg p-1">
          <TabsTrigger 
            value="ranking" 
            className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Ranking</span>
          </TabsTrigger>
          <TabsTrigger 
            value="teams" 
            className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400"
          >
            <PieChartIcon className="h-4 w-4" />
            <span>Por Equipos</span>
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400"
          >
            <Activity className="h-4 w-4" />
            <span>Análisis</span>
          </TabsTrigger>
        </TabsList>

        {/* Gráfica de Ranking de Horas Extras */}
        <TabsContent value="ranking" className="space-y-6 animate-fade-in">
          <RankingChart 
            data={overtimeData}
            title={`Ranking de Horas Extras - ${getPeriodLabel()}`}
          />
        </TabsContent>

        {/* Gráfica por Equipos */}
        <TabsContent value="teams" className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center space-x-2">
                  <PieChartIcon className="h-5 w-5 text-app-accent" />
                  <span>Distribución por Equipos - {getPeriodLabel()}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={teamData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="hours"
                        label={({ name, value }) => `${value}h`}
                      >
                        {teamData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f2937', 
                          border: '1px solid #db0082',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center space-x-2">
                  <Users className="h-5 w-5 text-app-accent" />
                  <span>Resumen por Equipos</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teamData.map((team, index) => (
                    <div key={team.name} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: team.color }}
                        />
                        <span className="text-white text-sm">{team.name.replace('CloudNative - ', '')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-app-accent" />
                        <span className="text-app-accent font-bold">{team.hours}h</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardContent className="p-6">
                <div className="text-center">
                  <Clock className="h-8 w-8 text-app-accent mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{Number(totalHours).toFixed(2)}</p>
                  <p className="text-gray-400 text-sm">Total Horas</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardContent className="p-6">
                <div className="text-center">
                  <Users className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{activePersons}</p>
                  <p className="text-gray-400 text-sm">Personas Activas</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardContent className="p-6">
                <div className="text-center">
                  <BarChart3 className="h-8 w-8 text-green-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{averageHours}</p>
                  <p className="text-gray-400 text-sm">Promedio por Persona</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gray-900/50 border-app-accent/20">
              <CardContent className="p-6">
                <div className="text-center">
                  <Activity className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{activeTeams}</p>
                  <p className="text-gray-400 text-sm">Equipos Involucrados</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <DistributionChart 
              data={distributionData}
              title={`Distribución por Tipo de Personal - ${getPeriodLabel()}`}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ChartsPanel;
