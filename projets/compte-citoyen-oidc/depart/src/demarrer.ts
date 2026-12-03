// src/demarrer.ts : lance les trois serveurs (fournisseur, application cliente, API).
import type { Server } from 'node:http';
import { ADRESSES } from './config.ts';
import { creerFournisseur } from './fournisseur/fournisseur.ts';
import { creerApplicationPiscine } from './piscine/application.ts';
import { creerApi } from './api/api.ts';

const ecouter = (app: { listen: (port: number, rappel: () => void) => Server }, adresse: string) =>
  new Promise<Server>((pret) => {
    const serveur = app.listen(Number(new URL(adresse).port), () => pret(serveur));
  });

export async function demarrer(): Promise<Server[]> {
  const { app: fournisseur } = await creerFournisseur();
  const serveurs = [await ecouter(fournisseur, ADRESSES.fournisseur)]; // d'abord : les autres le découvrent
  serveurs.push(await ecouter(creerApi(), ADRESSES.api));
  serveurs.push(await ecouter(await creerApplicationPiscine(), ADRESSES.piscine));
  console.log(`Fournisseur ${ADRESSES.fournisseur}, API ${ADRESSES.api}, Piscine ${ADRESSES.piscine}`);
  return serveurs;
}
