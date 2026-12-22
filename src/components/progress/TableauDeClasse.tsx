// Tableau de classe : agrège dans le navigateur de l'enseignant les fichiers de sauvegarde
// « Ma progression » ramassés (fichiers .json et/ou archive .zip d'un devoir Moodle).
// ENTIÈREMENT LOCAL : rien n'est envoyé ni enregistré ; fermer l'onglet efface tout.
import { useMemo, useRef, useState, type DragEvent } from 'react';
import { BACKUP_MAX_BYTES, parseBackup, semesterLabel, SEMESTRE_FACULTATIF } from '@/lib/progress';
import { withBase } from '@/lib/base';
import {
  groupByStudent,
  hash32,
  median,
  pageAnswers,
  percent,
  pseudonyms,
  reviewClassStats,
  splitPages,
  studentReviews,
  studentStats,
  toCsv,
  type LoadedFile,
  type StudentStats,
} from '@/lib/class-stats';
import type { PartInfo, QuizInfo, RevueInfo } from './ProgressView';

/** Taille maximale d'une archive .zip (octets). */
const ZIP_MAX_BYTES = 100_000_000;
/** Nombre maximal de fichiers .json lus en une fois (archive comprise). */
const MAX_FILES = 2000;

interface Refus {
  source: string;
  reason: string;
}

type SortKey = 'label' | 'moodleId' | 'read' | 'attempted' | 'rate' | 'toReview' | 'reviews' | 'gaps' | 'last';

/** Nombre d'écarts manqués affichés par revue (les plus fréquents). */
const MANQUES_AFFICHES = 3;

const fmtPct = (v: number | null) => (v === null ? '—' : `${Math.round(v)} %`);
const fmtNum = (v: number) => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const csvDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

function download(name: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** « Revue de diff : fermer le menu » → « Fermer le menu » (la section s'appelle déjà « Revues de diff »). */
const titreCourt = (t: string) => {
  const court = t.replace(/^Revue de diff\s*:\s*/i, '');
  return court.charAt(0).toLocaleUpperCase('fr') + court.slice(1);
};

const isZip = (f: File) => /\.zip$/i.test(f.name) || /zip/.test(f.type);
const isJson = (name: string) => /\.json$/i.test(name);
// fichiers techniques d'une archive (macOS, Windows) : ignorés sans être signalés
const isNoise = (path: string) => /(^|\/)(__MACOSX\/|\._|\.DS_Store$|Thumbs\.db$)/.test(path);

export default function TableauDeClasse({
  parts,
  quizzes: catalogue,
  revues = [],
}: {
  parts: PartInfo[];
  quizzes: QuizInfo[];
  revues?: RevueInfo[];
}) {
  const [files, setFiles] = useState<LoadedFile[]>([]);
  const [refus, setRefus] = useState<Refus[]>([]);
  const [ignores, setIgnores] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [anonyme, setAnonyme] = useState(false);
  const [over, setOver] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'label', dir: 1 });
  const seen = useRef(new Map<string, string>()); // empreinte du contenu → source (doublons exacts)
  const input = useRef<HTMLInputElement>(null);

  // Totaux, pourcentages et quiz les plus ratés : parties du programme. La partie facultative
  // a sa propre section, son nombre de chapitres lus et ses lignes dans les exports.
  const { core: pages, optional: pagesFacultatives } = useMemo(() => splitPages(parts), [parts]);
  const totalPages = pages.length;
  const pagePaths = useMemo(() => new Set(pages.map((p) => p.path)), [pages]);
  const quizCatalogue = useMemo(() => catalogue.filter((q) => pagePaths.has(q.path)), [catalogue, pagePaths]);
  const revuesAffichees = useMemo(
    () => revues.filter((r) => pagePaths.has(r.path) || pagesFacultatives.some((p) => p.path === r.path)),
    [revues, pagePaths, pagesFacultatives],
  );
  const revueCatalogue = useMemo(() => revuesAffichees.filter((r) => r.semester < SEMESTRE_FACULTATIF), [revuesAffichees]);
  const revueKeys = useMemo(() => new Set(revueCatalogue.map((r) => r.key)), [revueCatalogue]);
  const avecRevues = revueCatalogue.length > 0;
  const avecFacultatif = pagesFacultatives.length > 0;

  // ── Lecture des fichiers ──
  async function charger(list: File[]) {
    if (!list.length) return;
    setBusy(true);
    setStatus('Lecture des fichiers…');
    const ok: LoadedFile[] = [];
    const ko: Refus[] = [];
    const skipped: string[] = [];
    let count = files.length;
    const accept = (source: string, filePath: string, text: string) => {
      if (count >= MAX_FILES) {
        ko.push({ source, reason: `limite de ${MAX_FILES} fichiers atteinte` });
        return;
      }
      const fp = `${text.length}:${hash32(text)}`;
      const twin = seen.current.get(fp);
      if (twin) {
        skipped.push(`${source} (contenu identique à ${twin})`);
        return;
      }
      try {
        const b = parseBackup(text);
        seen.current.set(fp, source);
        count++;
        ok.push({ source, path: filePath, student: b.student, exportedAt: b.exportedAt, progress: b.progress, revuesDiff: b.revuesDiff });
      } catch (e) {
        ko.push({ source, reason: e instanceof Error ? e.message : 'fichier illisible' });
      }
    };

    for (const file of list) {
      try {
        if (isZip(file)) {
          if (file.size > ZIP_MAX_BYTES) {
            ko.push({ source: file.name, reason: `archive trop volumineuse (plus de ${ZIP_MAX_BYTES / 1_000_000} Mo)` });
            continue;
          }
          // fflate n'est chargé que si une archive est déposée
          const { unzipSync } = await import('fflate');
          const tooBig: string[] = [];
          let entries: Record<string, Uint8Array>;
          try {
            entries = unzipSync(new Uint8Array(await file.arrayBuffer()), {
              filter: (f) => {
                if (f.name.endsWith('/') || isNoise(f.name)) return false;
                if (!isJson(f.name)) {
                  skipped.push(`${file.name} › ${f.name} (pas un fichier .json)`);
                  return false;
                }
                if (f.originalSize > BACKUP_MAX_BYTES) {
                  tooBig.push(f.name);
                  return false;
                }
                return true;
              },
            });
          } catch {
            ko.push({ source: file.name, reason: 'archive .zip illisible' });
            continue;
          }
          for (const name of tooBig) ko.push({ source: `${file.name} › ${name}`, reason: 'fichier trop volumineux pour une sauvegarde' });
          const decoder = new TextDecoder();
          for (const name of Object.keys(entries).sort()) accept(`${file.name} › ${name}`, name, decoder.decode(entries[name]));
        } else if (isJson(file.name) || file.type === 'application/json') {
          if (file.size > BACKUP_MAX_BYTES) {
            ko.push({ source: file.name, reason: 'fichier trop volumineux pour une sauvegarde' });
            continue;
          }
          accept(file.name, file.name, await file.text());
        } else if (file.name) {
          skipped.push(`${file.name} (ni .json ni .zip)`);
        }
      } catch {
        ko.push({ source: file.name, reason: 'lecture impossible' });
      }
    }

    setFiles((prev) => [...prev, ...ok]);
    setRefus((prev) => [...prev, ...ko]);
    setIgnores((prev) => [...prev, ...skipped]);
    setBusy(false);
    setStatus(
      `${plural(ok.length, 'fichier lu', 'fichiers lus')}` +
        (ko.length ? `, ${plural(ko.length, 'refusé', 'refusés')}` : '') +
        (skipped.length ? `, ${plural(skipped.length, 'ignoré', 'ignorés')}` : '') +
        '.',
    );
    if (input.current) input.current.value = '';
  }

  const toutEffacer = () => {
    setFiles([]);
    setRefus([]);
    setIgnores([]);
    seen.current.clear();
    setStatus('Tableau vidé : aucune donnée n’est conservée.');
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    void charger([...e.dataTransfer.files]);
  };

  // ── Calculs ──
  const groups = useMemo(() => groupByStudent(files), [files]);
  const pseudo = useMemo(() => pseudonyms(groups), [groups]);
  const students = useMemo(
    () =>
      groups.map((g) => {
        const stats = studentStats(g.progress, pages);
        const reviews = studentReviews(g.revuesDiff, revueKeys);
        const optionalRead = studentStats(g.progress, pagesFacultatives).read;
        // dernière activité : pages, quiz et revues de diff
        const dates = [stats.last, ...Object.entries(g.revuesDiff).filter(([k]) => revuesAffichees.some((r) => r.key === k)).map(([, r]) => r.at)];
        const last = dates.reduce<string | undefined>((a, d) => (d && (!a || Date.parse(d) > Date.parse(a)) ? d : a), undefined);
        return {
          ...g,
          stats: { ...stats, last },
          reviews,
          optionalRead,
          display: anonyme ? `Étudiant ${pseudo.get(g.key)}` : g.label,
        };
      }),
    [groups, pages, pagesFacultatives, anonyme, pseudo, revueKeys, revuesAffichees],
  );
  const n = students.length;
  const merged = students.filter((s) => s.sources.length > 1);

  const sorted = useMemo(() => {
    const val = (s: (typeof students)[number]): string | number => {
      const st: StudentStats = s.stats;
      switch (sort.key) {
        case 'label':
          return anonyme ? pseudo.get(s.key)! : s.label.toLocaleLowerCase('fr');
        case 'moodleId':
          // colonne masquée en mode anonyme : ne pas trier sur une donnée cachée
          if (anonyme) return pseudo.get(s.key)!;
          return s.moodleId ? Number(s.moodleId) : -1;
        case 'read':
          return st.read;
        case 'attempted':
          return st.attempted;
        case 'rate':
          return st.attempted ? st.correct / st.attempted : -1;
        case 'toReview':
          return st.toReview;
        case 'reviews':
          return s.reviews.faites;
        case 'gaps':
          return s.reviews.total ? s.reviews.trouves / s.reviews.total : -1;
        case 'last':
          return st.last ? Date.parse(st.last) : 0;
      }
    };
    return [...students].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      const c = typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y, 'fr') : (x as number) - (y as number);
      return c * sort.dir || pseudo.get(a.key)! - pseudo.get(b.key)!;
    });
  }, [students, sort, anonyme, pseudo]);

  const overview = useMemo(() => {
    const reads = students.map((s) => s.stats.read);
    const attempted = students.reduce((t, s) => t + s.stats.attempted, 0);
    const correct = students.reduce((t, s) => t + s.stats.correct, 0);
    const gapsFound = students.reduce((t, s) => t + s.reviews.trouves, 0);
    const gapsTotal = students.reduce((t, s) => t + s.reviews.total, 0);
    const reviewsDone = students.reduce((t, s) => t + s.reviews.faites, 0);
    const lasts = students.map((s) => s.stats.last).filter((d): d is string => !!d).sort((a, b) => Date.parse(a) - Date.parse(b));
    return {
      mean: n ? reads.reduce((a, b) => a + b, 0) / n : 0,
      median: median(reads),
      attempted,
      correct,
      rate: percent(correct, attempted),
      gapsFound,
      gapsTotal,
      gapsRate: percent(gapsFound, gapsTotal),
      reviewsMean: n ? reviewsDone / n : 0,
      newest: lasts[lasts.length - 1],
      oldest: lasts[0],
    };
  }, [students, n]);

  const quizzesByPage = useMemo(() => {
    const m = new Map<string, QuizInfo[]>();
    for (const q of catalogue) m.set(q.path, [...(m.get(q.path) ?? []), q]);
    return m;
  }, [catalogue]);

  const chapterStats = useMemo(
    () =>
      parts.map((part) => {
        const rows = part.pages.map((page) => {
          let readBy = 0;
          let answers = 0;
          let correct = 0;
          for (const s of students) {
            if (s.progress.pages[page.path]) readBy++;
            for (const [, q] of pageAnswers(s.progress, page)) {
              answers++;
              if (q.correct) correct++;
            }
          }
          const tried = (quizzesByPage.get(page.path) ?? []).filter((q) => students.some((s) => s.progress.quizzes[q.id])).length;
          return { page, readBy, answers, correct, tried };
        });
        const answers = rows.reduce((t, r) => t + r.answers, 0);
        const correct = rows.reduce((t, r) => t + r.correct, 0);
        const readMean = n ? rows.reduce((t, r) => t + r.readBy, 0) / n : 0;
        return { part, rows, answers, correct, readMean };
      }),
    [parts, students, quizzesByPage, n],
  );

  const worst = useMemo(() => {
    return quizCatalogue
      .map((q, order) => {
        let tried = 0;
        let ok = 0;
        let attempts = 0;
        for (const s of students) {
          const r = s.progress.quizzes[q.id];
          if (!r) continue;
          tried++;
          if (r.correct) ok++;
          attempts += r.history?.length || 1;
        }
        return { q, order, tried, ok, attempts };
      })
      .filter((x) => x.tried > 0 && x.ok < x.tried)
      .sort((a, b) => a.ok / a.tried - b.ok / b.tried || b.tried - a.tried || a.order - b.order)
      .slice(0, 15);
  }, [quizCatalogue, students]);

  const reviewStats = useMemo(
    () =>
      revuesAffichees.map((r) => {
        const st = reviewClassStats(r.key, students);
        const manques = [...st.manques.entries()]
          .filter(([i, k]) => k > 0 && r.ecarts[i])
          .sort((a, b) => b[1] - a[1] || a[0] - b[0])
          .slice(0, MANQUES_AFFICHES)
          .map(([i, k]) => ({ label: r.ecarts[i]!, count: k }));
        return { r, st, manques };
      }),
    [revuesAffichees, students],
  );

  // ── Exports CSV ──
  const today = new Date().toISOString().slice(0, 10);
  const exportEtudiants = () => {
    const head = [
      'Identité',
      ...(anonyme ? [] : ['Identifiant Moodle']),
      'Chapitres lus',
      'Chapitres au total',
      'Quiz tentés',
      'Bonnes réponses',
      'Réussite (%)',
      'Quiz à revoir (boîte 0)',
      ...(avecRevues
        ? ['Revues de diff faites', 'Revues de diff au total', 'Écarts trouvés', 'Écarts au total', 'Écarts trouvés (%)', 'Signalements sans écart', 'Décisions défendables']
        : []),
      'Dernière activité',
      'Fichiers',
      ...(avecFacultatif ? ['Chapitres facultatifs lus'] : []),
    ];
    const rows = sorted.map((s) => [
      s.display,
      ...(anonyme ? [] : [s.moodleId ?? '']),
      s.stats.read,
      totalPages,
      s.stats.attempted,
      s.stats.correct,
      percent(s.stats.correct, s.stats.attempted),
      s.stats.toReview,
      ...(avecRevues
        ? [
            s.reviews.faites,
            revueCatalogue.length,
            s.reviews.trouves,
            s.reviews.total,
            percent(s.reviews.trouves, s.reviews.total),
            s.reviews.fausses,
            s.reviews.decisionsJustes,
          ]
        : []),
      csvDate(s.stats.last),
      s.sources.length,
      ...(avecFacultatif ? [s.optionalRead] : []),
    ]);
    download(`tableau-de-classe-etudiants-${today}.csv`, toCsv([head, ...rows]));
    setStatus(`Export CSV par étudiant créé${anonyme ? ' (anonymisé)' : ''}.`);
  };
  const exportChapitres = () => {
    const head = ['Partie', 'Chapitre', 'Adresse', 'Lu par (étudiants)', 'Lu par (%)', 'Quiz de la page', 'Quiz tentés par au moins un étudiant', 'Réponses', 'Bonnes réponses', 'Réussite (%)'];
    const rows = chapterStats.flatMap(({ part, rows }) =>
      rows.map((r) => [part.label, r.page.title, r.page.path, r.readBy, percent(r.readBy, n), r.page.quizzes, r.tried, r.answers, r.correct, percent(r.correct, r.answers)]),
    );
    download(`tableau-de-classe-chapitres-${today}.csv`, toCsv([head, ...rows]));
    setStatus('Export CSV par chapitre créé.');
  };
  const exportRevues = () => {
    const head = [
      'Semestre',
      'Revue',
      'Chapitre',
      'Adresse',
      'Faite par (étudiants)',
      'Faite par (%)',
      'Écarts trouvés',
      'Écarts au total',
      'Écarts trouvés (%)',
      'Signalements sans écart (moyenne)',
      'Décisions défendables (%)',
      'Écarts les plus manqués',
    ];
    const rows = reviewStats.map(({ r, st, manques }) => [
      semesterLabel(r.semester),
      r.title,
      r.pageTitle,
      `${r.path}#${r.anchor}`,
      st.faitePar,
      percent(st.faitePar, n),
      st.trouves,
      st.total,
      percent(st.trouves, st.total),
      st.faitePar ? Math.round((st.fausses / st.faitePar) * 10) / 10 : null,
      percent(st.decisionsJustes, st.faitePar),
      manques.map((m) => `${m.label} (${m.count}/${st.detailPar})`).join(' | '),
    ]);
    download(`tableau-de-classe-revues-diff-${today}.csv`, toCsv([head, ...rows]));
    setStatus('Export CSV par revue de diff créé.');
  };

  const sortHeader = (key: SortKey, label: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
      <button
        type="button"
        className="tdc-sort"
        onClick={() => setSort((s) => ({ key, dir: s.key === key ? ((-s.dir) as 1 | -1) : key === 'label' || key === 'moodleId' ? 1 : -1 }))}
      >
        {label}
        <span aria-hidden="true">{sort.key === key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ' ↕'}</span>
      </button>
    </th>
  );

  const sectionPartie = ({ part, rows, answers, correct, readMean }: (typeof chapterStats)[number]) => (
    <details key={part.label} className="tdc-part">
      <summary>
        <span>{part.label}</span>
        <span className="tdc-part-meta">
          {fmtNum(readMean)} / {part.pages.length} chapitres lus en moyenne · réussite {fmtPct(percent(correct, answers))} ({answers}{' '}
          réponses)
        </span>
      </summary>
      <div className="tdc-scroll" tabIndex={0} role="region" aria-label={`Chapitres : ${part.label}`}>
        <table>
          <caption>Chapitres de la partie {part.label}</caption>
          <thead>
            <tr>
              <th scope="col">Chapitre</th>
              <th scope="col">Lu par</th>
              <th scope="col">Réussite aux quiz</th>
              <th scope="col">Réponses</th>
              <th scope="col">Quiz tentés</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.page.path} data-path={r.page.path}>
                <th scope="row">
                  <a href={withBase(r.page.path)}>{r.page.title}</a>
                </th>
                <td data-col="lu">
                  {fmtPct(percent(r.readBy, n))} <span className="tdc-sub">({r.readBy})</span>
                </td>
                <td data-col="reussite">{fmtPct(percent(r.correct, r.answers))}</td>
                <td data-col="reponses">{r.answers}</td>
                <td data-col="tentes">{r.page.quizzes ? `${r.tried} / ${r.page.quizzes}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );

  const masque = (source: string, i: number, kind: string) => (anonyme ? `Fichier ${kind} n° ${i + 1} (nom masqué)` : source);

  return (
    <div className="tdc not-content">
      <div
        className="tdc-drop"
        data-over={over ? '' : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <p id="tdc-drop-aide">
          Déposez ici les fichiers <code>.json</code> de sauvegarde, ou l’archive <code>.zip</code> d’un devoir Moodle
          (« Télécharger tous les travaux »), ou choisissez-les :
        </p>
        <label className="tdc-button tdc-file">
          📂 Choisir des fichiers (.json, .zip)
          <input
            ref={input}
            type="file"
            multiple
            accept=".json,.zip,application/json,application/zip"
            aria-describedby="tdc-drop-aide"
            onChange={(e) => void charger([...(e.currentTarget.files ?? [])])}
          />
        </label>
        {files.length > 0 && (
          <button type="button" className="tdc-button tdc-secondary" onClick={toutEffacer}>
            Tout effacer
          </button>
        )}
        <p className="tdc-local">Les fichiers sont lus dans ce navigateur : rien n’est envoyé ni conservé.</p>
      </div>

      <p role="status" className="tdc-status" aria-busy={busy}>
        {status}
      </p>

      {(refus.length > 0 || ignores.length > 0) && (
        <details className="tdc-report" open={refus.length > 0}>
          <summary>
            Fichiers non pris en compte : {plural(refus.length, 'refusé', 'refusés')}, {plural(ignores.length, 'ignoré', 'ignorés')}
          </summary>
          {refus.length > 0 && (
            <>
              <h3>Refusés</h3>
              <ul className="tdc-refus">
                {refus.map((r, i) => (
                  <li key={i}>
                    <span className="tdc-source">{masque(r.source, i, 'refusé')}</span> : {r.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
          {ignores.length > 0 && (
            <>
              <h3>Ignorés</h3>
              <ul className="tdc-ignores">
                {ignores.map((s, i) => (
                  <li key={i}>{masque(s, i, 'ignoré')}</li>
                ))}
              </ul>
            </>
          )}
        </details>
      )}

      {n > 0 && (
        <>
          <div className="tdc-toolbar">
            <label className="tdc-anon">
              <input type="checkbox" checked={anonyme} onChange={(e) => setAnonyme(e.currentTarget.checked)} />
              Anonymiser l’affichage (Étudiant 1, 2…) pour projeter en classe
            </label>
            <button type="button" className="tdc-button" onClick={exportEtudiants}>
              ⬇️ CSV par étudiant
            </button>
            <button type="button" className="tdc-button" onClick={exportChapitres}>
              ⬇️ CSV par chapitre
            </button>
            {avecRevues && (
              <button type="button" className="tdc-button" onClick={exportRevues}>
                ⬇️ CSV par revue de diff
              </button>
            )}
          </div>

          <h2 id="tdc-vue">Vue d’ensemble</h2>
          <div className="tdc-stats" aria-labelledby="tdc-vue">
            <div className="tdc-stat" data-stat="etudiants">
              <strong>{n}</strong>
              <span>{n > 1 ? 'étudiants' : 'étudiant'}</span>
            </div>
            <div className="tdc-stat" data-stat="chapitres">
              <strong>{fmtNum(overview.mean)}</strong> / {totalPages}
              <span>chapitres lus en moyenne (médiane : {fmtNum(overview.median)})</span>
            </div>
            <div className="tdc-stat" data-stat="reussite">
              <strong>{fmtPct(overview.rate)}</strong>
              <span>
                de réussite aux quiz ({overview.correct} / {overview.attempted} réponses)
              </span>
            </div>
            {avecRevues && (
              <div className="tdc-stat" data-stat="revues-diff">
                <strong>{fmtPct(overview.gapsRate)}</strong>
                <span>
                  des écarts trouvés aux revues de diff ({overview.gapsFound} / {overview.gapsTotal}) ·{' '}
                  {fmtNum(overview.reviewsMean)} / {revueCatalogue.length} revues faites en moyenne
                </span>
              </div>
            )}
            <div className="tdc-stat" data-stat="activite">
              <strong>{fmtDate(overview.newest)}</strong>
              <span>dernière activité (la plus ancienne des dernières : {fmtDate(overview.oldest)})</span>
            </div>
          </div>
          {merged.length > 0 && (
            <p className="tdc-merged">
              {plural(merged.length, 'étudiant apparaît', 'étudiants apparaissent')} dans plusieurs fichiers, fusionnés comme à
              la restauration : {merged.map((s) => `${s.display} (${s.sources.length} fichiers)`).join(', ')}.
            </p>
          )}

          <h2>Par partie et par chapitre</h2>
          {chapterStats.filter((c) => !c.part.optional).map(sectionPartie)}
          {avecFacultatif && (
            <section data-section="facultatif" aria-labelledby="tdc-facultatif">
              <h2 id="tdc-facultatif">Chapitres facultatifs</h2>
              <p>
                Hors programme : ils n’entrent ni dans les moyennes de la vue d’ensemble, ni dans les colonnes par étudiant, ni
                dans les quiz les plus ratés.
              </p>
              {chapterStats.filter((c) => c.part.optional).map(sectionPartie)}
            </section>
          )}

          <h2>Quiz les plus ratés</h2>
          {worst.length === 0 ? (
            <p>Aucun quiz raté dans les fichiers chargés.</p>
          ) : (
            <div className="tdc-scroll" tabIndex={0} role="region" aria-label="Quiz les plus ratés">
              <table className="tdc-worst">
                <caption>Les {worst.length} quiz au plus faible taux de réussite (dernière tentative de chaque étudiant)</caption>
                <thead>
                  <tr>
                    <th scope="col">Question</th>
                    <th scope="col">Page</th>
                    <th scope="col">Réussite</th>
                    <th scope="col">Étudiants</th>
                    <th scope="col">Tentatives</th>
                    <th scope="col">Notes enseignant</th>
                  </tr>
                </thead>
                <tbody>
                  {worst.map(({ q, tried, ok, attempts }) => {
                    const label = q.question || `Quiz ${q.anchor.replace(/^quiz-/, 'n° ')}`;
                    return (
                      <tr key={q.id} data-quiz-id={q.id}>
                        <th scope="row">
                          <a href={withBase(`${q.path}#${q.anchor}`)}>{label}</a>
                        </th>
                        <td>{q.title}</td>
                        <td data-col="reussite">{fmtPct(percent(ok, tried))}</td>
                        <td data-col="etudiants">{tried}</td>
                        <td data-col="tentatives">{attempts}</td>
                        <td>
                          <a href={withBase(`${q.path}?enseignant=1#${q.anchor}`)} aria-label={`Notes enseignant : ${label}`}>
                            Notes enseignant
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {avecRevues && (
            <>
              <h2>Revues de diff</h2>
              {reviewStats.every((x) => x.st.faitePar === 0) ? (
                <p>Aucune revue de diff dans les fichiers chargés (les fichiers enregistrés avant leur ajout n’en contiennent pas).</p>
              ) : (
                <div className="tdc-scroll" tabIndex={0} role="region" aria-label="Revues de diff">
                  <table className="tdc-revues">
                    <caption>
                      Les {revuesAffichees.length} revues de diff du livre : dernier résultat de chaque étudiant. Écarts les plus
                      manqués : parmi les étudiants dont le fichier le précise.
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Revue</th>
                        <th scope="col">Faite par</th>
                        <th scope="col">Écarts trouvés</th>
                        <th scope="col">Écarts les plus manqués</th>
                        <th scope="col">Faux signalements (moyenne)</th>
                        <th scope="col">Décision défendable</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviewStats.map(({ r, st, manques }) => (
                        <tr key={r.key} data-revue={r.key}>
                          <th scope="row">
                            <a href={withBase(`${r.path}#${r.anchor}`)}>{titreCourt(r.title)}</a>
                            <span className="tdc-sub tdc-bloc">
                              {semesterLabel(r.semester)} · {r.pageTitle}
                            </span>
                          </th>
                          <td data-col="faite">
                            {fmtPct(percent(st.faitePar, n))} <span className="tdc-sub">({st.faitePar})</span>
                          </td>
                          <td data-col="ecarts">
                            {fmtPct(percent(st.trouves, st.total))}
                            {st.total > 0 && (
                              <span className="tdc-sub">
                                {' '}
                                ({st.trouves} / {st.total})
                              </span>
                            )}
                          </td>
                          <td data-col="manques">
                            {manques.length === 0 ? (
                              st.detailPar ? 'aucun' : '—'
                            ) : (
                              <ul className="tdc-manques">
                                {manques.map((m) => (
                                  <li key={m.label}>
                                    {m.label} <span className="tdc-sub">({m.count} / {st.detailPar})</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                          <td data-col="fausses">{st.faitePar ? fmtNum(st.fausses / st.faitePar) : '—'}</td>
                          <td data-col="decision">{fmtPct(percent(st.decisionsJustes, st.faitePar))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          <h2>Par étudiant</h2>
          <div className="tdc-scroll" tabIndex={0} role="region" aria-label="Progression par étudiant">
            <table className="tdc-students">
              <caption>
                Progression par étudiant ({n}) : cliquez sur un en-tête pour trier
              </caption>
              <thead>
                <tr>
                  {sortHeader('label', 'Étudiant')}
                  {!anonyme && sortHeader('moodleId', 'Identifiant Moodle')}
                  {sortHeader('read', 'Chapitres lus')}
                  {sortHeader('attempted', 'Quiz tentés')}
                  {sortHeader('rate', 'Réussite')}
                  {sortHeader('toReview', 'À revoir')}
                  {avecRevues && sortHeader('reviews', 'Revues de diff')}
                  {avecRevues && sortHeader('gaps', 'Écarts trouvés')}
                  {sortHeader('last', 'Dernière activité')}
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => (
                  <tr key={s.key}>
                    <th scope="row" data-col="identite">
                      {s.display}
                      {s.sources.length > 1 && <span className="tdc-sub"> · {s.sources.length} fichiers fusionnés</span>}
                    </th>
                    {!anonyme && <td data-col="moodle">{s.moodleId ?? '—'}</td>}
                    <td data-col="lus">
                      {s.stats.read} / {totalPages}
                    </td>
                    <td data-col="tentes">{s.stats.attempted}</td>
                    <td data-col="reussite">{fmtPct(percent(s.stats.correct, s.stats.attempted))}</td>
                    <td data-col="revoir">{s.stats.toReview}</td>
                    {avecRevues && (
                      <td data-col="revues">
                        {s.reviews.faites} / {revueCatalogue.length}
                      </td>
                    )}
                    {avecRevues && (
                      <td data-col="ecarts">
                        {fmtPct(percent(s.reviews.trouves, s.reviews.total))}
                        {s.reviews.total > 0 && (
                          <span className="tdc-sub">
                            {' '}
                            ({s.reviews.trouves} / {s.reviews.total})
                          </span>
                        )}
                      </td>
                    )}
                    <td data-col="activite">{fmtDate(s.stats.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
