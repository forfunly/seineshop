export const PACKAGING_KEY = 'Packaging request';
export const PACKAGING_VALUE = 'Remove Seine Shop logo from the package (subject to confirmation)';
export const REVIEW_ERROR = 'We could not save your order information. Check the details and try again.';

/** Use only published specification values; unknown weights remain unknown. */
export function reviewWeights(merchandise) {
  let specs;
  try {
    specs = JSON.parse(merchandise.technicalSpecifications?.value || merchandise.product?.technicalSpecifications?.value || 'null');
  } catch { return {gross: null, volume: null}; }
  const number = (value) => {
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    const match = String(value).trim().match(/^(\d+(?:\.\d+)?)\s*(?:kg)?$/i);
    return match && Number(match[1]) > 0 ? Number(match[1]) : null;
  };
  return {
    gross: number(specs?.package_gross_weight_kg ?? specs?.attributes?.['Gross Weight']),
    volume: number(specs?.attributes?.['Volume Weight']),
  };
}
export function totalReviewWeights(lines) {
  return ['gross', 'volume'].map((key) => lines.every((line) => reviewWeights(line.merchandise)[key] !== null)
    ? lines.reduce((total, line) => total + reviewWeights(line.merchandise)[key] * line.quantity, 0).toFixed(3)
    : null);
}
