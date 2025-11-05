
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Clock } from 'lucide-react';

interface RankingData {
  name: string;
  hours: number;
  team: string;
  type: string;
}

interface RankingChartProps {
  data: RankingData[];
  title: string;
}

const RankingChart = ({ data, title }: RankingChartProps) => {
  const maxHours = Math.max(...data.map(item => item.hours));
  
  const getPositionNumber = (index: number) => {
    return (
      <span className="w-5 h-5 flex items-center justify-center text-gray-400 font-bold text-sm">
        #{index + 1}
      </span>
    );
  };

  const getTeamColor = (team: string) => {
    const teamColors: { [key: string]: string } = {
      'CloudNative - Plataformas': '#db0082',
      'CloudNative - Gobierno': '#8b5cf6', 
      'CloudNative - Operaciones': '#06b6d4',
      'CloudNative - AmbientesPre': '#10b981'
    };
    return teamColors[team] || '#6b7280';
  };

  return (
    <Card className="bg-gray-900/50 border-app-accent/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-app-accent" />
          <span>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-3">
          {data.map((person, index) => {
            const percentage = maxHours > 0 ? (person.hours / maxHours) * 100 : 0;
            const teamColor = getTeamColor(person.team);
            
            return (
              <div 
                key={person.name}
                className="group relative bg-gray-800/30 hover:bg-gray-800/50 rounded-lg p-4 transition-all duration-200 border border-transparent hover:border-app-accent/30"
              >
                {/* Background bar */}
                <div 
                  className="absolute inset-0 rounded-lg opacity-10 transition-opacity duration-200 group-hover:opacity-20"
                  style={{ 
                    background: `linear-gradient(to right, ${teamColor} 0%, ${teamColor} ${percentage}%, transparent ${percentage}%)` 
                  }}
                />
                
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Position */}
                    <div className="flex-shrink-0">
                      {getPositionNumber(index)}
                    </div>
                    
                    {/* Person info */}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-white font-medium text-sm truncate">
                        {person.name}
                      </h3>
                      <p className="text-xs text-gray-400 truncate">
                        {person.team.replace('CloudNative - ', '')}
                      </p>
                    </div>
                  </div>
                  
                  {/* Hours */}
                  <div className="flex-shrink-0 flex items-center space-x-2">
                    <div className="text-right">
                      <div className="flex items-center space-x-1 text-app-accent">
                        <Clock className="h-4 w-4" />
                        <span className="font-bold text-lg">{Number(person.hours || 0).toFixed(2)}</span>
                        <span className="text-sm">h</span>
                      </div>
                      {/* Porcentaje removido */}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {data.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay datos disponibles para el filtro seleccionado</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RankingChart;
