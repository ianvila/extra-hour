import { useState, useEffect, useMemo } from 'react';
import { useAnalistas } from './useAnalistas';
import { useAllRegistros } from './useRegistros';
import { useAllSolicitudes } from './useSolicitudes';
import { calculateDateRange, getPeriodLabel } from '../utils/dateFilters';
import { useDebounce } from './useDebounce';

export interface ReportUser {
  id: string;
  name: string;
  team: string;
  horasSinRedimir: number; // Horas del analista (sin redimir)
  horasRealizadas: number; // Horas realizadas en el período
  categoria: string;
  ultimaActividad: string;
  registros: Array<{
    fecha: string;
    horas: number;
  }>;
}

export interface ExternalUser {
  id: string;
  name: string;
  empresa: string;
  team: string;
  horasRealizadas: number; // Horas realizadas en el período
  horasDiurnas: number;
  horasNocturnas: number;
  ultimaActividad: string;
  registros: Array<{
    fecha: string;
    horas: number;
  }>;
}

export interface TeamData {
  name: string;
  hours: number;
  color: string;
}

export interface DistributionData {
  type: string;
  hours: number;
  count: number;
  percentage: number;
}



export const useReports = (filters: {
  dateRange: string;
  team: string;
  customDateRange?: { from: Date; to: Date };
}) => {
  const [internalUsers, setInternalUsers] = useState<ReportUser[]>([]);
  const [externalUsers, setExternalUsers] = useState<ExternalUser[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]); // Lista combinada y ordenada globalmente
  const [teamData, setTeamData] = useState<TeamData[]>([]);
  const [distributionData, setDistributionData] = useState<DistributionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isApplyingFilters, setIsApplyingFilters] = useState(false);

  // Debounce de filtros para evitar múltiples peticiones rápidas
  const debouncedFilters = useDebounce(filters, 500);

  // Detectar cuando se están aplicando filtros
  useEffect(() => {
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(debouncedFilters);
    if (filtersChanged) {
      setIsApplyingFilters(true);
    }
  }, [filters, debouncedFilters]);

  // Calcular rango de fechas para el filtro (usando filtros debounced)
  const dateRange = useMemo(() => 
    calculateDateRange(debouncedFilters.dateRange, debouncedFilters.customDateRange), 
    [debouncedFilters.dateRange, debouncedFilters.customDateRange]
  );
  
  const { data: analistasData, isLoading: analistasLoading } = useAnalistas();
  const { data: registrosData, isLoading: registrosLoading } = useAllRegistros({
    dateFrom: dateRange.dateFrom,
    dateTo: dateRange.dateTo,
    // No enviar team a la Lambda - se filtrará en el frontend
  });
  const { data: solicitudesData, isLoading: solicitudesLoading } = useAllSolicitudes();

  // Extraer datos de las respuestas de la API
  const analistas = Array.isArray(analistasData?.data) ? analistasData.data : [];
  const registrosSummary = Array.isArray(registrosData?.data) ? registrosData.data : []; // Resumen de horas por analista
  const solicitudes = Array.isArray(solicitudesData?.data) ? solicitudesData.data : [];

  // Colores para equipos
  const teamColors = {
    'CloudNative - Plataformas': '#db0082',
    'CloudNative - Gobierno': '#8b5cf6',
    'CloudNative - Operaciones': '#06b6d4',
    'CloudNative - AmbientesPre': '#10b981',
    'default': '#6b7280'
  };

  useEffect(() => {
    if (analistasLoading || registrosLoading || solicitudesLoading) {
      setLoading(true);
      setIsApplyingFilters(false);
      return;
    }

    const processData = () => {
      try {
        setLoading(false);
        setIsApplyingFilters(false);
        setError(null);

        // Debug: Mostrar datos recibidos
        console.log(`DEBUG: registrosSummary recibido:`, registrosSummary);
        console.log(`DEBUG: Total registros en resumen: ${registrosSummary.length}`);
        console.log(`DEBUG: Total analistas: ${analistas.length}`);
        
        // Filtrar analistas por equipo si se especifica
        let filteredAnalistas = analistas;
        console.log(`DEBUG: Filtro de equipo seleccionado: "${debouncedFilters.team}"`);
        
        if (debouncedFilters.team && debouncedFilters.team !== 'Todos los equipos') {
          filteredAnalistas = analistas.filter(analista => analista.Team === debouncedFilters.team);
          console.log(`DEBUG: Filtro de equipo aplicado: ${debouncedFilters.team}`);
          console.log(`DEBUG: Analistas antes del filtro: ${analistas.length}, después: ${filteredAnalistas.length}`);
          
          // Mostrar qué analistas están en el equipo seleccionado
          const analistasEnEquipo = filteredAnalistas.map(a => `${a.AnalistaID} (${a.Team})`);
          console.log(`DEBUG: Analistas en equipo ${debouncedFilters.team}:`, analistasEnEquipo);
        } else {
          console.log(`DEBUG: Mostrando todos los equipos - no se aplica filtro`);
          console.log(`DEBUG: Total analistas sin filtrar: ${analistas.length}`);
        }

        // Procesar usuarios internos (Type === 'interno')
        const processedInternalUsers = filteredAnalistas
          .filter(analista => (analista.Type || '').toLowerCase() === 'interno')
          .map(analista => {
            // Buscar resumen de horas del analista
            const userSummary = registrosSummary.find(s => s.AnalistaID === analista.AnalistaID);
            
            // Debug logging
            if (debouncedFilters.team && debouncedFilters.team !== 'Todos los equipos') {
              console.log(`DEBUG: Analista interno ${analista.AnalistaID} (${analista.Team}) - userSummary:`, userSummary);
              if (userSummary) {
                console.log(`  ✅ Encontrado en registrosSummary: ${userSummary.total_hours}h totales`);
              } else {
                console.log(`  ❌ NO encontrado en registrosSummary`);
              }
            }
            
            // Horas sin redimir (del analista)
            const horasSinRedimir = typeof analista.Hours === 'number' ? analista.Hours : (typeof (analista as any).HOURS === 'number' ? (analista as any).HOURS : 0);
            
            // Horas realizadas (del resumen de la Lambda)
            const horasRealizadas = userSummary ? userSummary.total_hours : 0;
            
            // Obtener última actividad (usaremos el endpoint específico cuando sea necesario)
            const ultimaActividad = 'N/A'; // Se cargará dinámicamente cuando se abra el modal

            return {
              id: analista.AnalistaID,
              name: analista.Name || 'Sin nombre',
              team: analista.Team || 'Sin equipo',
              horasSinRedimir, // Horas del analista (sin redimir)
              horasRealizadas, // Horas realizadas en el período (del resumen)
              categoria: analista.Category || 'Sin categoría',
              ultimaActividad,
              registros: [] // Se cargarán dinámicamente cuando sea necesario
            };
          });

        // Procesar usuarios externos (Type !== 'interno')
        const processedExternalUsers = filteredAnalistas
          .filter(analista => (analista.Type || '').toLowerCase() !== 'interno')
          .map(analista => {
            // Buscar resumen de horas del analista
            const userSummary = registrosSummary.find(s => s.AnalistaID === analista.AnalistaID);
            
            // Debug logging
            if (debouncedFilters.team && debouncedFilters.team !== 'Todos los equipos') {
              console.log(`DEBUG: Analista externo ${analista.AnalistaID} (${analista.Team}) - userSummary:`, userSummary);
              if (userSummary) {
                console.log(`  ✅ Encontrado en registrosSummary: ${userSummary.total_hours}h totales`);
              } else {
                console.log(`  ❌ NO encontrado en registrosSummary`);
              }
            }
            
            // Horas realizadas (del resumen de la Lambda)
            const horasRealizadas = userSummary ? userSummary.total_hours : 0;
            
            // Horas diurnas y nocturnas (del resumen de la Lambda)
            const horasDiurnas = userSummary ? userSummary.diurnas_hours : 0;
            const horasNocturnas = userSummary ? userSummary.nocturnas_hours : 0;

            return {
              id: analista.AnalistaID,
              name: analista.Name || 'Sin nombre',
              empresa: analista.Company || analista.Enterprise || 'Sin empresa',
              team: analista.Team || 'Sin equipo',
              horasRealizadas, // Horas realizadas en el período (del resumen)
              horasDiurnas,
              horasNocturnas,
              ultimaActividad: 'N/A', // Se cargará dinámicamente cuando sea necesario
              registros: [] // Se cargarán dinámicamente cuando sea necesario
            };
          });

        // Aplicar filtros
        let filteredInternalUsers = [...processedInternalUsers];
        let filteredExternalUsers = [...processedExternalUsers];

        // Filtro por equipo
        if (filters.team !== 'Todos los equipos') {
          filteredInternalUsers = filteredInternalUsers.filter(user => user.team === filters.team);
          filteredExternalUsers = filteredExternalUsers.filter(user => user.team === filters.team);
        }

        // Ordenar usuarios internos por horas sin redimir (horas del analista)
        filteredInternalUsers.sort((a, b) => b.horasSinRedimir - a.horasSinRedimir);
        console.log(`DEBUG: Usuarios internos ordenados por horas sin redimir:`, 
          filteredInternalUsers.map(u => `${u.name}: ${u.horasSinRedimir}h sin redimir, ${u.horasRealizadas}h realizadas`));
        
        // Ordenar usuarios externos por horas realizadas en el período
        filteredExternalUsers.sort((a, b) => b.horasRealizadas - a.horasRealizadas);
        console.log(`DEBUG: Usuarios externos ordenados por horas realizadas:`, 
          filteredExternalUsers.map(u => `${u.name}: ${u.horasRealizadas}h realizadas`));

        // Los filtros de tiempo ya se aplicaron en calculateHorasRealizadas
        // No necesitamos modificar los datos aquí

        // Calcular datos de equipos
        const teamStats = new Map<string, { hours: number; count: number }>();
        
        [...filteredInternalUsers, ...filteredExternalUsers].forEach(user => {
          const current = teamStats.get(user.team) || { hours: 0, count: 0 };
          teamStats.set(user.team, {
            hours: current.hours + (user.horasRealizadas || 0),
            count: current.count + 1
          });
        });

        const processedTeamData = Array.from(teamStats.entries())
          .map(([teamName, stats]) => ({
            name: teamName,
            hours: stats.hours,
            color: teamColors[teamName as keyof typeof teamColors] || teamColors.default
          }))
          .sort((a, b) => b.hours - a.hours); // Ordenar equipos por horas de mayor a menor

        // Calcular distribución por tipo de personal
        const internalHours = filteredInternalUsers.reduce((sum, user) => sum + user.horasRealizadas, 0);
        const externalHours = filteredExternalUsers.reduce((sum, user) => sum + user.horasRealizadas, 0);
        const totalHours = internalHours + externalHours;

        const processedDistributionData = [
          {
            type: 'Personal Interno',
            hours: internalHours,
            count: filteredInternalUsers.length,
            percentage: totalHours > 0 ? (internalHours / totalHours) * 100 : 0
          },
          {
            type: 'Personal Externo',
            hours: externalHours,
            count: filteredExternalUsers.length,
            percentage: totalHours > 0 ? (externalHours / totalHours) * 100 : 0
          }
        ];

        // Crear lista combinada y ordenada globalmente por horas realizadas
        const combinedUsers = [
          ...filteredInternalUsers.map(user => ({
            ...user,
            type: 'internal',
            totalHours: user.horasRealizadas
          })),
          ...filteredExternalUsers.map(user => ({
            ...user,
            type: 'external',
            totalHours: user.horasRealizadas
          }))
        ].sort((a, b) => b.totalHours - a.totalHours); // Ordenar por horas realizadas de mayor a menor

        setInternalUsers(filteredInternalUsers);
        setExternalUsers(filteredExternalUsers);
        setAllUsers(combinedUsers);
        setTeamData(processedTeamData);
        setDistributionData(processedDistributionData);

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error procesando datos');
        setLoading(false);
      }
    };

    processData();
  }, [analistas, registrosSummary, solicitudes, filters, analistasLoading, registrosLoading, solicitudesLoading]);

  return {
    internalUsers,
    externalUsers,
    allUsers, // Lista combinada y ordenada globalmente
    teamData,
    distributionData,
    loading,
    error,
    isApplyingFilters
  };
};
