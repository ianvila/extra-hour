import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { solicitudesService } from '../services/solicitudesService';
import { toast } from 'sonner';

export const useSolicitudes = (analistaId: string, params?: any) => {
  return useQuery({
    queryKey: ['solicitudes', analistaId, params],
    queryFn: () => solicitudesService.getByAnalyst(analistaId, params),
    enabled: !!analistaId,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook para obtener todas las solicitudes (para reportes)
export const useAllSolicitudes = (params?: any) => {
  return useQuery({
    queryKey: ['solicitudes', 'all', params],
    queryFn: () => solicitudesService.getAll(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateSolicitud = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: solicitudesService.create,
    onSuccess: () => {
      // Invalidar todas las queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['solicitudes'] });
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      queryClient.invalidateQueries({ queryKey: ['registros'] });
      toast.success('Solicitud creada exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al crear solicitud');
    },
  });
};

export const useUpdateSolicitud = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ analistaId, requestId, data }: { analistaId: string; requestId: string; data: any }) =>
      solicitudesService.update(analistaId, requestId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitudes'] });
      toast.success('Solicitud actualizada exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al actualizar solicitud');
    },
  });
};

export const useDeleteSolicitud = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ analistaId, requestId, reason }: { analistaId: string; requestId: string; reason?: string }) =>
      solicitudesService.delete(analistaId, requestId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitudes'] });
      toast.success('Solicitud eliminada exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al eliminar solicitud');
    },
  });
}; 