// Outils communs à zip-projets.mjs et check-projets.mjs : liste des projets (projets/<nom>/projet.json)
// et liste des fichiers d'un état (depart/ ou corrige/), sans dépendances ni fichiers générés.
import fs from 'node:fs';
import path from 'node:path';

export const RACINE_PROJETS = path.resolve('projets');
export const ETATS = ['depart', 'corrige'];

// Jamais dans un .zip ni dans une copie de test : dépendances, builds, bases locales, fichiers système.
const EXCLUS_DOSSIERS = new Set(['node_modules', 'dist', '.vite', 'coverage', '.astro']);
const EXCLUS_FICHIERS = [/\.db$/, /\.log$/, /^\.DS_Store$/, /^Thumbs\.db$/, /\.tsbuildinfo$/, /^\.env(\..*)?$/];

/** Projets décrits par un projet.json, triés par nom ; `filtre` restreint aux noms qui le contiennent. */
export function listerProjets(filtre = '') {
  return fs.readdirSync(RACINE_PROJETS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.includes(filtre))
    .map((d) => d.name)
    .filter((nom) => fs.existsSync(path.join(RACINE_PROJETS, nom, 'projet.json')))
    .sort()
    .map((nom) => {
      const dossier = path.join(RACINE_PROJETS, nom);
      const config = JSON.parse(fs.readFileSync(path.join(dossier, 'projet.json'), 'utf8'));
      const etats = ETATS.filter((e) => config[e] && fs.existsSync(path.join(dossier, e)));
      return { nom, dossier, config, etats };
    });
}

/** Chemins relatifs (séparateur « / »), triés, des fichiers à distribuer pour un état. */
export function listerFichiers(dossierEtat) {
  const resultat = [];
  const parcourir = (relatif) => {
    for (const entree of fs.readdirSync(path.join(dossierEtat, relatif), { withFileTypes: true })) {
      const chemin = relatif ? `${relatif}/${entree.name}` : entree.name;
      if (entree.isDirectory()) {
        if (!EXCLUS_DOSSIERS.has(entree.name)) parcourir(chemin);
      } else if (entree.isFile() && !EXCLUS_FICHIERS.some((re) => re.test(entree.name))) {
        resultat.push(chemin);
      }
    }
  };
  parcourir('');
  return resultat.sort();
}

/** Nom du dossier racine dans l'archive : celui que la page fait créer, suffixé pour le corrigé. */
export function dossierArchive({ nom, config }, etat) {
  const base = config.dossier ?? nom;
  return etat === 'depart' ? base : `${base}-corrige`;
}
