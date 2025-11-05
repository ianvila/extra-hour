
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from 'lucide-react';

interface HeatmapData {
  day: string;
  hour: number;
  value: number;
}

interface HeatmapChartProps {
  data: HeatmapData[];
  title: string;
}

const HeatmapChart = ({ data, title }: HeatmapChartProps) => {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  const maxValue = Math.max(...data.map(item => item.value), 1);
  
  const getValue = (day: string, hour: number) => {
    const item = data.find(d => d.day === day && d.hour === hour);
    return item ? item.value : 0;
  };
  
  const getIntensity = (value: number) => {
    if (value === 0) return 0;
    return Math.min((value / maxValue) * 0.8 + 0.2, 1);
  };

  const getColor = (value: number) => {
    const intensity = getIntensity(value);
    return `rgba(219, 0, 130, ${intensity})`;
  };

  return (
    <Card className="bg-gray-900/50 border-app-accent/20">
      <CardHeader>
        <CardTitle className="text-white flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-app-accent" />
          <span>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Legend */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Menos frecuente</span>
            <div className="flex items-center space-x-1">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((opacity) => (
                <div
                  key={opacity}
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: `rgba(219, 0, 130, ${opacity})` }}
                />
              ))}
            </div>
            <span className="text-gray-400">Más frecuente</span>
          </div>
          
          {/* Heatmap Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[600px] space-y-1">
              {/* Hours header */}
              <div className="flex">
                <div className="w-12 flex-shrink-0"></div>
                <div className="flex space-x-1">
                  {hours.map(hour => (
                    <div key={hour} className="w-5 text-xs text-gray-400 text-center">
                      {hour % 4 === 0 ? hour.toString().padStart(2, '0') : ''}
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Days with data */}
              {days.map(day => (
                <div key={day} className="flex items-center">
                  <div className="w-12 text-xs text-gray-400 flex-shrink-0">
                    {day}
                  </div>
                  <div className="flex space-x-1">
                    {hours.map(hour => {
                      const value = getValue(day, hour);
                      return (
                        <div
                          key={`${day}-${hour}`}
                          className="w-5 h-5 rounded-sm border border-gray-700 hover:border-app-accent transition-colors cursor-pointer group relative"
                          style={{ backgroundColor: getColor(value) }}
                          title={`${day} ${hour}:00 - ${value} eventos`}
                        >
                          {/* Tooltip on hover */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 border border-app-accent">
                            {day} {hour.toString().padStart(2, '0')}:00<br/>
                            {value} eventos
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Summary */}
          <div className="text-center text-sm text-gray-400 mt-4 pt-4 border-t border-gray-700">
            Total de eventos: {data.reduce((sum, item) => sum + item.value, 0)} | 
            Máximo por hora: {maxValue}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HeatmapChart;
