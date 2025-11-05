
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Building, Users } from 'lucide-react';

interface UserInfo {
  company: string;
  name: string;
  team: string;
}

interface UserInfoFormProps {
  analystId: string;
  onSubmit: (userInfo: UserInfo) => void;
  onCancel: () => void;
}

const UserInfoForm = ({ analystId, onSubmit, onCancel }: UserInfoFormProps) => {
  const [userInfo, setUserInfo] = useState<UserInfo>({
    company: '',
    name: '',
    team: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInfo.company && userInfo.name && userInfo.team) {
      onSubmit(userInfo);
    }
  };

  const teams = [
    'CloudNative - Plataformas',
    'CloudNative - Gobierno',
    'CloudNative - Operaciones',
    'CloudNative - AmbientesPre'
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="bg-gray-900/95 border-app-accent/20 w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <CardTitle className="text-xl text-white flex items-center justify-center space-x-2">
            <User className="h-5 w-5 text-app-accent" />
            <span>Información de Usuario</span>
          </CardTitle>
          <p className="text-gray-400 text-sm">
            ID {analystId} - Primera vez registrando horas
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white flex items-center space-x-2">
                <Building className="h-4 w-4 text-app-accent" />
                <span>Empresa *</span>
              </Label>
              <Select value={userInfo.company} onValueChange={(value) => setUserInfo({ ...userInfo, company: value })}>
                <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                  <SelectValue placeholder="Selecciona tu empresa" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  <SelectItem value="Nequi" className="text-white hover:bg-app-accent/20">
                    Nequi (Personal Interno)
                  </SelectItem>
                  <SelectItem value="Neoris" className="text-white hover:bg-app-accent/20">
                    Neoris (Personal Externo)
                  </SelectItem>
                  <SelectItem value="Seti" className="text-white hover:bg-app-accent/20">
                    Seti (Personal Externo)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" className="text-white flex items-center space-x-2">
                <User className="h-4 w-4 text-app-accent" />
                <span>Nombre Completo *</span>
              </Label>
              <Input
                id="name"
                value={userInfo.name}
                onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                placeholder="Ingresa tu nombre completo"
                className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-app-accent focus:ring-app-accent"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-white flex items-center space-x-2">
                <Users className="h-4 w-4 text-app-accent" />
                <span>Equipo *</span>
              </Label>
              <Select value={userInfo.team} onValueChange={(value) => setUserInfo({ ...userInfo, team: value })}>
                <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                  <SelectValue placeholder="Selecciona tu equipo" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {teams.map((team) => (
                    <SelectItem key={team} value={team} className="text-white hover:bg-app-accent/20">
                      {team}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1 border-gray-600 text-gray-400 hover:bg-gray-700/50"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!userInfo.company || !userInfo.name || !userInfo.team}
                className="flex-1 bg-app-accent hover:bg-app-accent-hover"
              >
                Continuar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserInfoForm;
