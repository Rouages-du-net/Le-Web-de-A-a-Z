// serveur/validation.ts : un message reçu est une entrée utilisateur ; on vérifie tout
import type { Colonne, MessageClient } from '../src/protocole.ts';

const COLONNES_VALIDES = new Set<string>(['a-faire', 'en-cours', 'fait']);
const ID = /^[A-Za-z0-9-]{1,64}$/;

type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => typeof v === 'object' && v !== null && !Array.isArray(v);
const estTexte = (v: unknown, min: number, max: number): v is string =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const estId = (v: unknown): v is string => typeof v === 'string' && ID.test(v);
const estVersion = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1;
const estColonne = (v: unknown): v is Colonne => typeof v === 'string' && COLONNES_VALIDES.has(v);

/** Renvoie le message s'il respecte le protocole, null sinon. */
export function lireMessage(texte: string): MessageClient | null {
  let m: unknown;
  try {
    m = JSON.parse(texte);
  } catch {
    return null;
  }
  if (!estObjet(m)) return null;
  switch (m.type) {
    case 'bonjour':
      if (!estTexte(m.nom, 1, 30)) return null;
      if (m.depuis !== null && !(Number.isInteger(m.depuis) && (m.depuis as number) >= 0)) return null;
      return { type: 'bonjour', nom: m.nom.trim(), depuis: m.depuis as number | null };
    case 'edition':
      if (m.id !== null && !estId(m.id)) return null;
      return { type: 'edition', id: m.id };
    case 'creer': {
      const c = m.carte;
      if (!estId(m.requete) || !estObjet(c) || !estId(c.id) || !estTexte(c.titre, 1, 120) || !estColonne(c.colonne)) return null;
      return { type: 'creer', requete: m.requete, carte: { id: c.id, titre: c.titre.trim(), colonne: c.colonne } };
    }
    case 'modifier': {
      const ch = m.changements;
      if (!estId(m.requete) || !estId(m.id) || !estVersion(m.version) || !estObjet(ch)) return null;
      const changements: { titre?: string; colonne?: Colonne } = {};
      if (ch.titre !== undefined) {
        if (!estTexte(ch.titre, 1, 120)) return null;
        changements.titre = ch.titre.trim();
      }
      if (ch.colonne !== undefined) {
        if (!estColonne(ch.colonne)) return null;
        changements.colonne = ch.colonne;
      }
      if (Object.keys(changements).length === 0) return null;
      return { type: 'modifier', requete: m.requete, id: m.id, version: m.version, changements };
    }
    case 'supprimer':
      if (!estId(m.requete) || !estId(m.id) || !estVersion(m.version)) return null;
      return { type: 'supprimer', requete: m.requete, id: m.id, version: m.version };
    default:
      return null;
  }
}
