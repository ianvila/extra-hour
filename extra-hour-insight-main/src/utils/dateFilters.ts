/**
 * Utilidades para calcular rangos de fechas según los filtros de tiempo
 */

export interface DateRange {
  dateFrom: string;
  dateTo: string;
}

/**
 * Calcula el rango de fechas según el filtro seleccionado
 */
export const calculateDateRange = (dateRange: string, customDateRange?: { from: Date; to: Date }): DateRange => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  switch (dateRange) {
    case 'current':
      // Mes actual: del 1 al último día del mes actual
      const firstDayCurrent = new Date(currentYear, currentMonth, 1);
      const lastDayCurrent = new Date(currentYear, currentMonth + 1, 0);
      return {
        dateFrom: formatDate(firstDayCurrent),
        dateTo: formatDate(lastDayCurrent)
      };
      
    case 'previous':
      // Mes anterior: del 1 al último día del mes anterior
      const firstDayPrevious = new Date(currentYear, currentMonth - 1, 1);
      const lastDayPrevious = new Date(currentYear, currentMonth, 0);
      return {
        dateFrom: formatDate(firstDayPrevious),
        dateTo: formatDate(lastDayPrevious)
      };
      
    case 'total':
      // Año actual: del 1 de enero al 31 de diciembre
      return {
        dateFrom: `${currentYear}-01-01`,
        dateTo: `${currentYear}-12-31`
      };
      
    case 'custom':
      // Rango personalizado
      if (customDateRange) {
        return {
          dateFrom: formatDate(customDateRange.from),
          dateTo: formatDate(customDateRange.to)
        };
      }
      // Fallback a mes actual si no hay rango personalizado
      return calculateDateRange('current');
      
    default:
      // Por defecto, mes actual
      return calculateDateRange('current');
  }
};

/**
 * Formatea una fecha a YYYY-MM-DD
 */
const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Obtiene el label del período para mostrar en la UI
 */
export const getPeriodLabel = (dateRange: string, customDateRange?: { from: Date; to: Date }): string => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  switch (dateRange) {
    case 'current':
      return now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      
    case 'previous':
      const previousMonth = new Date(currentYear, currentMonth - 1);
      return previousMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
      
    case 'total':
      return `Año ${currentYear}`;
      
    case 'custom':
      if (customDateRange) {
        const fromStr = customDateRange.from.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const toStr = customDateRange.to.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        return `${fromStr} - ${toStr}`;
      }
      return 'Rango personalizado';
      
    default:
      return now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  }
};
