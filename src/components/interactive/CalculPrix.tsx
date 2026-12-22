import { useId, useState } from 'react';
import { ANNEE, CHIFFRES, CONSULTE_LE, TAUX, v } from '@/data/independant';
import { calculerPrix, euros, pourcent, type Activite, type Hypotheses } from '@/lib/prix-independant';

interface CalculPrixProps {
  /** Hypothèses de départ, fictives */
  depart: Hypotheses;
}

type ChampNombre = 'revenu' | 'frais' | 'joursFactures' | 'joursMission' | 'marge';

const CHAMPS: { nom: ChampNombre; libelle: string; aide: string }[] = [
  { nom: 'revenu', libelle: 'Revenu visé sur l’année (€)', aide: 'après cotisations et frais, avant impôt' },
  { nom: 'frais', libelle: 'Frais de l’année (€)', aide: 'matériel, logiciels, assurance, banque, CFE' },
  { nom: 'joursFactures', libelle: 'Jours facturés dans l’année', aide: 'sans la prospection, les devis, la comptabilité' },
  { nom: 'joursMission', libelle: 'Jours estimés pour la mission', aide: 'réunions, tests et mise en ligne compris' },
  { nom: 'marge', libelle: 'Marge pour les imprévus (%)', aide: 'ajoutée aux jours estimés' },
];

const bordure = '1px solid var(--sl-color-gray-5)';
const champ = {
  width: '100%', padding: '0.45rem 0.6rem', font: 'inherit', color: 'var(--sl-color-white)',
  background: 'var(--sl-color-bg)', border: '1px solid var(--sl-color-gray-3)', borderRadius: '6px',
} as const;

/** Du revenu visé au forfait. Rien n'est enregistré ni envoyé. */
export default function CalculPrix({ depart }: CalculPrixProps) {
  const id = useId();
  const [activite, setActivite] = useState<Activite>(depart.activite);
  const [acre, setAcre] = useState(depart.acre);
  const [saisie, setSaisie] = useState<Record<ChampNombre, string>>({
    revenu: String(depart.revenu).replace('.', ','),
    frais: String(depart.frais).replace('.', ','),
    joursFactures: String(depart.joursFactures).replace('.', ','),
    joursMission: String(depart.joursMission).replace('.', ','),
    marge: String(depart.marge).replace('.', ','),
  });

  // champ vide = donnée manquante, pas zéro ; virgule décimale acceptée
  const lire = (nom: ChampNombre) => (saisie[nom].trim() === '' ? NaN : Number(saisie[nom].replace(',', '.')));
  const r = calculerPrix({
    activite, acre,
    revenu: lire('revenu'), frais: lire('frais'), joursFactures: lire('joursFactures'),
    joursMission: lire('joursMission'), marge: lire('marge'),
  });

  const lignes = r && [
    ['Part prélevée sur chaque euro encaissé', pourcent(r.taux)],
    ['Chiffre d’affaires annuel nécessaire', euros(r.chiffreAffaires)],
    ['Prix d’une journée facturée', euros(r.journee)],
    ['Dont, sur le forfait, à reverser à l’Urssaf', euros(r.cotisationsForfait)],
  ];

  return (
    <div className="calcul-prix not-content" style={{ margin: '1.5rem 0', border: bordure, borderRadius: '8px', padding: '1rem' }}>
      <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>Du revenu visé au forfait</p>
      <div style={{ display: 'grid', gap: '0.9rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))' }}>
        <div>
          <label htmlFor={`${id}-activite`}>Nature de l’activité</label>
          <select id={`${id}-activite`} style={champ} value={activite} onChange={(e) => setActivite(e.target.value as Activite)}>
            {Object.entries(TAUX).map(([cle, t]) => <option key={cle} value={cle}>{t.nom}</option>)}
          </select>
          <small>celle de votre immatriculation</small>
        </div>
        {CHAMPS.map(({ nom, libelle, aide }) => (
          <div key={nom}>
            <label htmlFor={`${id}-${nom}`}>{libelle}</label>
            <input
              id={`${id}-${nom}`} name={nom} type="text" inputMode="decimal" style={champ}
              aria-describedby={`${id}-${nom}-aide`} value={saisie[nom]}
              onChange={(e) => setSaisie({ ...saisie, [nom]: e.target.value })}
            />
            <small id={`${id}-${nom}-aide`}>{aide}</small>
          </div>
        ))}
      </div>
      <p style={{ margin: '0.9rem 0' }}>
        <label>
          <input type="checkbox" checked={acre} onChange={(e) => setAcre(e.target.checked)} />{' '}
          Acre accordée (cotisations réduites de {v.acreReduction})
        </label>
      </p>

      <div role="status" style={{ borderTop: bordure, paddingTop: '0.9rem' }}>
        {r && lignes ? (
          <>
            <p style={{ margin: 0, fontSize: '1.2rem' }}>
              Forfait plancher : <strong data-resultat="forfait">{euros(r.forfait)}</strong>
            </p>
            <dl style={{ margin: '0.6rem 0 0', display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.3rem 1rem' }}>
              {lignes.map(([nom, valeur]) => (
                <div key={nom} style={{ display: 'contents' }}>
                  <dt>{nom}</dt>
                  <dd style={{ margin: 0, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{valeur}</dd>
                </div>
              ))}
            </dl>
            {r.chiffreAffaires > CHIFFRES.seuilMicro.valeur ? (
              <p style={{ margin: '0.75rem 0 0' }}>⚠️ Au-delà de {v.seuilMicro} : hors du régime de la micro-entreprise, ce calcul ne vaut plus.</p>
            ) : r.chiffreAffaires > CHIFFRES.tvaBase.valeur ? (
              <p style={{ margin: '0.75rem 0 0' }}>⚠️ Au-delà de {v.tvaBase} : la franchise de TVA cesse, le prix calculé devient un prix hors taxes.</p>
            ) : null}
          </>
        ) : (
          <p style={{ margin: 0 }}>Complétez chaque champ avec un nombre positif, et au moins un jour facturé.</p>
        )}
      </div>
      <p style={{ margin: '0.9rem 0 0', fontSize: '0.875rem' }}>
        Taux {ANNEE}, consultés le {CONSULTE_LE}. Non compris : l’impôt sur le revenu, les seuils réduits au prorata l’année
        de création, la fin de l’Acre en cours d’année. Les valeurs de départ sont fictives.
      </p>
    </div>
  );
}
