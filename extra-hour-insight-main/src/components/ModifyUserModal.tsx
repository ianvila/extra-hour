
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { User, Building, Users, Trash2, Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useUpdateAnalista, useDeleteAnalista } from '../hooks/useAnalistas';

interface ModifyUserModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
  onUserUpdated: (updatedUser: any) => void;
  onUserDeleted: (userId: string) => void;
}

const ModifyUserModal = ({ user, isOpen, onClose, onUserUpdated, onUserDeleted }: ModifyUserModalProps) => {
  const [formData, setFormData] = useState({
    name: '',
    team: '',
    empresa: ''
  });
  const { toast } = useToast();
  const updateAnalista = useUpdateAnalista();
  const deleteAnalista = useDeleteAnalista();

  const teams = [
    'CloudNative - Plataformas',
    'CloudNative - Gobierno', 
    'CloudNative - Operaciones',
    'CloudNative - AmbientesPre'
  ];

  const companies = [
    'Neoris',
    'Seti'
  ];

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        team: user.team || '',
        empresa: user.empresa || ''
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      // Preparar los datos para enviar a la API
      const updateData: any = {};
      
      // Solo incluir los campos que han cambiado
      if (formData.name !== user.name) {
        updateData.Name = formData.name;
      }
      if (formData.team !== user.team) {
        updateData.Team = formData.team;
      }
      if (user.type === 'external' && formData.empresa !== user.empresa) {
        updateData.Enterprise = formData.empresa;
      }

      // Si no hay cambios, no hacer nada
      if (Object.keys(updateData).length === 0) {
        toast({
          title: "Sin cambios",
          description: "No se detectaron cambios para actualizar.",
          variant: "default"
        });
        return;
      }

      // Llamar a la API para actualizar el analista
      await updateAnalista.mutateAsync({
        analistaId: user.id,
        data: updateData
      });

      // Actualizar el estado local
      const updatedUser = {
        ...user,
        ...formData
      };
      
      onUserUpdated(updatedUser);
      onClose();
    } catch (error: any) {
      console.error('Error actualizando analista:', error);
      toast({
        title: "Error",
        description: error.message || "Error al actualizar el usuario.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAnalista.mutateAsync({
        analistaId: user.id,
        reason: 'Eliminado desde panel de reportes'
      });
      
      onUserDeleted(user.id);
      onClose();
    } catch (error: any) {
      console.error('Error eliminando analista:', error);
      toast({
        title: "Error",
        description: error.message || "Error al eliminar el usuario.",
        variant: "destructive",
      });
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-app-accent/20 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3 text-xl">
            <div className="bg-app-accent/20 p-2 rounded-lg">
              <User className="h-5 w-5 text-app-accent" />
            </div>
            <span>Modificar Usuario</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">Nombre</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="bg-gray-800 border-gray-600 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="team" className="text-white flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Equipo</span>
            </Label>
            <Select value={formData.team} onValueChange={(value) => setFormData({...formData, team: value})}>
              <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                <SelectValue placeholder="Seleccionar equipo" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-600">
                {teams.map((team) => (
                  <SelectItem key={team} value={team} className="text-white hover:bg-gray-700">
                    {team}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {user.type === 'external' && (
            <div className="space-y-2">
              <Label htmlFor="empresa" className="text-white flex items-center space-x-2">
                <Building className="h-4 w-4" />
                <span>Empresa</span>
              </Label>
              <Select value={formData.empresa} onValueChange={(value) => setFormData({...formData, empresa: value})}>
                <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                  <SelectValue placeholder="Seleccionar empresa" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {companies.map((company) => (
                    <SelectItem key={company} value={company} className="text-white hover:bg-gray-700">
                      {company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="pt-4 border-t border-gray-700">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full flex items-center space-x-2">
                  <Trash2 className="h-4 w-4" />
                  <span>Eliminar Usuario</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-gray-900 border-red-500/20">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-red-400">¿Eliminar usuario?</AlertDialogTitle>
                  <AlertDialogDescription className="text-gray-300">
                    Esta acción no se puede deshacer. Se eliminará permanentemente el usuario "{user.name}" y todos sus registros.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-gray-800 border-gray-600 text-white hover:bg-gray-700">
                    Cancelar
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    disabled={deleteAnalista.isPending}
                    className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
                  >
                    {deleteAnalista.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Eliminando...
                      </>
                    ) : (
                      'Eliminar'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <DialogFooter className="space-x-2">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            disabled={updateAnalista.isPending}
            className="bg-app-accent hover:bg-app-accent/80 text-white disabled:opacity-50"
          >
            {updateAnalista.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              'Guardar Cambios'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModifyUserModal;
