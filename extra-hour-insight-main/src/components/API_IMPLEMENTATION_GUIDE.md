# 🚀 Guía de Implementación API - Sistema de Horas Extra Nequi

## 📋 ÍNDICE

1. [Resumen de Migración](#resumen-migracion)
2. [Qué Modificar en el Código](#que-modificar-codigo)
3. [Estructura de Endpoints Recomendada](#estructura-endpoints)
4. [Configuración de API Gateway](#configuracion-apigateway)
5. [Implementación por Componentes](#implementacion-componentes)
6. [Manejo de Estados y Errores](#manejo-estados-errores)
7. [Testing y Validación](#testing-validacion)

---

## 🎯 Resumen de Migración {#resumen-migracion}

### Estado Actual
- **Datos hardcodeados** en componentes React
- **Simulaciones** de llamadas API con `setTimeout`
- **Estados locales** sin persistencia
- **Validaciones** solo del lado del cliente

### Estado Objetivo
- **API Gateway AWS** como backend
- **DynamoDB** como base de datos
- **Autenticación JWT** 
- **Manejo de errores** robusto
- **Estados globales** con React Query

---

## 🔧 QUÉ MODIFICAR EN EL CÓDIGO {#que-modificar-codigo}

### 1. CREAR CONFIGURACIÓN DE API

#### 📁 `src/config/api.ts` (NUEVO ARCHIVO)
```typescript
// Configuración base para todas las llamadas API
export const API_CONFIG = {
  BASE_URL: process.env.VITE_API_BASE_URL || 'https://your-api-gateway.amazonaws.com/prod',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

export const ENDPOINTS = {
  // Analistas
  ANALISTAS: '/api/analistas',
  ANALISTA_BY_ID: (id: string) => `/api/analistas/${id}`,
  
  // Registros
  REGISTROS: '/api/registros',
  REGISTROS_BY_ANALYST: (analistaId: string) => `/api/registros/${analistaId}`,
  REGISTRO_BY_ID: (analistaId: string, registroId: string) => `/api/registros/${analistaId}/${registroId}`,
  
  // Solicitudes
  SOLICITUDES: '/api/solicitudes',
  SOLICITUDES_BY_ANALYST: (analistaId: string) => `/api/solicitudes/${analistaId}`,
  SOLICITUD_BY_ID: (analistaId: string, requestId: string) => `/api/solicitudes/${analistaId}/${requestId}`,
  
  // Analytics
  ANALYTICS_HORAS_PERIODO: (analistaId: string) => `/api/analytics/horas-periodo/${analistaId}`,
  ANALYTICS_EQUIPO: (team: string) => `/api/analytics/equipo/${team}`,
  ANALYTICS_LIDER: (leader: string) => `/api/analytics/lider/${leader}`
};
```

### 2. CREAR CLIENTE HTTP

#### 📁 `src/services/httpClient.ts` (NUEVO ARCHIVO)
```typescript
import { API_CONFIG } from '../config/api';

class HttpClient {
  private baseURL: string;
  private timeout: number;
  
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...API_CONFIG.HEADERS,
        ...options.headers,
        // Agregar token de autorización si existe
        ...(this.getAuthToken() && { 
          Authorization: `Bearer ${this.getAuthToken()}` 
        })
      },
      signal: AbortSignal.timeout(this.timeout)
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API Error - ${endpoint}:`, error);
      throw error;
    }
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const httpClient = new HttpClient();
```

### 3. CREAR SERVICIOS API

#### 📁 `src/services/analistasService.ts` (NUEVO ARCHIVO)
```typescript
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
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return httpClient.get<{
      success: boolean;
      data: Analista[];
      count: number;
      message: string;
    }>(`${ENDPOINTS.ANALISTAS}${queryString}`);
  },

  // GET /api/analistas/{id}
  getById: async (analistaId: string) => {
    return httpClient.get<{
      success: boolean;
      data: Analista;
      message: string;
    }>(ENDPOINTS.ANALISTA_BY_ID(analistaId));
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
  }
};
```

#### 📁 `src/services/registrosService.ts` (NUEVO ARCHIVO)
```typescript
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
}

export interface CreateRegistroRequest {
  AnalistaID: string;
  Date: string;
  StartTime: string;
  EndTime: string;
  Description: string;
  Link: string;
  Category: string;
}

export const registrosService = {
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
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return httpClient.get<{
      success: boolean;
      data: Registro[];
      count: number;
      message: string;
    }>(`${ENDPOINTS.REGISTROS_BY_ANALYST(analistaId)}${queryString}`);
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
  }
};
```

#### 📁 `src/services/solicitudesService.ts` (NUEVO ARCHIVO)
```typescript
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
  // GET /api/solicitudes/{analistaId}
  getByAnalyst: async (analistaId: string, params?: {
    dateFrom?: string;
    dateTo?: string;
    authorizingLeader?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return httpClient.get<{
      success: boolean;
      data: Solicitud[];
      count: number;
      message: string;
    }>(`${ENDPOINTS.SOLICITUDES_BY_ANALYST(analistaId)}${queryString}`);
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
  }
};
```

### 4. CREAR HOOKS PERSONALIZADOS

#### 📁 `src/hooks/useAnalistas.ts` (NUEVO ARCHIVO)
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { analistasService } from '../services/analistasService';
import { toast } from 'sonner';

export const useAnalistas = (params?: any) => {
  return useQuery({
    queryKey: ['analistas', params],
    queryFn: () => analistasService.getAll(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

export const useAnalista = (analistaId: string) => {
  return useQuery({
    queryKey: ['analista', analistaId],
    queryFn: () => analistasService.getById(analistaId),
    enabled: !!analistaId,
  });
};

export const useCreateAnalista = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: analistasService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      toast.success('Analista creado exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al crear analista');
    },
  });
};

export const useUpdateAnalista = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ analistaId, data }: { analistaId: string; data: any }) =>
      analistasService.update(analistaId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      queryClient.invalidateQueries({ queryKey: ['analista'] });
      toast.success('Analista actualizado exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al actualizar analista');
    },
  });
};

export const useDeleteAnalista = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ analistaId, reason }: { analistaId: string; reason?: string }) =>
      analistasService.delete(analistaId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      toast.success('Analista eliminado exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al eliminar analista');
    },
  });
};
```

### 5. MODIFICAR COMPONENTES EXISTENTES

#### 🔄 `src/components/RequestHoursPanel.tsx`

**QUITAR:**
```typescript
// ❌ ELIMINAR: Datos hardcodeados
const mockAnalysts = [
  {
    AnalistaID: "iaavila",
    Enterprise: "Nequi",
    Hours: 51,
    Name: "Ian Avila",
    Team: "Plataformas",
    Type: "Interno"
  },
  // ... más datos hardcodeados
];

// ❌ ELIMINAR: Estados locales simples
const [analysts, setAnalysts] = useState(mockAnalysts);
```

**AGREGAR:**
```typescript
// ✅ AGREGAR: Usar hooks personalizados
import { useAnalistas } from '../hooks/useAnalistas';

const RequestHoursPanel = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  
  const { 
    data: analystsResponse, 
    isLoading, 
    error,
    refetch 
  } = useAnalistas({
    search: searchTerm,
    team: teamFilter,
    sortBy: 'Name',
    sortOrder: 'asc'
  });

  const analysts = analystsResponse?.data || [];

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;

  // ... resto del componente
};
```

#### 🔄 `src/components/OvertimeForm.tsx`

**QUITAR:**
```typescript
// ❌ ELIMINAR: Validación hardcodeada
const checkUserExists = (analystId: string): boolean => {
  const existingUsers = ["iaavila", "jperez", "mgarcia", "lrodriguez"];
  return existingUsers.includes(analystId.toLowerCase());
};

// ❌ ELIMINAR: Simulación de envío
const handleConfirmSubmit = async () => {
  setIsLoading(true);
  // Simular llamada a API
  await new Promise(resolve => setTimeout(resolve, 2000));
  // ... resto de la simulación
};
```

**AGREGAR:**
```typescript
// ✅ AGREGAR: Usar servicios reales
import { useAnalista } from '../hooks/useAnalistas';
import { useCreateRegistro } from '../hooks/useRegistros';

const OvertimeForm = () => {
  const [analystId, setAnalystId] = useState('');
  
  const { 
    data: analystResponse, 
    isLoading: isLoadingAnalyst 
  } = useAnalista(analystId);
  
  const createRegistro = useCreateRegistro();

  const handleSubmit = async (formData: FormData) => {
    try {
      await createRegistro.mutateAsync({
        AnalistaID: formData.analystId,
        Date: formData.activityDate,
        StartTime: formData.startTime,
        EndTime: formData.endTime,
        Description: formData.description,
        Link: formData.url,
        Category: formData.category
      });
      
      // Limpiar formulario
      resetForm();
    } catch (error) {
      console.error('Error al crear registro:', error);
    }
  };

  // ... resto del componente
};
```

#### 🔄 `src/components/HistoryModal.tsx`

**QUITAR:**
```typescript
// ❌ ELIMINAR: Datos mock
const mockRecords = [
  {
    RegisterID: "R00000001",
    Date: "2025-07-21",
    StartTime: "21:00",
    EndTime: "23:00",
    Description: "Soporte a cliente",
    Link: "https://meet.link",
    Category: "Soporte"
  }
];
```

**AGREGAR:**
```typescript
// ✅ AGREGAR: Usar datos reales
import { useRegistros } from '../hooks/useRegistros';

const HistoryModal = ({ analistaId, isOpen, onClose }) => {
  const { 
    data: registrosResponse, 
    isLoading, 
    error 
  } = useRegistros(analistaId);

  const records = registrosResponse?.data || [];

  // ... resto del componente
};
```

### 6. AGREGAR MANEJO DE ESTADOS GLOBALES

#### 📁 `src/providers/QueryProvider.tsx` (NUEVO ARCHIVO)
```typescript
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos
    },
  },
});

interface QueryProviderProps {
  children: React.ReactNode;
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};
```

#### 🔄 `src/main.tsx`
```typescript
// ✅ AGREGAR: Envolver la app con QueryProvider
import { QueryProvider } from './providers/QueryProvider';

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryProvider>
      <App />
    </QueryProvider>
  </React.StrictMode>
);
```

---

## 🏗️ ESTRUCTURA DE ENDPOINTS RECOMENDADA {#estructura-endpoints}

### 📐 Arquitectura API Gateway

```
https://your-api-gateway.amazonaws.com/
├── /prod/                          # Stage de producción
│   ├── /api/                       # Prefijo de API
│   │   ├── /analistas/             # Gestión de analistas
│   │   │   ├── GET /               # Listar todos
│   │   │   ├── POST /              # Crear nuevo
│   │   │   ├── GET /{id}           # Obtener por ID
│   │   │   ├── PUT /{id}           # Actualizar completo
│   │   │   └── DELETE /{id}        # Eliminar
│   │   │
│   │   ├── /registros/             # Gestión de registros
│   │   │   ├── POST /              # Crear registro
│   │   │   ├── GET /{analistaId}   # Listar por analista
│   │   │   ├── GET /{analistaId}/{registroId}  # Obtener específico
│   │   │   ├── PATCH /{analistaId}/{registroId} # Actualizar
│   │   │   └── DELETE /{analistaId}/{registroId} # Eliminar
│   │   │
│   │   ├── /solicitudes/           # Gestión de solicitudes
│   │   │   ├── POST /              # Crear solicitud
│   │   │   ├── GET /{analistaId}   # Listar por analista
│   │   │   ├── GET /{analistaId}/{requestId}  # Obtener específico
│   │   │   ├── PATCH /{analistaId}/{requestId} # Actualizar
│   │   │   └── DELETE /{analistaId}/{requestId} # Eliminar
│   │   │
│   │   ├── /analytics/             # Reportes y analytics
│   │   │   ├── GET /horas-periodo/{analistaId} # Horas por período
│   │   │   ├── GET /equipo/{team}  # Estadísticas por equipo
│   │   │   ├── GET /lider/{leader} # Dashboard líder
│   │   │   └── GET /dashboard      # Dashboard general
│   │   │
│   │   └── /auth/                  # Autenticación
│   │       ├── POST /login         # Iniciar sesión
│   │       ├── POST /refresh       # Renovar token
│   │       └── POST /logout        # Cerrar sesión
│   │
├── /dev/                           # Stage de desarrollo
└── /test/                          # Stage de testing
```

### 🗂️ Estructura de Lambda Functions

```
lambda-functions/
├── analistas/
│   ├── get-analistas.js           # GET /api/analistas
│   ├── get-analista-by-id.js      # GET /api/analistas/{id}
│   ├── create-analista.js         # POST /api/analistas
│   ├── update-analista.js         # PUT /api/analistas/{id}
│   └── delete-analista.js         # DELETE /api/analistas/{id}
│
├── registros/
│   ├── get-registros.js           # GET /api/registros/{analistaId}
│   ├── create-registro.js         # POST /api/registros
│   ├── update-registro.js         # PATCH /api/registros/{analistaId}/{registroId}
│   └── delete-registro.js         # DELETE /api/registros/{analistaId}/{registroId}
│
├── solicitudes/
│   ├── get-solicitudes.js         # GET /api/solicitudes/{analistaId}
│   ├── create-solicitud.js        # POST /api/solicitudes
│   ├── update-solicitud.js        # PATCH /api/solicitudes/{analistaId}/{requestId}
│   └── delete-solicitud.js        # DELETE /api/solicitudes/{analistaId}/{requestId}
│
├── analytics/
│   ├── horas-periodo.js           # GET /api/analytics/horas-periodo/{analistaId}
│   ├── equipo-stats.js            # GET /api/analytics/equipo/{team}
│   └── dashboard.js               # GET /api/analytics/dashboard
│
├── auth/
│   ├── login.js                   # POST /api/auth/login
│   ├── refresh.js                 # POST /api/auth/refresh
│   └── logout.js                  # POST /api/auth/logout
│
└── shared/
    ├── database.js                # Conexión DynamoDB
    ├── auth.js                    # Validación JWT
    ├── validators.js              # Validaciones de datos
    └── utils.js                   # Utilidades comunes
```

### 🔗 Configuración de API Gateway

#### CloudFormation Template
```yaml
# template.yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31

Globals:
  Function:
    Runtime: nodejs18.x
    Timeout: 30
    Environment:
      Variables:
        DYNAMODB_TABLE_ANALISTAS: !Ref AnalistasTable
        DYNAMODB_TABLE_REGISTROS: !Ref RegistrosTable
        DYNAMODB_TABLE_SOLICITUDES: !Ref SolicitudesTable
        JWT_SECRET: !Ref JWTSecret

Resources:
  # API Gateway
  ApiGateway:
    Type: AWS::Serverless::Api
    Properties:
      StageName: prod
      Cors:
        AllowMethods: "'GET,POST,PUT,PATCH,DELETE,OPTIONS'"
        AllowHeaders: "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'"
        AllowOrigin: "'*'"
      Auth:
        DefaultAuthorizer: JWTAuthorizer
        Authorizers:
          JWTAuthorizer:
            FunctionArn: !GetAtt AuthFunction.Arn

  # Lambda Functions - Analistas
  GetAnalistasFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: lambda-functions/analistas/
      Handler: get-analistas.handler
      Events:
        GetAnalistas:
          Type: Api
          Properties:
            RestApiId: !Ref ApiGateway
            Path: /api/analistas
            Method: get

  CreateAnalistaFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: lambda-functions/analistas/
      Handler: create-analista.handler
      Events:
        CreateAnalista:
          Type: Api
          Properties:
            RestApiId: !Ref ApiGateway
            Path: /api/analistas
            Method: post

  # DynamoDB Tables
  AnalistasTable:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: horas-extra-analistas
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions:
        - AttributeName: AnalistaID
          AttributeType: S
      KeySchema:
        - AttributeName: AnalistaID
          KeyType: HASH

  RegistrosTable:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: horas-extra-registros
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions:
        - AttributeName: AnalistaID
          AttributeType: S
        - AttributeName: RegisterID
          AttributeType: S
        - AttributeName: Date
          AttributeType: S
      KeySchema:
        - AttributeName: AnalistaID
          KeyType: HASH
        - AttributeName: RegisterID
          KeyType: RANGE
      GlobalSecondaryIndexes:
        - IndexName: DateIndex
          KeySchema:
            - AttributeName: Date
              KeyType: HASH
            - AttributeName: AnalistaID
              KeyType: RANGE
          Projection:
            ProjectionType: ALL
```

### 🔐 Esquema de Autenticación

#### JWT Token Structure
```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "iaavila",              // AnalistaID
    "name": "Ian Avila",
    "role": "analista",            // analista | lider | admin
    "team": "Plataformas",
    "enterprise": "Nequi",
    "permissions": [
      "read:own_records",
      "create:own_records",
      "update:own_records"
    ],
    "iat": 1625097600,
    "exp": 1625184000
  }
}
```

#### Authorizer Lambda
```javascript
// lambda-functions/auth/authorizer.js
exports.handler = async (event) => {
  try {
    const token = event.authorizationToken.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    return {
      principalId: decoded.sub,
      policyDocument: {
        Version: '2012-10-17',
        Statement: [{
          Action: 'execute-api:Invoke',
          Effect: 'Allow',
          Resource: event.methodArn
        }]
      },
      context: {
        analistaId: decoded.sub,
        role: decoded.role,
        team: decoded.team,
        permissions: JSON.stringify(decoded.permissions)
      }
    };
  } catch (error) {
    throw new Error('Unauthorized');
  }
};
```

---

## ⚙️ CONFIGURACIÓN DE API GATEWAY {#configuracion-apigateway}

### 🌐 CORS Configuration
```yaml
Cors:
  AllowOrigin: "'https://your-frontend-domain.com'"
  AllowHeaders: "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
  AllowMethods: "'GET,POST,PUT,PATCH,DELETE,OPTIONS'"
  MaxAge: "'3600'"
```

### 🔄 Rate Limiting
```yaml
RequestValidators:
  BodyValidator:
    ValidateRequestBody: true
    ValidateRequestParameters: false

ThrottleSettings:
  BurstLimit: 100
  RateLimit: 50

UsagePlan:
  Throttle:
    BurstLimit: 1000
    RateLimit: 500
  Quota:
    Limit: 10000
    Period: DAY
```

### 📊 Monitoring y Logging
```yaml
AccessLogSetting:
  DestinationArn: !GetAtt ApiGatewayLogGroup.Arn
  Format: |
    {
      "requestId": "$context.requestId",
      "ip": "$context.identity.sourceIp",
      "caller": "$context.identity.caller",
      "user": "$context.identity.user",
      "requestTime": "$context.requestTime",
      "httpMethod": "$context.httpMethod",
      "resourcePath": "$context.resourcePath",
      "status": "$context.status",
      "protocol": "$context.protocol",
      "responseLength": "$context.responseLength"
    }

XRayTracingConfig:
  TracingEnabled: true
```

---

## 🧩 IMPLEMENTACIÓN POR COMPONENTES {#implementacion-componentes}

### 1. RequestHoursPanel

#### Cambios Necesarios:
```typescript
// ANTES: src/components/RequestHoursPanel.tsx
const [analysts, setAnalysts] = useState(mockAnalysts);

// DESPUÉS:
import { useAnalistas, useUpdateAnalista } from '../hooks/useAnalistas';

const RequestHoursPanel = () => {
  const [filters, setFilters] = useState({
    search: '',
    team: '',
    sortBy: 'Name',
    sortOrder: 'asc' as const
  });

  const { 
    data: analystsResponse, 
    isLoading, 
    error,
    refetch 
  } = useAnalistas(filters);

  const updateAnalista = useUpdateAnalista();

  const handleUpdateHours = async (analistaId: string, newHours: number) => {
    await updateAnalista.mutateAsync({
      analistaId,
      data: { Hours: newHours }
    });
  };

  // ... resto del componente
};
```

### 2. OvertimeForm

#### Cambios Necesarios:
```typescript
// ANTES: Simulación con setTimeout
const handleConfirmSubmit = async () => {
  setIsLoading(true);
  await new Promise(resolve => setTimeout(resolve, 2000));
  // ...
};

// DESPUÉS: Llamada real a API
import { useCreateRegistro } from '../hooks/useRegistros';
import { useAnalista } from '../hooks/useAnalistas';

const OvertimeForm = () => {
  const [formData, setFormData] = useState<FormData>({...});
  
  const { data: analystResponse } = useAnalista(formData.analystId);
  const createRegistro = useCreateRegistro();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createRegistro.mutateAsync({
        AnalistaID: formData.analystId,
        Date: formData.activityDate,
        StartTime: formData.startTime,
        EndTime: formData.endTime,
        Description: formData.description,
        Link: formData.url,
        Category: formData.category
      });
      
      toast.success('Registro creado exitosamente');
      resetForm();
    } catch (error) {
      toast.error('Error al crear registro');
    }
  };
};
```

### 3. CompensatoryRequestForm

#### Cambios Necesarios:
```typescript
// ANTES: Lógica de validación local
const handleSubmit = async (e: React.FormEvent) => {
  // Validación manual de horas suficientes
  if (selectedAnalyst.hours < totalHours) {
    // ...
  }
};

// DESPUÉS: Validación en backend + optimistic updates
import { useCreateSolicitud } from '../hooks/useSolicitudes';

const CompensatoryRequestForm = () => {
  const createSolicitud = useCreateSolicitud();

  const handleSubmit = async (data: SolicitudData) => {
    try {
      await createSolicitud.mutateAsync({
        AnalistaID: data.analistaId,
        authorizingLeader: data.leader,
        StartDate: data.startDate,
        EndDate: data.endDate,
        TotalHours: data.totalHours
      });
    } catch (error) {
      // El error ya se maneja en el hook
    }
  };
};
```

### 4. HistoryModal

#### Cambios Necesarios:
```typescript
// ANTES: Mock data estático
const mockRecords = [...];

// DESPUÉS: Datos dinámicos con filtros
import { useRegistros } from '../hooks/useRegistros';

const HistoryModal = ({ analistaId, isOpen, onClose }) => {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    category: '',
    state: 'Active'
  });

  const { 
    data: registrosResponse, 
    isLoading, 
    error 
  } = useRegistros(analistaId, filters);

  const records = registrosResponse?.data || [];
};
```

---

## 🚨 MANEJO DE ESTADOS Y ERRORES {#manejo-estados-errores}

### 1. Error Boundary Component

#### 📁 `src/components/ErrorBoundary.tsx` (NUEVO ARCHIVO)
```typescript
import React from 'react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent 
          error={this.state.error!} 
          resetError={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}

const DefaultErrorFallback = ({ error, resetError }: { error: Error; resetError: () => void }) => (
  <Alert variant="destructive" className="m-4">
    <AlertDescription>
      <h3>Algo salió mal</h3>
      <p>{error.message}</p>
      <Button onClick={resetError} variant="outline" className="mt-2">
        Intentar nuevamente
      </Button>
    </AlertDescription>
  </Alert>
);
```

### 2. Loading States

#### 📁 `src/components/LoadingStates.tsx` (NUEVO ARCHIVO)
```typescript
import { Skeleton } from './ui/skeleton';

export const LoadingSpinner = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

export const AnalystListSkeleton = () => (
  <div className="space-y-4">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center space-x-4 p-4 border rounded">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-[200px]" />
          <Skeleton className="h-4 w-[150px]" />
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="space-y-2">
    {[...Array(rows)].map((_, i) => (
      <div key={i} className="flex space-x-4">
        {[...Array(cols)].map((_, j) => (
          <Skeleton key={j} className="h-8 flex-1" />
        ))}
      </div>
    ))}
  </div>
);
```

### 3. Error Handling Hook

#### 📁 `src/hooks/useErrorHandler.ts` (NUEVO ARCHIVO)
```typescript
import { useCallback } from 'react';
import { toast } from 'sonner';

interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export const useErrorHandler = () => {
  const handleError = useCallback((error: any) => {
    console.error('API Error:', error);

    // Errores de red
    if (error.name === 'NetworkError' || !navigator.onLine) {
      toast.error('Sin conexión a internet');
      return;
    }

    // Errores de timeout
    if (error.name === 'TimeoutError') {
      toast.error('La solicitud tomó demasiado tiempo');
      return;
    }

    // Errores de autenticación
    if (error.status === 401) {
      toast.error('Sesión expirada. Por favor inicia sesión nuevamente');
      // Redirect to login
      window.location.href = '/login';
      return;
    }

    // Errores de autorización
    if (error.status === 403) {
      toast.error('No tienes permisos para realizar esta acción');
      return;
    }

    // Errores del servidor
    if (error.status >= 500) {
      toast.error('Error del servidor. Intenta nuevamente más tarde');
      return;
    }

    // Errores de validación
    if (error.status === 400 || error.status === 422) {
      toast.error(error.message || 'Datos inválidos');
      return;
    }

    // Error genérico
    toast.error(error.message || 'Ocurrió un error inesperado');
  }, []);

  return { handleError };
};
```

---

## 🧪 TESTING Y VALIDACIÓN {#testing-validacion}

### 1. Testing de Servicios

#### 📁 `src/services/__tests__/analistasService.test.ts` (NUEVO ARCHIVO)
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { analistasService } from '../analistasService';

// Mock del httpClient
vi.mock('../httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }
}));

describe('analistasService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should fetch analysts with correct parameters', async () => {
      const mockResponse = {
        success: true,
        data: [{ AnalistaID: 'test', Name: 'Test User' }],
        count: 1
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await analistasService.getAll({
        team: 'Plataformas',
        search: 'test'
      });

      expect(httpClient.get).toHaveBeenCalledWith(
        '/api/analistas?team=Plataformas&search=test'
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('create', () => {
    it('should create analyst with correct data', async () => {
      const createData = {
        AnalistaID: 'testuser',
        Enterprise: 'Nequi',
        Name: 'Test User',
        Team: 'Plataformas',
        Type: 'Interno'
      };

      const mockResponse = {
        success: true,
        data: { ...createData, Hours: 0 },
        message: 'Analista creado exitosamente'
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const result = await analistasService.create(createData);

      expect(httpClient.post).toHaveBeenCalledWith('/api/analistas', createData);
      expect(result).toEqual(mockResponse);
    });
  });
});
```

### 2. Testing de Hooks

#### 📁 `src/hooks/__tests__/useAnalistas.test.ts` (NUEVO ARCHIVO)
```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAnalistas } from '../useAnalistas';
import { analistasService } from '../../services/analistasService';

vi.mock('../../services/analistasService');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useAnalistas', () => {
  it('should fetch analysts successfully', async () => {
    const mockData = {
      success: true,
      data: [{ AnalistaID: 'test', Name: 'Test User' }],
      count: 1
    };

    vi.mocked(analistasService.getAll).mockResolvedValue(mockData);

    const { result } = renderHook(() => useAnalistas(), {
      wrapper: createWrapper()
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockData);
  });
});
```

### 3. Validación de Datos

#### 📁 `src/utils/validators.ts` (NUEVO ARCHIVO)
```typescript
import { z } from 'zod';

export const analistaSchema = z.object({
  AnalistaID: z.string()
    .min(3, 'ID debe tener al menos 3 caracteres')
    .max(20, 'ID no puede exceder 20 caracteres')
    .regex(/^[a-zA-Z0-9]+$/, 'ID solo puede contener letras y números'),
  
  Enterprise: z.enum(['Nequi'], {
    errorMap: () => ({ message: 'Empresa debe ser Nequi' })
  }),
  
  Name: z.string()
    .min(2, 'Nombre debe tener al menos 2 caracteres')
    .max(100, 'Nombre no puede exceder 100 caracteres')
    .regex(/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s]+$/, 'Nombre solo puede contener letras y espacios'),
  
  Team: z.enum(['Plataformas', 'DevOps', 'QA', 'Backend', 'Frontend'], {
    errorMap: () => ({ message: 'Equipo no válido' })
  }),
  
  Type: z.enum(['Interno', 'Externo'], {
    errorMap: () => ({ message: 'Tipo debe ser Interno o Externo' })
  }),
  
  Hours: z.number()
    .min(0, 'Horas no pueden ser negativas')
    .max(1000, 'Horas no pueden exceder 1000')
    .optional()
    .default(0)
});

export const registroSchema = z.object({
  AnalistaID: z.string().min(1, 'ID de analista requerido'),
  
  Date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha debe ser YYYY-MM-DD')
    .refine(date => new Date(date) <= new Date(), 'Fecha no puede ser futura'),
  
  StartTime: z.string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora debe ser HH:MM'),
  
  EndTime: z.string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de hora debe ser HH:MM'),
  
  Description: z.string()
    .min(10, 'Descripción debe tener al menos 10 caracteres')
    .max(500, 'Descripción no puede exceder 500 caracteres'),
  
  Link: z.string()
    .url('Debe ser una URL válida')
    .optional()
    .or(z.literal('')),
  
  Category: z.enum(['Soporte', 'Desarrollo', 'Testing', 'Documentación', 'Reuniones'])
}).refine(data => {
  const start = new Date(`2000-01-01T${data.StartTime}`);
  const end = new Date(`2000-01-01T${data.EndTime}`);
  return end > start;
}, {
  message: 'Hora de fin debe ser posterior a hora de inicio',
  path: ['EndTime']
});

export type AnalistaData = z.infer<typeof analistaSchema>;
export type RegistroData = z.infer<typeof registroSchema>;
```

---

## 🔗 PASOS DE IMPLEMENTACIÓN RECOMENDADOS

### Fase 1: Preparación (1-2 días)
1. ✅ Crear estructura de servicios y configuración
2. ✅ Implementar httpClient y manejo de errores
3. ✅ Configurar React Query y providers
4. ✅ Crear hooks personalizados básicos

### Fase 2: API Gateway Setup (2-3 días)
1. ✅ Configurar API Gateway en AWS
2. ✅ Crear Lambda functions básicas
3. ✅ Configurar DynamoDB con índices
4. ✅ Implementar autenticación JWT

### Fase 3: Migración por Módulos (1 semana)
1. ✅ Migrar gestión de analistas
2. ✅ Migrar registros de horas
3. ✅ Migrar solicitudes compensatorias
4. ✅ Migrar analytics y reportes

### Fase 4: Testing y Optimización (2-3 días)
1. ✅ Testing de integración
2. ✅ Optimización de performance
3. ✅ Monitoreo y logging
4. ✅ Documentación final

---

## 📚 RECURSOS ADICIONALES

- [AWS API Gateway Documentation](https://docs.aws.amazon.com/apigateway/)
- [DynamoDB Best Practices](https://docs.aws.amazon.com/dynamodb/latest/developerguide/best-practices.html)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Zod Validation Library](https://zod.dev/)

---

*Esta guía proporciona una hoja de ruta completa para migrar de datos hardcodeados a una API real de AWS. Sigue las fases secuencialmente para una implementación exitosa.*