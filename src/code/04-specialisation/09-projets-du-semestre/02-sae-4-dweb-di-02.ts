// Code des exemples interactifs de la page `04-specialisation/09-projets-du-semestre/02-sae-4-dweb-di-02.mdx`.

export const quizBoucle = `
const vitesse = 120; // pixels par seconde
const images = 144; // un écran à 144 Hz, pendant une seconde

let xParImage = 0;
let xParTemps = 0;
for (let i = 0; i < images; i++) {
  const dt = 1 / images; // secondes écoulées depuis l'image précédente
  xParImage += 2; // réglé « à l'œil » sur un écran à 60 Hz
  xParTemps += vitesse * dt;
}

console.log(Math.round(xParImage), Math.round(xParTemps));
`;
