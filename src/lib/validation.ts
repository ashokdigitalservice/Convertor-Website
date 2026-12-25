// Synchronized verbatim with firebase-blueprint.json constraints
export const VALIDATION = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  toolIdMaxLength: 64,
  displayNameMaxLength: 100,
  photoURLMaxLength: 500,
  shopNameMaxLength: 120,
  emailMaxLength: 180,
  phoneMaxLength: 20,
  addressMaxLength: 300,
  gstinMaxLength: 20,
  titleMaxLength: 140,
  summaryMaxLength: 240,
  noteMaxLength: 300,
  cityMaxLength: 80,
  messageMaxLength: 800,
  maxCredits: 1000000,
  maxPayloadKeys: 40,
} as const;

export function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidId(id: string): boolean {
  return id.length >= 1 && id.length <= VALIDATION.idMaxLength && VALIDATION.idPattern.test(id);
}

export function sanitizePayload(obj: Record<string, unknown>): Record<string, unknown> {
  const entries = Object.entries(obj).slice(0, VALIDATION.maxPayloadKeys);
  const clean: Record<string, unknown> = {};
  for (const [key, val] of entries) {
    if (val === undefined) continue;
    if (typeof val === 'string') {
      clean[key] = val.slice(0, 4000);
    } else if (typeof val === 'number' || typeof val === 'boolean' || val === null) {
      clean[key] = val;
    } else if (Array.isArray(val)) {
      clean[key] = val.slice(0, 30);
    } else if (typeof val === 'object') {
      clean[key] = val;
    }
  }
  return clean;
}
