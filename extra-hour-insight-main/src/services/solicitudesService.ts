import { httpClient } from './httpClient';
import { ENDPOINTS } from '../config/api';

export interface Solicitud {
  AnalistaID: string;
  RequestID: string;
  authorizingLeader: string;
  EndDate: string;
  RequestDate: string;
  StartDate: string;
  TotalHours: number;
}

export interface CreateSolicitudRequest {
  AnalistaID: string;
  authorizingLeader: string;
  StartDate: string;
  EndDate: string;
  TotalHours: number;
}

export const solicitudesService = {
  // GET /api/solicitudes - Obtener todas las solicitudes (para reportes)
  getAll: async (params?: {
    dateFrom?: string;
    dateTo?: string;
    authorizingLeader?: string;
    team?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    limit?: number;
  }) => {
    const queryString = params ? `?${new URLSearchParams(params as any).toString()}` : '';
    const res = await httpClient.get<any>(`${ENDPOINTS.SOLICITUDES}${queryString}`);
    const normalized = {
      success: Boolean(res?.success),
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : []),
      count: typeof res?.count === 'number' ? res.count : (typeof res?.data?.count === 'number' ? res.data.count : 0),
      message: res?.message || '',
    } as { success: boolean; data: Solicitud[]; count: number; message: string };
    return normalized;
  },

  // GET /api/solicitudes/{analistaId}
  getByAnalyst: async (analistaId: string, params?: {
    dateFrom?: string;
    dateTo?: string;
    authorizingLeader?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryString = params ? `?${new URLSearchParams(params as any).toString()}` : '';
    const res = await httpClient.get<any>(`${ENDPOINTS.SOLICITUDES_BY_ANALYST(analistaId)}${queryString}`);
    const normalized = {
      success: Boolean(res?.success),
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res?.data?.data) ? res.data.data : []),
      count: typeof res?.count === 'number' ? res.count : (typeof res?.data?.count === 'number' ? res.data.count : 0),
      message: res?.message || '',
    } as { success: boolean; data: Solicitud[]; count: number; message: string };
    return normalized;
  },

  // POST /api/solicitudes
  create: async (data: CreateSolicitudRequest) => {
    return httpClient.post<{
      success: boolean;
      data: Solicitud;
      message: string;
    }>(ENDPOINTS.SOLICITUDES, data);
  },

  // PATCH /api/solicitudes/{analistaId}/{requestId}
  update: async (analistaId: string, requestId: string, data: Partial<Solicitud>) => {
    return httpClient.patch<{
      success: boolean;
      data: Solicitud;
      message: string;
    }>(ENDPOINTS.SOLICITUD_BY_ID(analistaId, requestId), data);
  },

  // DELETE /api/solicitudes/{analistaId}/{requestId}
  delete: async (analistaId: string, requestId: string, reason?: string) => {
    const queryString = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    return httpClient.delete<{
      success: boolean;
      data: { AnalistaID: string; RequestID: string; Status: string };
      message: string;
    }>(`${ENDPOINTS.SOLICITUD_BY_ID(analistaId, requestId)}${queryString}`);
  },
}; 