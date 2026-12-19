export function formatPrice(value) {
  const num = Math.floor(Number(value) || 0);
  return num.toLocaleString("es-CO", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
