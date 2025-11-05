
console.log('Loading Index.tsx');
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, BarChart3, Users, TrendingUp, FileText } from 'lucide-react';
import OvertimeForm from '@/components/OvertimeForm';
import ReportsPanel from '@/components/ReportsPanel';
import ChartsPanel from '@/components/ChartsPanel';
import RequestHoursPanel from '@/components/RequestHoursPanel';

console.log('Index component imported successfully');

const Index = () => {
  console.log('Index component rendering');
  const [activeTab, setActiveTab] = useState('register');

  return (
    <div className="min-h-screen bg-app-dark text-white">
      {/* Header */}
      <header className="bg-app-dark border-b border-app-accent/20 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="bg-app-accent/20 p-2 rounded-lg">
              <Clock className="h-6 w-6 text-app-accent" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Sistema de Horas Extras</h1>
              <p className="text-gray-400 text-sm">Registro y gestión de tiempo adicional</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Navigation Tabs */}
          <TabsList className="grid w-full grid-cols-4 bg-app-dark border border-app-accent/20 rounded-lg p-1 mb-8">
            <TabsTrigger 
              value="register" 
              className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400 hover:text-white transition-colors"
            >
              <Clock className="h-4 w-4" />
              <span>Registrar Horas</span>
            </TabsTrigger>
            <TabsTrigger 
              value="reports" 
              className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400 hover:text-white transition-colors"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Reportes</span>
            </TabsTrigger>
            <TabsTrigger 
              value="charts" 
              className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400 hover:text-white transition-colors"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Gráficas</span>
            </TabsTrigger>
            <TabsTrigger 
              value="request" 
              className="flex items-center space-x-2 data-[state=active]:bg-app-accent data-[state=active]:text-white text-gray-400 hover:text-white transition-colors"
            >
              <FileText className="h-4 w-4" />
              <span>Solicitar Horas</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Contents */}
          <TabsContent value="register" className="animate-fade-in">
            <OvertimeForm />
          </TabsContent>

          <TabsContent value="reports" className="animate-fade-in">
            <ReportsPanel />
          </TabsContent>

          <TabsContent value="charts" className="animate-fade-in">
            <ChartsPanel />
          </TabsContent>

          <TabsContent value="request" className="animate-fade-in">
            <RequestHoursPanel />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

console.log('Index component defined');
export default Index;
