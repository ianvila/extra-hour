
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from 'lucide-react';

interface ArchiveConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  activityData: {
    fecha: string;
    categoria: string;
    descripcion: string;
  } | null;
}

const ArchiveConfirmationModal = ({ isOpen, onClose, onConfirm, activityData }: ArchiveConfirmationModalProps) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleReasonChange = (value: string) => {
    setReason(value);
    setError(''); // Limpiar error cuando el usuario escriba
  };

  const handleConfirm = () => {
    const trimmedReason = reason.trim();
    if (trimmedReason.length < 5) {
      setError('La razón debe tener al menos 5 caracteres');
      return;
    }
    onConfirm(trimmedReason);
    setReason('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setReason('');
    setError('');
    onClose();
  };

  if (!activityData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-app-accent/20 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-3 text-xl text-red-400">
            <AlertTriangle className="h-6 w-6" />
            <span>Archivar Registro</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg">
            <p className="text-red-300 text-sm mb-2">
              <strong>¡Advertencia!</strong> Está a punto de archivar el siguiente registro:
            </p>
            <div className="text-gray-300 text-sm space-y-1">
              <p><strong>Fecha:</strong> {activityData.fecha}</p>
              <p><strong>Categoría:</strong> {activityData.categoria}</p>
              <p><strong>Descripción:</strong> {activityData.descripcion}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-white">
              Justificación del archivo <span className="text-red-400">*</span>
              <span className="text-gray-400 text-sm ml-2">(mínimo 5 caracteres)</span>
            </Label>
            <Textarea
              id="reason"
              placeholder="Ingrese la razón por la cual está archivando este registro..."
              value={reason}
              onChange={(e) => handleReasonChange(e.target.value)}
              className={`bg-gray-800 border-gray-600 text-white placeholder-gray-400 min-h-[100px] ${
                error ? 'border-red-500 focus:border-red-500' : ''
              }`}
            />
            {error && (
              <p className="text-red-400 text-sm flex items-center space-x-1">
                <span>⚠️</span>
                <span>{error}</span>
              </p>
            )}
            <p className="text-gray-400 text-xs">
              Caracteres: {reason.length}/5 mínimo
            </p>
          </div>

          <div className="text-yellow-400 text-sm bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg">
            <strong>Nota:</strong> Los registros archivados no contarán para el total de horas, pero permanecerán visibles en el historial.
          </div>
        </div>

        <DialogFooter className="space-x-2">
          <Button 
            variant="outline" 
            onClick={handleClose}
            className="border-gray-600 text-gray-300 hover:bg-gray-800"
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleConfirm}
            disabled={!reason.trim() || reason.trim().length < 5}
            className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Archivar Registro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ArchiveConfirmationModal;
