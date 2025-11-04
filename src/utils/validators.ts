// src/utils/validators.ts
export const isValidEmail = (s: string) => /\S+@\S+\.\S+/.test(s);
export const isValidPhone = (s: string) => /^\+?[0-9]{7,15}$/.test(s);
