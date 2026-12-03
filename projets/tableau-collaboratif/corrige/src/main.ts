// src/main.ts : brancher le tableau, la connexion et la vue
import './styles.css';
import { Tableau } from './etat.ts';
import { Connexion, type EtatConnexion } from './connexion.ts';
import { monterVue } from './vue.ts';
import { nouvelId } from './identifiant.ts';
import type { Colonne } from './protocole.ts';

const accueil = document.querySelector<HTMLFormElement>('#accueil')!;
const application = document.querySelector<HTMLElement>('#application')!;
const statut = document.querySelector<HTMLElement>('#statut')!;
const annonces = document.querySelector<HTMLElement>('#annonces')!;
const presents = document.querySelector<HTMLUListElement>('#presents')!;
const ajout = document.querySelector<HTMLFormElement>('#ajout')!;
const reessayer = document.querySelector<HTMLButtonElement>('#reessayer')!;

const TEXTES: Record<EtatConnexion, string> = {
  connexion: 'Connexion…',
  synchronisation: 'Synchronisation…',
  'en-ligne': 'En ligne',
  'hors-ligne': 'Hors ligne : vos changements partiront au retour de la connexion',
};

accueil.addEventListener('submit', (e) => {
  e.preventDefault();
  const nom = new FormData(accueil).get('nom')!.toString().trim();
  if (!nom) return;
  accueil.hidden = true;
  application.hidden = false;
  demarrer(nom);
});

function demarrer(nom: string): void {
  const tableau = new Tableau();
  const protocole = location.protocol === 'https:' ? 'wss' : 'ws';
  const connexion = new Connexion(`${protocole}://${location.host}/ws`, nom, tableau);

  // Annonces : une région role="status" lue par les lecteurs d'écran, sans voler le focus
  tableau.annoncer = (texte) => {
    annonces.textContent = texte;
  };

  connexion.surEtat = (etat) => {
    statut.textContent = TEXTES[etat];
    statut.dataset.etat = etat;
    reessayer.hidden = etat !== 'hors-ligne';
  };
  reessayer.addEventListener('click', () => connexion.reessayer());
  window.addEventListener('online', () => connexion.reessayer());

  tableau.abonner(() => {
    presents.replaceChildren(
      ...tableau.personnes.map((p) => {
        const li = document.createElement('li');
        li.textContent = p.id === tableau.moi ? `${p.nom} (vous)` : p.nom;
        return li;
      }),
    );
    const attente = tableau.enAttente.length;
    ajout.querySelector('.attente')!.textContent = attente ? `${attente} changement(s) en attente d'envoi` : '';
  });

  ajout.addEventListener('submit', (e) => {
    e.preventDefault();
    const donnees = new FormData(ajout);
    const titre = donnees.get('titre')!.toString().trim();
    if (!titre) return;
    connexion.proposer({
      type: 'creer',
      requete: nouvelId(),
      carte: { id: nouvelId(), titre, colonne: donnees.get('colonne') as Colonne },
    });
    ajout.reset();
    ajout.querySelector('input')!.focus();
  });

  monterVue(document.querySelector('#tableau')!, tableau, connexion);
  connexion.demarrer();
}
