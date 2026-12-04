// src/identifiant.ts : crypto.randomUUID n'existe que dans un contexte sécurisé (HTTPS ou localhost).
// Depuis une autre machine de la salle, en http://192.168…, il faut une solution de repli.
export function nouvelId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (o) => o.toString(16).padStart(2, '0')).join('');
}
