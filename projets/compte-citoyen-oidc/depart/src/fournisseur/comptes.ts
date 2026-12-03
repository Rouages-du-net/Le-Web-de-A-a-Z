// src/fournisseur/comptes.ts : les comptes du fournisseur d'identité de test.
// Un vrai fournisseur stocke des empreintes (scrypt, Argon2) ; ici, deux comptes fictifs suffisent.
import { scryptSync, timingSafeEqual } from 'node:crypto';

export interface Compte {
  sub: string;          // identifiant stable et opaque, jamais l'adresse électronique
  email: string;
  nom: string;
  empreinte: Buffer;
}

const SEL = 'sel-de-demonstration'; // un sel par compte en vrai
const empreinte = (motDePasse: string) => scryptSync(motDePasse, SEL, 32);

export const COMPTES: Compte[] = [
  { sub: 'c-7f3a', email: 'ines.morel@exemple.fr', nom: 'Inès Morel', empreinte: empreinte('piscine-2027') },
  { sub: 'c-91bd', email: 'yanis.roux@exemple.fr', nom: 'Yanis Roux', empreinte: empreinte('mediatheque-2027') },
];

export function verifierIdentifiants(email: string, motDePasse: string): Compte | undefined {
  const compte = COMPTES.find((c) => c.email === email);
  const calculee = empreinte(motDePasse);
  // Comparaison à temps constant, et même calcul que le compte existe ou non
  if (!compte) return undefined;
  return timingSafeEqual(compte.empreinte, calculee) ? compte : undefined;
}

export function trouverCompte(sub: string): Compte | undefined {
  return COMPTES.find((c) => c.sub === sub);
}
