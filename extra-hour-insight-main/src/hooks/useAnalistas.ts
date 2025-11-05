import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { analistasService } from '../services/analistasService';
import { toast } from 'sonner';

export const useAnalistas = (params?: any) => {
  return useQuery({
    queryKey: ['analistas', params],
    queryFn: () => analistasService.getAll(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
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