// Archive les projets de départ et leurs corrigés (projets/<nom>/depart et corrige) en .zip,
// téléchargeables depuis les pages du livre. À lancer après `npm run build` (CI et déploiement) :
//   npm run zip
// Sortie : dist/telechargements/projets/<nom>-depart.zip et <nom>-corrige.zip.
// Ni node_modules, ni dist, ni base SQLite locale (voir lib-projets.mjs).
//
// Format ZIP écrit ici (méthode « deflate », zlib de Node) plutôt qu'avec l'outil `zip` ou une
// dépendance : rien à installer (Linux, macOS, Windows), et des archives identiques octet pour
// octet tant que les fichiers ne changent pas (date fixe, ordre trié), si bien que l'envoi FTP,
// qui ne renvoie que les fichiers modifiés, ne les renvoie pas à chaque déploiement.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { dossierArchive, listerFichiers, listerProjets } from './lib-projets.mjs';
import { DIST } from './lib-serveur.mjs';

// Variable DIST : build dans un autre dossier (ex. l'édition PN 2022, voir lib-serveur.mjs)
const sortie = path.join(DIST, 'telechargements', 'projets');

// Date fixe des entrées (format MS-DOS) : 1er janvier 2026, 00:00
const DATE_DOS = ((2026 - 1980) << 9) | (1 << 5) | 1;
const HEURE_DOS = 0;

/** Construit une archive ZIP (entrées { nom, contenu: Buffer }) en mémoire. */
function creerZip(entrees) {
  const locaux = [];
  const centraux = [];
  let decalage = 0;
  for (const { nom, contenu } of entrees) {
    const nomOctets = Buffer.from(nom, 'utf8');
    const compresse = zlib.deflateRawSync(contenu, { level: 9 });
    const crc = zlib.crc32(contenu);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); // signature d'en-tête local
    local.writeUInt16LE(20, 4);         // version nécessaire : 2.0
    local.writeUInt16LE(0x0800, 6);     // drapeau : noms en UTF-8
    local.writeUInt16LE(8, 8);          // méthode : deflate
    local.writeUInt16LE(HEURE_DOS, 10);
    local.writeUInt16LE(DATE_DOS, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compresse.length, 18);
    local.writeUInt32LE(contenu.length, 22);
    local.writeUInt16LE(nomOctets.length, 26);
    local.writeUInt16LE(0, 28);
    locaux.push(local, nomOctets, compresse);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); // signature d'entrée du répertoire central
    central.writeUInt16LE(0x031e, 4);     // créé sous Unix, ZIP 3.0 (droits dans les attributs externes)
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(HEURE_DOS, 12);
    central.writeUInt16LE(DATE_DOS, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compresse.length, 20);
    central.writeUInt32LE(contenu.length, 24);
    central.writeUInt16LE(nomOctets.length, 28);
    // extra, commentaire, disque, attributs internes : 0
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // fichier ordinaire, rw-r--r--
    central.writeUInt32LE(decalage, 42);
    centraux.push(central, nomOctets);

    decalage += local.length + nomOctets.length + compresse.length;
  }
  const repertoire = Buffer.concat(centraux);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0); // fin du répertoire central
  fin.writeUInt16LE(entrees.length, 8);
  fin.writeUInt16LE(entrees.length, 10);
  fin.writeUInt32LE(repertoire.length, 12);
  fin.writeUInt32LE(decalage, 16);
  return Buffer.concat([...locaux, repertoire, fin]);
}

fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(sortie, { recursive: true });

for (const projet of listerProjets()) {
  for (const etat of projet.etats) {
    const dossierEtat = path.join(projet.dossier, etat);
    const racine = dossierArchive(projet, etat);
    const fichiers = listerFichiers(dossierEtat);
    const zip = creerZip(fichiers.map((f) => ({
      nom: `${racine}/${f}`,
      contenu: fs.readFileSync(path.join(dossierEtat, f)),
    })));
    const nomZip = `${projet.nom}-${etat}.zip`;
    fs.writeFileSync(path.join(sortie, nomZip), zip);
    console.log(`✓ telechargements/projets/${nomZip}  (${fichiers.length} fichiers, ${(zip.length / 1024).toFixed(1)} Ko)`);
  }
}
