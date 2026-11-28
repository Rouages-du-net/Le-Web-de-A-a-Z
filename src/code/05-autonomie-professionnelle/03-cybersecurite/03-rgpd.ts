// Code des exemples interactifs de la page `05-autonomie-professionnelle/03-cybersecurite/03-rgpd.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Quel est le problème RGPD le plus évident ? */
export const quiz1 = `// Votre site utilise :
// - Google Analytics (serveurs US)
// - Stripe pour les paiements (conforme RGPD)
// - Un hébergeur français (OVH)
// - Un formulaire d'inscription avec nom, email, date de naissance, numéro de téléphone
// Le site est un blog avec newsletter`;

/** Quels cookies exigent un consentement préalable ? */
export const quiz2 = `// Cookies déposés par une boutique en ligne
// 1. session      : garde l'utilisateur connecté
// 2. panier       : mémorise les articles du panier
// 3. choix_cookies: retient que l'utilisateur a refusé les traceurs
// 4. _pub_pixel   : pixel d'une régie publicitaire, suit l'internaute
//                   sur d'autres sites pour lui proposer des annonces`;

/** Trouvez les problèmes du bandeau cookies */
export const bugHunt1 = `type Choix = { mesureAudience: boolean; publicite: boolean };

function afficherBandeau(): void {
  chargerScript('https://regie.exemple/pixel.js');

  const bandeau = document.querySelector<HTMLElement>('#bandeau-cookies')!;
  bandeau.innerHTML = \`
    <p>Nous utilisons des cookies pour améliorer votre expérience.</p>
    <label><input type="checkbox" id="pub" checked> Publicité ciblée</label>
    <button id="accepter">Tout accepter</button>
    <a href="/parametres-cookies">Personnaliser</a>
  \`;

  document.querySelector('#accepter')!.addEventListener('click', () => {
    const choix: Choix = { mesureAudience: true, publicite: true };
    document.cookie = \`choix_cookies=\${encodeURIComponent(JSON.stringify(choix))}; max-age=315360000\`;
    bandeau.hidden = true;
  });
}`;
