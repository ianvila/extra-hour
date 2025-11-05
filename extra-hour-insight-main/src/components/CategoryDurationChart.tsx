
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock } from 'lucide-react';

interface CategoryData {
  category: string;
  averageDuration: number;
  totalEvents: number;
}

interface CategoryDurationChartProps {
  data: CategoryData[];
  title: string;
}

const CategoryDurationChart = ({ data, title }: CategoryDurationChartProps) => {
  const formatDuration = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)}min`;
    }
    return `${Number(hours || 0).toFixed(2)}h`;
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'PP - TI': '#06b6d4',
      'Stand by (ASD calls)': '#db0082',
      'Mesas Especiales': '#ef4444',
      'Opsgenie - JSM': '#10b981',
      // Mantener compatibilidad con categorías anteriores
      'Stand by': '#06b6d4',
      'Pasos a Producción': '#db0082',
      'Soporte Urgente': '#ef4444',
      'Mantenimiento': '#10b981',
      'Desarrollo': '#8b5cf6'
    };
    return colors[category] || '#6b7280';
  };

  // Preparar datos para la gráfica con colores
  const chartData = data.map(item => ({
    ...item,
    color: getCategoryColor(item.category)
  }));

  return (
    <Card className="bg-gray-900/50 border-app-accent/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Clock className="h-5 w-5 text-app-accent" />
          <span>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Chart */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={chartData} 
                margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="category" 
                  stroke="#9ca3af"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9ca3af"
                  tickFormatter={formatDuration}
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #db0082',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: number) => [
                    formatDuration(value),
                    'Duración promedio'
                  ]}
                  labelFormatter={(label) => `Categoría: ${label}`}
                />
                <Bar 
                  dataKey="averageDuration" 
                  radius={[4, 4, 0, 0]}
                  fill="#db0082"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Summary Table */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm border-b border-gray-700 pb-2">
              Resumen por Categoría
            </h4>
            <div className="space-y-2">
              {data
                .sort((a, b) => b.averageDuration - a.averageDuration)
                .map((item) => (
                <div 
                  key={item.category}
                  className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getCategoryColor(item.category) }}
                    />
                    <span className="text-white text-sm font-medium">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="text-gray-400">
                      {item.totalEvents} eventos
                    </div>
                    <div className="text-app-accent font-bold min-w-[60px] text-right">
                      {formatDuration(item.averageDuration)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats summary */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-700">
            <div className="text-center">
                  <div className="text-2xl font-bold text-app-accent">
                {data.reduce((sum, item) => sum + item.totalEvents, 0)}
              </div>
              <div className="text-xs text-gray-400">Total eventos</div>
            </div>
            <div className="text-center">
                  <div className="text-2xl font-bold text-app-accent">
                {formatDuration(
                  Number((data.reduce((sum, item) => sum + item.averageDuration, 0) / (data.length || 1)).toFixed(2))
                )}
              </div>
              <div className="text-xs text-gray-400">Promedio general</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CategoryDurationChart;
