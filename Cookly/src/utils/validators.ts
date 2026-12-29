export type ValidationResult = { valid: true } | { valid: false; message: string };

export function validateEmail(value: string): ValidationResult {
  const email = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? { valid: true }
    : { valid: false, message: 'Adresse e-mail invalide.' };
}

export function validatePassword(value: string): ValidationResult {
  return value.length >= 8
    ? { valid: true }
    : { valid: false, message: 'Le mot de passe doit contenir au moins 8 caractères.' };
}

export function validateRecipeTitle(value: string): ValidationResult {
  return value.trim().length > 0
    ? { valid: true }
    : { valid: false, message: 'Le titre est obligatoire.' };
}
