import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { registrosService } from '../services/registrosService';
import { toast } from 'sonner';

export const useRegistros = (analistaId: string, params?: any) => {
  return useQuery({
    queryKey: ['registros', analistaId, params],
    queryFn: () => registrosService.getByAnalyst(analistaId, params),
    enabled: !!analistaId,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook para obtener todos los registros (para reportes)
export const useAllRegistros = (params?: any) => {
  return useQuery({
    queryKey: ['registros', 'all', params],
    queryFn: () => registrosService.getAll(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateRegistro = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registrosService.create,
    onSuccess: () => {
      // Invalidar todas las queries relacionadas con registros y analistas
      queryClient.invalidateQueries({ queryKey: ['registros'] });
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      queryClient.invalidateQueries({ queryKey: ['solicitudes'] });
      toast.success('Registro creado exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al crear registro');
    },
  });
};

export const useUpdateRegistro = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ analistaId, registroId, data }: { analistaId: string; registroId: string; data: any }) =>
      registrosService.update(analistaId, registroId, data),
    onSuccess: () => {
      // Invalidar todas las queries relacionadas para actualizar horas automáticamente
      queryClient.invalidateQueries({ queryKey: ['registros'] });
      queryClient.invalidateQueries({ queryKey: ['analistas'] });
      queryClient.invalidateQueries({ queryKey: ['solicitudes'] });
      toast.success('Registro actualizado exitosamente');
    },
    onError: (error: any) => {
      console.error('Error updating registro:', error);
      toast.error(error.message || 'Error al actualizar registro');
    },
  });
};

export const useDeleteRegistro = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ analistaId, registroId }: { analistaId: string; registroId: string }) =>
      registrosService.delete(analistaId, registroId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registros'] });
      toast.success('Registro eliminado exitosamente');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Error al eliminar registro');
    },
  });
}; 