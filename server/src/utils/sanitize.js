/**
 * Input sanitization helpers to guard against NoSQL operator injection,
 * unsafe regex queries, and prototype pollution.
 */

export function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor') {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

export function pickAllowedFields(source, allowedKeys) {
  const safeSource = sanitizeValue(source || {});
  const out = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(safeSource, key) && safeSource[key] !== undefined) {
      out[key] = safeSource[key];
    }
  }
  return out;
}

export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function sanitizeStringArray(arr, maxItems = 25, maxLength = 40) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxLength);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= maxItems) break;
  }
  return result;
}
