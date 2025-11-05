import { httpClient } from './httpClient';
import { ENDPOINTS } from '../config/api';

export interface Analista {
  AnalistaID: string;
  Enterprise: string;
  Hours: number;
  Name: string;
  Team: string;
  Type: string;
}

export interface CreateAnalistaRequest {
  AnalistaID: string;
  Enterprise: string;
  Name: string;
  Team: string;
  Type: string;
  Hours?: number;
}

export interface UpdateAnalistaRequest {
  Enterprise?: string;
  Name?: string;
  Team?: string;
  Type?: string;
  Hours?: number;
}

export const analistasService = {
  // GET /api/analistas
  getAll: async (params?: {
    team?: string;
    enterprise?: string;
    type?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryString = params ? `?${new URLSearchParams(params as any).toString()}` : '';
    const res = await httpClient.get<any>(`${ENDPOINTS.ANALISTAS}${queryString}`);
    
    // Normalizar posible forma anidada: data = { data: Analista[], count, ... }
    const rawList: any[] = Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : []);
    
    const data: Analista[] = rawList.map((a: any) => {
      // Convertir Hours de string a number si es necesario
      const hoursValue = a.Hours ?? a.HOURS ?? 0;
      const hoursAsNumber = typeof hoursValue === 'string' ? parseFloat(hoursValue) : (typeof hoursValue === 'number' ? hoursValue : 0);
      
      return {
        AnalistaID: a.AnalistaID ?? a.analistaId ?? a.id ?? '',
        Enterprise: a.Enterprise ?? a.Company ?? a.enterprise ?? '',
        Hours: hoursAsNumber,
        Name: a.Name ?? a.name ?? '',
        Team: a.Team ?? a.team ?? '',
        Type: a.Type ?? a.type ?? '',
      };
    });
    const normalized = {
      success: Boolean(res?.success),
      data,
      count: typeof res?.count === 'number' ? res.count : (typeof res?.data?.count === 'number' ? res.data.count : data.length),
      message: res?.message || '',
    } as { success: boolean; data: Analista[]; count: number; message: string };
    return normalized;
  },

  // GET /api/analistas/{id}
  getById: async (analistaId: string) => {
    const res = await httpClient.get<any>(ENDPOINTS.ANALISTA_BY_ID(analistaId));
    const a = res?.data ?? {};
    
    // Convertir Hours de string a number si es necesario
    const hoursValue = a.Hours ?? a.HOURS ?? 0;
    const hoursAsNumber = typeof hoursValue === 'string' ? parseFloat(hoursValue) : (typeof hoursValue === 'number' ? hoursValue : 0);
    
    const data: Analista = {
      AnalistaID: a.AnalistaID ?? a.analistaId ?? a.id ?? '',
      Enterprise: a.Enterprise ?? a.Company ?? a.enterprise ?? '',
      Hours: hoursAsNumber,
      Name: a.Name ?? a.name ?? '',
      Team: a.Team ?? a.team ?? '',
      Type: a.Type ?? a.type ?? '',
    };
    return { success: Boolean(res?.success), data, message: res?.message || '' };
  },

  // POST /api/analistas
  create: async (data: CreateAnalistaRequest) => {
    return httpClient.post<{
      success: boolean;
      data: Analista;
      message: string;
    }>(ENDPOINTS.ANALISTAS, data);
  },

  // PUT /api/analistas/{id}
  update: async (analistaId: string, data: UpdateAnalistaRequest) => {
    return httpClient.put<{
      success: boolean;
      data: Analista;
      message: string;
    }>(ENDPOINTS.ANALISTA_BY_ID(analistaId), data);
  },

  // DELETE /api/analistas/{id}
  delete: async (analistaId: string, reason?: string) => {
    const queryString = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    return httpClient.delete<{
      success: boolean;
      data: { AnalistaID: string; Status: string };
      message: string;
    }>(`${ENDPOINTS.ANALISTA_BY_ID(analistaId)}${queryString}`);
  },
}; 