export function validateAddressInput(body) {
  const b = body || {};
  const errors = [];
  for (const [key, max] of [['recipient',100],['phone',30],['line1',200],['city',100]]) {
    if (typeof b[key] !== 'string' || !b[key].trim() || b[key].trim().length > max) errors.push(`${key} is required and must be at most ${max} characters`);
  }
  for (const [key, max] of [['label',60],['line2',200],['instructions',500]]) {
    if (b[key] != null && (typeof b[key] !== 'string' || b[key].length > max)) errors.push(`${key} must be at most ${max} characters`);
  }
  const hasLatitude = b.latitude != null && b.latitude !== '';
  const hasLongitude = b.longitude != null && b.longitude !== '';
  if (hasLatitude !== hasLongitude || (hasLatitude && (!Number.isFinite(Number(b.latitude)) || Math.abs(Number(b.latitude)) > 90 || !Number.isFinite(Number(b.longitude)) || Math.abs(Number(b.longitude)) > 180))) errors.push('GPS coordinates must include a valid latitude and longitude');
  return errors;
}