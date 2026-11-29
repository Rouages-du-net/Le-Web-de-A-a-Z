import { useEffect, useRef } from 'react';
import { EditorState, Compartment, Prec } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, indentUnit, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

// One Dark avec un contraste d'au moins 4,5:1 (WCAG 1.4.3) sur ses fonds (#282c34,
// ligne active #2c313a) : numéros de ligne, commentaires et jetons « corail » éclaircis.
const GRIS = '#9aa2b1';
const CORAIL = '#e8858d';
const contrasteTheme = Prec.high(EditorView.theme({ '.cm-gutters': { color: GRIS } }, { dark: true }));
const contrasteSyntaxe = Prec.high(
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: [tags.meta, tags.comment], color: GRIS },
      { tag: tags.keyword, color: '#cf8de4' }, // violet One Dark éclairci (ligne active)
      { tag: tags.link, color: GRIS, textDecoration: 'underline' },
      { tag: [tags.name, tags.deleted, tags.character, tags.propertyName, tags.macroName, tags.heading], color: CORAIL },
    ]),
  ),
);

function languageFor(path: string) {
  if (/\.css$/.test(path)) return css();
  if (/\.(jsx?|tsx?)$/.test(path)) return javascript({ jsx: true, typescript: /\.tsx?$/.test(path) });
  return html();
}

interface CodeEditorProps {
  /** chemin du fichier (sert à choisir la coloration et à recréer l'état) */
  path: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Éditeur CodeMirror 6 minimal. Un état distinct est conservé par fichier
 * pour garder l'historique d'annulation de chaque onglet.
 */
export default function CodeEditor({ path, value, onChange }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef(new Map<string, EditorState>());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const language = useRef(new Compartment());

  const createState = (doc: string, filePath: string) =>
    EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        indentUnit.of('  '),
        EditorState.tabSize.of(2),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        language.current.of(languageFor(filePath)),
        oneDark,
        contrasteTheme,
        contrasteSyntaxe,
        EditorView.contentAttributes.of({ 'aria-label': `Code du fichier ${filePath.replace(/^\//, '')}` }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current(update.state.doc.toString());
        }),
      ],
    });

  // Création de la vue
  useEffect(() => {
    if (!host.current) return;
    const state = createState(value, path);
    states.current.set(path, state);
    view.current = new EditorView({ state, parent: host.current });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement d'onglet : on sauvegarde l'état courant et on restaure celui du fichier
  const currentPath = useRef(path);
  useEffect(() => {
    const v = view.current;
    if (!v || currentPath.current === path) return;
    states.current.set(currentPath.current, v.state);
    currentPath.current = path;
    const saved = states.current.get(path);
    v.setState(saved && saved.doc.toString() === value ? saved : createState(value, path));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // Valeur modifiée de l'extérieur (bouton Réinitialiser)
  useEffect(() => {
    const v = view.current;
    if (!v || currentPath.current !== path) return;
    const current = v.state.doc.toString();
    if (current !== value) {
      v.dispatch({ changes: { from: 0, to: current.length, insert: value } });
    }
  }, [value, path]);

  return <div className="pg-editor" ref={host} />;
}
