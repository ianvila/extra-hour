// API base configuration and endpoints for AWS API Gateway
export const API_CONFIG = {
  // BASE_URL debe terminar en el stage (ej: .../dev o .../prod) SIN sufijo /api
  BASE_URL: (import.meta as any).env.VITE_API_BASE_URL || 'https://your-api-gateway.amazonaws.com/dev',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...( (import.meta as any).env.VITE_API_KEY ? { 'x-api-key': (import.meta as any).env.VITE_API_KEY } : {}),
  },
  // Entorno actual
  ENVIRONMENT: (import.meta as any).env.VITE_ENV || 'development',
  IS_DEV: (import.meta as any).env.MODE === 'development',
};

export const ENDPOINTS = {
  // Analysts
  ANALISTAS: '/api/v1/analistas',
  ANALISTA_BY_ID: (id: string) => `/api/v1/analistas/${id}`,

  // Records
  REGISTROS: '/api/v1/registros',
  REGISTROS_BY_ANALYST: (analistaId: string) => `/api/v1/registros/${analistaId}`,
  REGISTRO_BY_ID: (analistaId: string, registroId: string) => `/api/v1/registros/${analistaId}/${registroId}`,

  // Requests
  SOLICITUDES: '/api/v1/solicitudes',
  SOLICITUDES_BY_ANALYST: (analistaId: string) => `/api/v1/solicitudes/${analistaId}`,
  SOLICITUD_BY_ID: (analistaId: string, requestId: string) => `/api/v1/solicitudes/${analistaId}/${requestId}`,

  // Analytics
  ANALYTICS_HORAS_PERIODO: (analistaId: string) => `/api/v1/analytics/horas-periodo/${analistaId}`,
  ANALYTICS_EQUIPO: (team: string) => `/api/v1/analytics/equipo/${team}`,
}; 