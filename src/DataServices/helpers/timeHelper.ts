export const calculateTimeAgo = (date: Date): object => {
  // Objeto para mantener los colores organizados
  const TIME_COLORS = {
    SECONDS: "#9E9E9E", // Gris para segundos o default
    MINUTES: "#9E9E9E", // Gris
    HOURS: "#87CEEB",   // Azul bajo (Sky Blue)
    DAYS: "#28A745",    // Verde
    WEEKS: "#FFC107",   // Amarillo
    MONTHS: "#DC3545",  // Rojo
    YEARS: "#DC3545"    // Rojo
  };

  const now = new Date();
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);
  const weeks = Math.round(days / 7);
  const months = Math.round(days / 30.44);
  const years = Math.round(days / 365.25);

  const formatResult = (value: number, unitEn: string, unitEs: string, color: string) => {
    const pluralEn = value !== 1 ? 's' : '';
    const pluralEs = value !== 1 ? (unitEs === 'mes' ? 'es' : 's') : '';

    return {
      // Invertido: 'value' en inglés, 'value_es' en español
      value: `${value} ${unitEn}${pluralEn}`,
      value_es: `${value} ${unitEs}${pluralEs}`,
      color: color
    };
  };

  if (years >= 1) return formatResult(years, 'year', 'año', TIME_COLORS.YEARS);
  if (months >= 1) return formatResult(months, 'month', 'mes', TIME_COLORS.MONTHS);
  if (weeks >= 1) return formatResult(weeks, 'week', 'semana', TIME_COLORS.WEEKS);
  if (days >= 1) return formatResult(days, 'day', 'día', TIME_COLORS.DAYS);
  if (hours >= 1) return formatResult(hours, 'hour', 'hora', TIME_COLORS.HOURS);
  if (minutes >= 1) return formatResult(minutes, 'minute', 'minuto', TIME_COLORS.MINUTES);

  // Invertido: 'value' en inglés, 'value_es' en español
  return {
    value: "a few seconds ago",
    value_es: "hace unos segundos",
    color: TIME_COLORS.SECONDS
  };
};
