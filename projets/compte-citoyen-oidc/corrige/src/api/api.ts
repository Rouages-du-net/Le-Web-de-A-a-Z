// src/api/api.ts : l'API des créneaux, « serveur de ressources » OAuth 2.
// Elle ne connaît aucun mot de passe : elle vérifie la signature, l'émetteur, l'audience,
// l'expiration et la portée du jeton d'accès que le client lui présente.
import express, { type NextFunction, type Request, type Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { ADRESSES } from '../config.ts';

interface Creneau {
  id: number;
  debut: string;
  bassin: string;
  places: number;
  inscrits: string[]; // identifiants « sub » des usagers
}

export function creerApi() {
  const creneaux: Creneau[] = [
    { id: 1, debut: 'lundi 12 h', bassin: 'Bassin sportif', places: 2, inscrits: [] },
    { id: 2, debut: 'mercredi 18 h', bassin: 'Bassin ludique', places: 1, inscrits: [] },
  ];

  // Les clés publiques du fournisseur, téléchargées puis gardées en cache par jose
  const cles = createRemoteJWKSet(new URL('/jwks', ADRESSES.fournisseur));

  function exigerPortee(portee: string) {
    return async (req: Request, res: Response, next: NextFunction) => {
      const [type, jeton] = (req.headers.authorization ?? '').split(' ');
      if (type !== 'Bearer' || !jeton) {
        res.status(401).set('WWW-Authenticate', 'Bearer').json({ erreur: 'Jeton absent' });
        return;
      }
      try {
        const { payload } = await jwtVerify(jeton, cles, {
          issuer: ADRESSES.fournisseur,
          audience: ADRESSES.api,          // un jeton émis pour une autre API est refusé
          typ: 'at+jwt',                   // un jeton d'accès, pas un jeton d'identité (RFC 9068)
        });
        const portees = String(payload.scope ?? '').split(' ');
        if (!portees.includes(portee)) {
          res.status(403)
            .set('WWW-Authenticate', `Bearer error="insufficient_scope", scope="${portee}"`)
            .json({ erreur: `Portée ${portee} requise` });
          return;
        }
        res.locals.sub = payload.sub;
        next();
      } catch {
        res.status(401).set('WWW-Authenticate', 'Bearer error="invalid_token"').json({ erreur: 'Jeton invalide' });
      }
    };
  }

  const app = express();

  app.get('/creneaux', exigerPortee('creneaux:lecture'), (_req, res) => {
    const sub = res.locals.sub as string;
    res.json(creneaux.map((c) => ({
      id: c.id,
      debut: c.debut,
      bassin: c.bassin,
      placesRestantes: c.places - c.inscrits.length,
      reserveParMoi: c.inscrits.includes(sub),
    })));
  });

  app.post('/creneaux/:id/reservations', exigerPortee('creneaux:reservation'), (req, res) => {
    const sub = res.locals.sub as string;
    const creneau = creneaux.find((c) => c.id === Number(req.params.id));
    if (!creneau) {
      res.status(404).json({ erreur: 'Créneau introuvable' });
      return;
    }
    if (creneau.inscrits.includes(sub) || creneau.inscrits.length >= creneau.places) {
      res.status(409).json({ erreur: 'Créneau complet ou déjà réservé' });
      return;
    }
    creneau.inscrits.push(sub); // l'identité vient du jeton, jamais du corps de la requête
    res.status(201).json({ creneau: creneau.id });
  });

  return app;
}
