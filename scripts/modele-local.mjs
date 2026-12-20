// Télécharge le modèle du composant <ModeleLocal> dans public/modeles/ (npm run modele:telecharger).
//
// - Fichier, révision, taille et sha256 épinglés dans src/data/modele-local.ts.
// - Idempotent : un fichier déjà présent, de la bonne taille et du bon sha256, n'est pas retéléchargé.
// - Le fichier est écrit sous un nom temporaire, vérifié (taille, sha256), puis renommé : un
//   téléchargement interrompu ne laisse jamais un faux modèle sous le vrai nom.
// - Les poids ne vont JAMAIS dans le dépôt (public/modeles/*.gguf est dans .gitignore) ni dans le
//   déploiement principal (exclus de deploy.yml) : ils partent par le workflow manuel
//   .github/workflows/deployer-modele.yml, qui appelle ce script.
//
// Options :
//   --dossier <chemin>   dossier de destination (défaut : public/modeles)
//   --verifier           vérifie seulement le fichier présent (code de sortie 1 s'il manque ou est faux)
//   --supprimer          supprime le fichier téléchargé (libère le disque)
//
// Réseau : huggingface.co et son stockage (cas-bridge.xethub.hf.co, cdn-lfs…), qui répondent par
// redirection. Derrière un proxy, Node 24+ le suit avec NODE_USE_ENV_PROXY=1 (ou --use-env-proxy).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { MODELE_LOCAL, urlHuggingFace } from '../src/data/modele-local.ts';

const args = process.argv.slice(2);
const option = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const dossier = path.resolve(option('--dossier') ?? 'public/modeles');
const cible = path.join(dossier, MODELE_LOCAL.fichier);
const mo = (n) => `${(n / 1e6).toFixed(1)} Mo`;

async function sha256(fichier) {
  const h = createHash('sha256');
  await pipeline(fs.createReadStream(fichier), h);
  return h.digest('hex');
}

/** null si le fichier est conforme, sinon la raison. */
async function defaut(fichier) {
  if (!fs.existsSync(fichier)) return 'absent';
  const { size } = fs.statSync(fichier);
  if (size !== MODELE_LOCAL.taille) return `taille ${size} au lieu de ${MODELE_LOCAL.taille}`;
  const somme = await sha256(fichier);
  if (somme !== MODELE_LOCAL.sha256) return `sha256 ${somme} au lieu de ${MODELE_LOCAL.sha256}`;
  return null;
}

if (args.includes('--supprimer')) {
  fs.rmSync(cible, { force: true });
  fs.rmSync(`${cible}.partiel`, { force: true });
  console.log(`Supprimé : ${path.relative(process.cwd(), cible)}`);
  process.exit(0);
}

const present = await defaut(cible);
if (args.includes('--verifier')) {
  if (present) {
    console.error(`✗ ${MODELE_LOCAL.fichier} : ${present}`);
    process.exit(1);
  }
  console.log(`✓ ${MODELE_LOCAL.fichier} : taille et sha256 conformes`);
  process.exit(0);
}
if (!present) {
  console.log(`✓ ${path.relative(process.cwd(), cible)} déjà présent (taille et sha256 conformes), rien à faire.`);
  process.exit(0);
}
if (present !== 'absent') console.log(`Fichier présent mais non conforme (${present}) : nouveau téléchargement.`);

fs.mkdirSync(dossier, { recursive: true });
const partiel = `${cible}.partiel`;
const url = urlHuggingFace();
console.log(`Téléchargement de ${MODELE_LOCAL.nom} (${mo(MODELE_LOCAL.taille)})\n  depuis ${url}`);
const reponse = await fetch(url, { redirect: 'follow' });
if (!reponse.ok || !reponse.body) {
  console.error(`✗ HTTP ${reponse.status} ${reponse.statusText}`);
  process.exit(1);
}
let recu = 0;
let dernier = 0;
const debut = Date.now();
const flux = Readable.fromWeb(reponse.body);
flux.on('data', (morceau) => {
  recu += morceau.length;
  const pct = Math.floor((recu / MODELE_LOCAL.taille) * 100);
  if (pct >= dernier + 10) {
    dernier = pct - (pct % 10);
    console.log(`  ${dernier} % (${mo(recu)})`);
  }
});
await pipeline(flux, fs.createWriteStream(partiel));
const raison = await defaut(partiel);
if (raison) {
  fs.rmSync(partiel, { force: true });
  console.error(`✗ Fichier téléchargé refusé : ${raison}`);
  process.exit(1);
}
fs.renameSync(partiel, cible);
console.log(`✓ ${path.relative(process.cwd(), cible)} : ${mo(recu)} en ${((Date.now() - debut) / 1000).toFixed(1)} s, sha256 vérifié.`);
