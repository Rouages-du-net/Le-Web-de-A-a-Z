// Code des exemples interactifs de la page `03-front-moderne/02-du-vanilla-aux-frameworks/02-premiers-pas-framework.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Premier composant React — compteur */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

export default function App() {
  const [compteur, setCompteur] = useState<number>(0);

  return (
    <div style={{ fontFamily: 'system-ui', padding: '2rem', textAlign: 'center' }}>
      <h1>Mon premier composant React</h1>
      <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#1e40af' }}>
        {compteur}
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button
          type="button"
          aria-label="Diminuer"
          onClick={() => setCompteur(compteur - 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Augmenter"
          onClick={() => setCompteur(compteur + 1)}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem' }}
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={() => setCompteur(0)}
        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
      >
        Réinitialiser
      </button>
    </div>
  );
}`
};

/** Que vaut compteur après un clic ? */
export const quiz1 = `function Compteur() {
  const [compteur, setCompteur] = useState(0);

  function ajouterDeux() {
    setCompteur(compteur + 1);
    setCompteur(compteur + 1);
  }

  return <button onClick={ajouterDeux}>{compteur}</button>;
}
// Le bouton affiche 0. On clique une fois.`;

/** Liste filtrée — état, valeur dérivée, événements */
export const playground2: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';

interface Tache {
  id: number;
  titre: string;
  faite: boolean;
}

const initiales: Tache[] = [
  { id: 1, titre: 'Maquetter la page d\\'accueil', faite: true },
  { id: 2, titre: 'Écrire le composant Carte', faite: false },
  { id: 3, titre: 'Tester au clavier', faite: false },
];

export default function App() {
  // ÉTAT : ce qui peut changer et que l'on ne peut pas recalculer
  const [taches, setTaches] = useState<Tache[]>(initiales);
  const [masquerFaites, setMasquerFaites] = useState(false);

  // VALEURS DÉRIVÉES : recalculées à chaque rendu, jamais stockées
  const visibles = masquerFaites ? taches.filter((t) => !t.faite) : taches;
  const restantes = taches.filter((t) => !t.faite).length;

  function basculer(id: number) {
    // Un NOUVEAU tableau : React compare les références
    setTaches((actuelles) => actuelles.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t)));
  }

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: '28rem', margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Mes tâches : {restantes} à faire</h1>
      <label>
        <input
          type="checkbox"
          checked={masquerFaites}
          onChange={(e) => setMasquerFaites(e.target.checked)}
        />{' '}
        Masquer les tâches faites
      </label>
      <ul>
        {visibles.map((t) => (
          <li key={t.id}>
            <label style={{ textDecoration: t.faite ? 'line-through' : 'none' }}>
              <input type="checkbox" checked={t.faite} onChange={() => basculer(t.id)} /> {t.titre}
            </label>
          </li>
        ))}
      </ul>
    </main>
  );
}`,
};

/** Premier composant Vue — compteur */
export const playground3: Record<string, string> = {
  '/App.vue': `<script setup lang="ts">
import { ref } from 'vue';

// ref() enveloppe la valeur : compteur.value dans le script
const compteur = ref<number>(0);

function reinitialiser() {
  compteur.value = 0;
}
</script>

<template>
  <main>
    <h1>Mon premier composant Vue</h1>
    <!-- Dans le template, Vue « déballe » la ref : pas de .value -->
    <p class="valeur">{{ compteur }}</p>
    <div class="boutons">
      <button type="button" aria-label="Diminuer" @click="compteur--">−</button>
      <button type="button" aria-label="Augmenter" @click="compteur++">+</button>
    </div>
    <button type="button" @click="reinitialiser">Réinitialiser</button>
  </main>
</template>

<style scoped>
main { text-align: center; padding: 1rem; }
.valeur { font-size: 3rem; font-weight: bold; color: #1e40af; margin: 0.5rem 0; }
.boutons { display: flex; gap: 1rem; justify-content: center; margin-bottom: 1rem; }
.boutons button { font-size: 1.5rem; padding: 0.5rem 1rem; }
</style>`,
};

/** Premier composant Svelte — compteur */
export const playground4: Record<string, string> = {
  '/App.svelte': `<script lang="ts">
  // $state : le compilateur rend la variable réactive
  let compteur = $state<number>(0);
</script>

<main>
  <h1>Mon premier composant Svelte</h1>
  <p class="valeur">{compteur}</p>
  <div class="boutons">
    <button type="button" aria-label="Diminuer" onclick={() => compteur--}>−</button>
    <button type="button" aria-label="Augmenter" onclick={() => compteur++}>+</button>
  </div>
  <button type="button" onclick={() => (compteur = 0)}>Réinitialiser</button>
</main>

<!-- Le CSS d'un composant Svelte ne s'applique qu'à ce composant -->
<style>
  main { text-align: center; padding: 1rem; }
  .valeur { font-size: 3rem; font-weight: bold; color: #1e40af; margin: 0.5rem 0; }
  .boutons { display: flex; gap: 1rem; justify-content: center; margin-bottom: 1rem; }
  .boutons button { font-size: 1.5rem; padding: 0.5rem 1rem; }
</style>`,
};

/** Liste de tâches en Vue — ref et computed */
export const playground5: Record<string, string> = {
  '/App.vue': `<script setup lang="ts">
import { computed, ref } from 'vue';

interface Tache {
  id: number;
  titre: string;
  faite: boolean;
}

// ÉTAT
const taches = ref<Tache[]>([
  { id: 1, titre: "Maquetter la page d'accueil", faite: true },
  { id: 2, titre: 'Écrire le composant Carte', faite: false },
  { id: 3, titre: 'Tester au clavier', faite: false },
]);
const masquerFaites = ref(false);

// VALEURS DÉRIVÉES : recalculées seulement si taches ou masquerFaites changent
const visibles = computed(() =>
  masquerFaites.value ? taches.value.filter((t) => !t.faite) : taches.value,
);
const restantes = computed(() => taches.value.filter((t) => !t.faite).length);
</script>

<template>
  <main>
    <h1>Mes tâches : {{ restantes }} à faire</h1>
    <label><input v-model="masquerFaites" type="checkbox" /> Masquer les tâches faites</label>
    <ul>
      <!-- v-model modifie directement t.faite : Vue observe l'objet -->
      <li v-for="t in visibles" :key="t.id">
        <label :class="{ faite: t.faite }">
          <input v-model="t.faite" type="checkbox" /> {{ t.titre }}
        </label>
      </li>
    </ul>
  </main>
</template>

<style scoped>
main { max-width: 28rem; margin: 1rem auto; padding: 0 1rem; }
.faite { text-decoration: line-through; }
</style>`,
};

/** Liste de tâches en Svelte — $state et $derived */
export const playground6: Record<string, string> = {
  '/App.svelte': `<script lang="ts">
  interface Tache {
    id: number;
    titre: string;
    faite: boolean;
  }

  // ÉTAT
  let taches = $state<Tache[]>([
    { id: 1, titre: "Maquetter la page d'accueil", faite: true },
    { id: 2, titre: 'Écrire le composant Carte', faite: false },
    { id: 3, titre: 'Tester au clavier', faite: false },
  ]);
  let masquerFaites = $state(false);

  // VALEURS DÉRIVÉES : recalculées seulement si les données lues changent
  const visibles = $derived(masquerFaites ? taches.filter((t) => !t.faite) : taches);
  const restantes = $derived(taches.filter((t) => !t.faite).length);
</script>

<main>
  <h1>Mes tâches : {restantes} à faire</h1>
  <label><input type="checkbox" bind:checked={masquerFaites} /> Masquer les tâches faites</label>
  <ul>
    <!-- bind:checked modifie directement t.faite : $state rend l'objet observable -->
    {#each visibles as t (t.id)}
      <li>
        <label class:faite={t.faite}>
          <input type="checkbox" bind:checked={t.faite} /> {t.titre}
        </label>
      </li>
    {/each}
  </ul>
</main>

<style>
  main { max-width: 28rem; margin: 1rem auto; padding: 0 1rem; }
  .faite { text-decoration: line-through; }
</style>`,
};
