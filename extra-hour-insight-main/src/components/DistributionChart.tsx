
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users } from 'lucide-react';

interface DistributionData {
  type: string;
  hours: number;
  count: number;
  percentage: number;
}

interface DistributionChartProps {
  data: DistributionData[];
  title: string;
}

const DistributionChart = ({ data, title }: DistributionChartProps) => {
  const colors = {
    'Personal Interno': '#db0082',
    'Personal Externo': '#06b6d4'
  };

  const totalHours = Number(data.reduce((sum, item) => sum + item.hours, 0).toFixed(2));
  const totalCount = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="bg-gray-900/50 border-app-accent/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Users className="h-5 w-5 text-app-accent" />
          <span>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Gráfica de barras */}
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="type" 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #db0082',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: number, name: string) => [
                    `${Number(value || 0).toFixed(2)}h`,
                    name === 'hours' ? 'Total Horas' : 'Personas'
                  ]}
                />
                <Bar 
                  dataKey="hours" 
                  fill="#db0082"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfica circular */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-48">
              <h4 className="text-white font-semibold text-sm mb-3">Distribución por Horas</h4>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="hours"
                    label={({ value, percentage }) => `${Number(percentage || 0).toFixed(2)}%`}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[entry.type as keyof typeof colors]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #db0082',
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                    formatter={(value: number) => [`${Number(value || 0).toFixed(2)}h`, 'Horas']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Resumen estadístico */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-sm">Resumen Estadístico</h4>
              {data.map((item) => (
                <div 
                  key={item.type}
                  className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: colors[item.type as keyof typeof colors] }}
                    />
                    <span className="text-white text-sm font-medium">
                      {item.type}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-app-accent font-bold text-sm">
                      {Number(item.hours || 0).toFixed(2)}h ({Number(item.percentage || 0).toFixed(2)}%)
                    </div>
                    <div className="text-gray-400 text-xs">
                      {item.count} personas
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Métricas clave */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-700">
            <div className="text-center">
              <div className="text-xl font-bold text-app-accent">
                {Number(totalHours).toFixed(2)}h
              </div>
              <div className="text-xs text-gray-400">Total Horas</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-app-accent">
                {totalCount}
              </div>
              <div className="text-xs text-gray-400">Total Personas</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-app-accent">
                {totalCount > 0 ? (totalHours / totalCount).toFixed(2) : 0}h
              </div>
              <div className="text-xs text-gray-400">Promedio por Persona</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DistributionChart;
