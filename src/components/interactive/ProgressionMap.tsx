import { useState } from 'react';
import { withBase } from '@/lib/base';

interface Chapter {
  id: string;
  title: string;
  status: 'available' | 'coming-soon';
  url?: string;
}

interface Part {
  number: number;
  title: string;
  semester: string;
  llmLevel: string;
  llmColor: string;
  description: string;
  chapters: Chapter[];
}

const parts: Part[] = [
  {
    number: 1,
    title: 'Les fondations',
    semester: 'S1',
    llmLevel: '🔴 Découverte',
    llmColor: '#b91c1c',
    description: 'HTML, CSS, premiers pas JavaScript et algorithmique, Git',
    chapters: [
      { id: '1.1', title: 'Comment fonctionne le web', status: 'available', url: '/01-fondations/01-comment-fonctionne-le-web/01-navigateur-et-requetes/' },
      { id: '1.2', title: 'HTML sémantique', status: 'available', url: '/01-fondations/02-html-semantique/01-balises-et-sens/' },
      { id: '1.3', title: 'CSS les bases', status: 'available', url: '/01-fondations/03-css-les-bases/01-selecteurs-cascade/' },
      { id: '1.4', title: 'JavaScript premiers pas', status: 'available', url: '/01-fondations/04-javascript-premiers-pas/01-variables-types/' },
    ],
  },
  {
    number: 2,
    title: "L'intégration maîtrisée",
    semester: 'S2',
    llmLevel: '🟡 Guidé',
    llmColor: '#eab308',
    description: 'CSS avancé, TypeScript, JS événementiel, algorithmique, Git',
    chapters: [
      { id: '2.1', title: 'CSS avancé', status: 'available', url: '/02-integration-maitrisee/01-css-avance/01-grid/' },
      { id: '2.2', title: 'TypeScript', status: 'available', url: '/02-integration-maitrisee/02-typescript/01-pourquoi-typescript/' },
      { id: '2.3', title: 'JavaScript événementiel (en TypeScript)', status: 'available', url: '/02-integration-maitrisee/03-js-evenementiel/01-event-state-render/' },
      { id: '2.4', title: 'Algorithmique', status: 'available', url: '/02-integration-maitrisee/04-algorithmique/01-parcourir-rechercher-compter/' },
      { id: '2.5', title: 'Outils et workflow', status: 'available', url: '/02-integration-maitrisee/05-outils-workflow/01-git/' },
    ],
  },
  {
    number: 3,
    title: 'Vers le front moderne',
    semester: 'S3',
    llmLevel: '🟢 Collaboratif',
    llmColor: '#22c55e',
    description: 'Composants, React (TSX)/Vue, API REST, structures de données, patterns',
    chapters: [
      { id: '3.1', title: 'Penser en composants', status: 'available', url: '/03-front-moderne/01-penser-en-composants/01-decomposer/' },
      { id: '3.2', title: 'Du vanilla aux frameworks', status: 'available', url: '/03-front-moderne/02-du-vanilla-aux-frameworks/01-templates-vanilla/' },
      { id: '3.3', title: 'Serveur et données', status: 'available', url: '/03-front-moderne/03-serveur-et-donnees/01-comprendre-backend/' },
      { id: '3.4', title: 'Structures de données et complexité', status: 'available', url: '/03-front-moderne/04-structures-et-complexite/01-structures-de-donnees/' },
      { id: '3.5', title: 'Patterns de conception', status: 'available', url: '/03-front-moderne/05-patterns-de-conception/01-pourquoi-des-patterns/' },
    ],
  },
  {
    number: 4,
    title: 'Spécialisation',
    semester: 'S4',
    llmLevel: '🔵 Professionnel',
    llmColor: '#1d4ed8',
    description: 'Front/back avancé, sécurité, déploiement',
    chapters: [
      { id: '4.1', title: 'Front en profondeur', status: 'available', url: '/04-specialisation/01-front-profondeur/01-state-management/' },
      { id: '4.2', title: 'Back en profondeur', status: 'available', url: '/04-specialisation/02-back-profondeur/01-architecture/' },
      { id: '4.3', title: 'Déploiement', status: 'available', url: '/04-specialisation/03-deploiement/02-deploiement/' },
    ],
  },
  {
    number: 5,
    title: 'Autonomie professionnelle',
    semester: 'S5',
    llmLevel: '🟣 Expert',
    llmColor: '#7e22ce',
    description: 'Architecture full stack, IA, dispositifs, déploiement continu, projet intégrateur',
    chapters: [
      { id: '5.1-5.2', title: 'Architecture full stack', status: 'available', url: '/05-autonomie-professionnelle/01-front-avance/01-rendering-moderne/' },
      { id: '5.6', title: "Intégrer l'IA", status: 'available', url: '/05-autonomie-professionnelle/06-integrer-l-ia/01-choisir-un-modele/' },
      { id: '5.8', title: 'Dispositifs interactifs', status: 'available', url: '/05-autonomie-professionnelle/08-dispositifs-interactifs/01-graphismes-interactifs/' },
      { id: '5.3', title: 'Déploiement continu', status: 'available', url: '/05-autonomie-professionnelle/03-cybersecurite/04-ci-cd/' },
      { id: '5.4', title: 'Projet intégrateur', status: 'available', url: '/05-autonomie-professionnelle/04-projet-integrateur/00-boucle-ux/' },
      { id: '5.7', title: 'Compléments', status: 'available', url: '/05-autonomie-professionnelle/07-complements/01-pwa/' },
    ],
  },
  {
    number: 6,
    title: 'Vers le métier',
    semester: 'S6',
    llmLevel: '🟣 Expert',
    llmColor: '#7e22ce',
    description: 'Stratégie de test, réalité augmentée, microservices et livraison, stage de fin de cursus et PAÉ',
    chapters: [
      { id: '6.1', title: 'Qualité et stratégie de test', status: 'available', url: '/06-vers-le-metier/01-qualite-et-tests/02-strategie-de-test/' },
      { id: '6.2', title: 'Réalité augmentée', status: 'available', url: '/06-vers-le-metier/02-realite-augmentee/01-webxr-immersive-ar/' },
      { id: '6.3', title: 'Livrer en professionnel', status: 'available', url: '/06-vers-le-metier/03-livrer-en-pro/01-microservices-et-livraison/' },
    ],
  },
];

export default function ProgressionMap() {
  const [expandedPart, setExpandedPart] = useState<number | null>(1);

  return (
    <div style={{ margin: '1.5rem 0' }}>
      {/* Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
        {parts.map((part, i) => (
          <div key={part.number} style={{ display: 'flex', gap: '1rem' }}>
            {/* Timeline line + dot */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '2.5rem',
                flexShrink: 0,
              }}
            >
              {/* Dot */}
              <div
                style={{
                  width: '2rem',
                  height: '2rem',
                  borderRadius: '50%',
                  background: part.llmColor,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  flexShrink: 0,
                  zIndex: 1,
                }}
              >
                {part.number}
              </div>
              {/* Line */}
              {i < parts.length - 1 && (
                <div
                  style={{
                    width: '2px',
                    flexGrow: 1,
                    background: `linear-gradient(${part.llmColor}, ${parts[i + 1].llmColor})`,
                    minHeight: '1rem',
                  }}
                />
              )}
            </div>

            {/* Content */}
            <div
              style={{
                flex: 1,
                paddingBottom: i < parts.length - 1 ? '0.5rem' : 0,
              }}
            >
              {/* Part header — clickable */}
              <button
                onClick={() =>
                  setExpandedPart(expandedPart === part.number ? null : part.number)
                }
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '0.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.25rem 0',
                  width: '100%',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {part.title}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.1rem 0.4rem',
                    background: part.llmColor,
                    color: ['#eab308', '#22c55e'].includes(part.llmColor) ? '#1a1a1a' : 'white',
                    borderRadius: '3px',
                    fontWeight: 600,
                  }}
                >
                  {part.semester}
                </span>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--sl-color-gray-3)',
                    marginLeft: 'auto',
                  }}
                >
                  {expandedPart === part.number ? '▾' : '▸'}
                </span>
              </button>

              <div style={{ fontSize: '0.82rem', color: 'var(--sl-color-gray-3)', margin: '0.15rem 0' }}>
                {part.description}
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--sl-color-gray-2)', margin: '0.15rem 0' }}>
                {part.llmLevel}
              </div>

              {/* Expanded chapters */}
              {expandedPart === part.number && (
                <div
                  style={{
                    marginTop: '0.5rem',
                    marginBottom: '0.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.3rem',
                  }}
                >
                  {part.chapters.map((ch) => (
                    <div
                      key={ch.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '5px',
                        background: ch.status === 'available' ? '#f0fdf4' : '#f8fafc',
                        border: `1px solid ${ch.status === 'available' ? '#bbf7d0' : '#e2e8f0'}`,
                        fontSize: '0.85rem',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', color: '#4b5563', fontWeight: 600 }}>
                        {ch.id}
                      </span>
                      {ch.status === 'available' && ch.url ? (
                        <a
                          href={withBase(ch.url)}
                          style={{
                            color: '#15803d',
                            textDecoration: 'none',
                            fontWeight: 500,
                          }}
                        >
                          {ch.title}
                        </a>
                      ) : (
                        <span style={{ color: ch.status === 'available' ? '#15803d' : '#4b5563' }}>
                          {ch.title}
                        </span>
                      )}
                      <span
                        style={{
                          marginLeft: 'auto',
                          fontSize: '0.7rem',
                          color: ch.status === 'available' ? '#15803d' : '#6b7280',
                        }}
                      >
                        {ch.status === 'available' ? '✓ disponible' : '🚧 à venir'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
