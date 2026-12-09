// Numeri italiani sempre con il punto delle migliaia (Intl lo toglie sotto le 10.000 senza "always")
export function formatNumber(value: number, decimals = 0) {
  return new Intl.NumberFormat("it-IT", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: "always",
  }).format(value);
}
