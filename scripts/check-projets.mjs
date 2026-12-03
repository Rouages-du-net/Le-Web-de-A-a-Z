// Vérifie les projets de départ et leurs corrigés (projets/<nom>/, décrits par projet.json) :
//   1. chaque extrait déclaré correspond encore au bloc de code de la page du livre
//      (mode « egal » : identique ; mode « lignes » : les lignes du bloc apparaissent dans
//      l'ordre dans le fichier, qui peut en contenir d'autres, comme la suite d'un exercice ;
//      les lignes de pur commentaire et celles listées dans « ignorer » ne comptent pas) ;
//   2. chaque état (depart, corrige) est copié tel qu'il sera archivé (sans node_modules ni
//      fichiers générés) dans un dossier temporaire, installé (npm ci) et testé (tsc, tests,
//      build), comme le ferait un étudiant qui vient de télécharger le .zip ;
//   3. si projet.json déclare un script « navigateur », il est lancé avec Chromium (Playwright).
// Usage : npm run check:projets [-- filtre-de-nom]
// Variable PW_CHROMIUM : chemin d'un Chromium déjà installé (facultatif).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listerFichiers, listerProjets } from './lib-projets.mjs';

const filtre = process.argv[2] ?? '';
const projets = listerProjets(filtre);
const echecs = [];

/** Blocs de code clôturés d'une page MDX, désindentés (blocs dans <details>, listes…). */
function blocsDeCode(fichierMdx) {
  const lignes = fs.readFileSync(fichierMdx, 'utf8').split('\n');
  const blocs = [];
  for (let i = 0; i < lignes.length; i++) {
    const ouverture = lignes[i].match(/^(\s*)```(\w*)/);
    if (!ouverture) continue;
    const [, retrait, langage] = ouverture;
    const contenu = [];
    for (i++; i < lignes.length && !/^\s*```\s*$/.test(lignes[i]); i++) {
      contenu.push(lignes[i].startsWith(retrait) ? lignes[i].slice(retrait.length) : lignes[i].trimStart());
    }
    blocs.push({ langage, texte: contenu.join('\n') });
  }
  return blocs;
}

function verifierExtrait(projet, extrait) {
  const page = path.resolve(extrait.page);
  if (!fs.existsSync(page)) return `page introuvable : ${extrait.page}`;
  const bloc = blocsDeCode(page).find((b) => b.langage === extrait.langage && b.texte.includes(extrait.contient));
  if (!bloc) return `aucun bloc ${extrait.langage} contenant « ${extrait.contient} » dans ${extrait.page}`;
  const fichier = path.join(projet.dossier, extrait.fichier);
  if (!fs.existsSync(fichier)) return `fichier introuvable : ${extrait.fichier}`;
  const texte = fs.readFileSync(fichier, 'utf8');
  if ((extrait.mode ?? 'egal') === 'egal') {
    return texte.trimEnd() === bloc.texte.trimEnd() ? null : `${extrait.fichier} diffère du bloc de ${extrait.page}`;
  }
  // mode « lignes » : sous-suite des lignes non vides, indentation et commentaires seuls ignorés
  const ignorer = new Set((extrait.ignorer ?? []).map((l) => l.trim()));
  const commentaire = /^(\/\/|--|\/\*.*\*\/$)/;
  const lignesFichier = texte.split('\n').map((l) => l.trim());
  let position = 0;
  for (const ligne of bloc.texte.split('\n').map((l) => l.trim()).filter((l) => l && !commentaire.test(l) && !ignorer.has(l))) {
    const trouve = lignesFichier.indexOf(ligne, position);
    if (trouve === -1) return `${extrait.fichier} : ligne du bloc de ${extrait.page} absente ou déplacée :\n      ${ligne}`;
    position = trouve + 1;
  }
  return null;
}

function lancer(commande, cwd, titre) {
  const debut = Date.now();
  try {
    execSync(commande, { cwd, stdio: 'pipe', encoding: 'utf8', env: { ...process.env, CI: 'true', npm_config_audit: 'false', npm_config_fund: 'false' } });
    console.log(`    ✓ ${titre} (${((Date.now() - debut) / 1000).toFixed(1)} s)`);
    return true;
  } catch (erreur) {
    console.log(`    ✗ ${titre}`);
    console.log(`${erreur.stdout ?? ''}${erreur.stderr ?? ''}`.trim().split('\n').slice(-40).map((l) => `      ${l}`).join('\n'));
    return false;
  }
}

if (!projets.length) {
  console.error(`Aucun projet${filtre ? ` correspondant à « ${filtre} »` : ''} dans projets/.`);
  process.exit(1);
}

for (const projet of projets) {
  console.log(`\n${projet.nom} — ${projet.config.titre}`);

  const extraits = projet.config.extraits ?? [];
  const erreursExtraits = extraits.map((e) => verifierExtrait(projet, e)).filter(Boolean);
  for (const erreur of erreursExtraits) {
    console.log(`    ✗ cohérence avec le livre : ${erreur}`);
    echecs.push(`${projet.nom} : ${erreur.split('\n')[0]}`);
  }
  if (extraits.length && !erreursExtraits.length) console.log(`    ✓ ${extraits.length} extrait(s) identiques aux pages du livre`);

  for (const etat of projet.etats) {
    const { installation, tests = [] } = projet.config[etat];
    console.log(`  ${etat}/`);
    const copie = fs.mkdtempSync(path.join(os.tmpdir(), `projet-${projet.nom}-${etat}-`));
    for (const f of listerFichiers(path.join(projet.dossier, etat))) {
      fs.mkdirSync(path.dirname(path.join(copie, f)), { recursive: true });
      fs.copyFileSync(path.join(projet.dossier, etat, f), path.join(copie, f));
    }
    let ok = true;
    if (installation) {
      if (installation.startsWith('npm ci') && !fs.existsSync(path.join(copie, 'package-lock.json'))) {
        console.log('    ✗ package-lock.json manquant : npm ci impossible');
        ok = false;
      } else {
        ok = lancer(installation, copie, installation);
      }
    }
    for (const commande of tests) {
      if (!ok) break;
      ok = lancer(commande, copie, commande);
    }
    if (ok && projet.config.navigateur) {
      const script = path.join(projet.dossier, projet.config.navigateur);
      ok = lancer(`node "${script}" "${copie}" ${etat}`, process.cwd(), `${projet.config.navigateur} (Chromium)`);
    }
    if (!ok) echecs.push(`${projet.nom}/${etat}`);
    fs.rmSync(copie, { recursive: true, force: true });
  }
}

if (echecs.length) {
  console.error(`\n✗ ${echecs.length} échec(s) :\n${echecs.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`\n✓ ${projets.length} projet(s) vérifié(s).`);
