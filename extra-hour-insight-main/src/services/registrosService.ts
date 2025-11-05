import { httpClient } from './httpClient';
import { ENDPOINTS } from '../config/api';

export interface Registro {
  AnalistaID: string;
  RegisterID: string;
  Date: string;
  StartTime: string;
  EndTime: string;
  Description: string;
  Link: string;
  Category: string;
  State: string;
  Reason?: string;  // Razón del archivo (cuando State = "Archived")
  ArchivedAt?: string;  // Fecha de archivo
}

export interface CreateRegistroRequest {
  AnalistaID: string;
  Date: string;
  StartTime: string;
  EndTime: string;
  Description: string;
  Link: string;
  Category: string;
  State?: string;  // Opcional, por defecto será "Active"
}

export const registrosService = {
  // GET /api/registros - Obtener todos los registros (para reportes)
  getAll: async (params?: {
    dateFrom?: string;
    dateTo?: string;
    category?: string;
    state?: string;
    team?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
  }) => {
    // Filtrar parámetros undefined antes de crear la query string
    const cleanParams = params ? Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined && value !== null)
    ) : {};
    
    const queryString = Object.keys(cleanParams).length > 0 
      ? `?${new URLSearchParams(cleanParams as any).toString()}` 
      : '';
    
    const res = await httpClient.get<any>(`${ENDPOINTS.REGISTROS}${queryString}`);
    const normalized = {
      success: Boolean(res?.success),
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : []),
      count: typeof res?.count === 'number' ? res.count : (typeof res?.data?.count === 'number' ? res.data.count : 0),
      message: res?.message || '',
    } as { success: boolean; data: Registro[]; count: number; message: string };
    return normalized;
  },

  // GET /api/registros/{analistaId}
  getByAnalyst: async (analistaId: string, params?: {
    dateFrom?: string;
    dateTo?: string;
    category?: string;
    state?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
  }) => {
    // Filtrar parámetros undefined antes de crear la query string
    const cleanParams = params ? Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== undefined && value !== null)
    ) : {};
    
    const queryString = Object.keys(cleanParams).length > 0 
      ? `?${new URLSearchParams(cleanParams as any).toString()}` 
      : '';
    
    const res = await httpClient.get<any>(`${ENDPOINTS.REGISTROS_BY_ANALYST(analistaId)}${queryString}`);
    const normalized = {
      success: Boolean(res?.success),
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : []),
      count: typeof res?.count === 'number' ? res.count : (typeof res?.data?.count === 'number' ? res.data.count : 0),
      message: res?.message || '',
    } as { success: boolean; data: Registro[]; count: number; message: string };
    return normalized;
  },

  // POST /api/registros
  create: async (data: CreateRegistroRequest) => {
    return httpClient.post<{
      success: boolean;
      data: Registro;
      message: string;
    }>(ENDPOINTS.REGISTROS, data);
  },

  // PATCH /api/registros/{analistaId}/{registroId}
  update: async (analistaId: string, registroId: string, data: Partial<Registro>) => {
    return httpClient.patch<{
      success: boolean;
      data: Registro;
      message: string;
    }>(ENDPOINTS.REGISTRO_BY_ID(analistaId, registroId), data);
  },

  // DELETE /api/registros/{analistaId}/{registroId}
  delete: async (analistaId: string, registroId: string) => {
    return httpClient.delete<{
      success: boolean;
      data: { AnalistaID: string; RegisterID: string; State: string };
      message: string;
    }>(ENDPOINTS.REGISTRO_BY_ID(analistaId, registroId));
  },
}; 