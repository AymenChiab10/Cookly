export function scaleQuantity(quantity: number, originalServings: number, targetServings: number): number {
  if (!Number.isFinite(quantity) || quantity < 0) return 0;
  if (!Number.isInteger(originalServings) || originalServings < 1) return quantity;
  if (!Number.isInteger(targetServings) || targetServings < 1) return quantity;
  return quantity * targetServings / originalServings;
}

export function formatQuantity(quantity: number): string {
  if (quantity <= 0) return '0';
  if (quantity >= 10) return String(Math.round(quantity * 10) / 10);
  const whole = Math.floor(quantity);
  const fraction = quantity - whole;
  const fractions: Array<[number, string]> = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
  const match = fractions.find(([value]) => Math.abs(fraction - value) < 0.04);
  if (!match) return String(Math.round(quantity * 10) / 10);
  return whole ? `${whole}${match[1]}` : match[1];
}
