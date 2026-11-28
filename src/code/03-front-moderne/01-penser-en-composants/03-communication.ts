// Code des exemples interactifs de la page `03-front-moderne/01-penser-en-composants/03-communication.mdx`.
// Il vit ici et non dans le MDX : MDX retire jusqu'à 2 espaces
// d'indentation par ligne dans les expressions JSX.

/** Props ↓ Events ↑ — liste de tâches React */
export const playground1: Record<string, string> = {
  '/App.tsx': `import { useState } from 'react';
import type { FormEvent } from 'react';

interface Todo {
  id: number;
  text: string;
  done: boolean;
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

// ENFANT — reçoit des props, émet des événements via callback
function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li style={{
      display: 'flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.5rem', background: 'white', marginBottom: '0.25rem',
      borderRadius: 6, border: '1px solid #e2e8f0',
    }}>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}  // ↑ événement remonte
      />
      <span style={{
        flex: 1,
        textDecoration: todo.done ? 'line-through' : 'none',
        color: todo.done ? '#9ca3af' : '#1f2937',
      }}>
        {todo.text}
      </span>
      <button onClick={() => onDelete(todo.id)}  // ↑ événement remonte
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        🗑️
      </button>
    </li>
  );
}

// PARENT — possède l'état, passe les props ↓ et les callbacks ↓
export default function App() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: 'Comprendre les props', done: true },
    { id: 2, text: "Comprendre l'état", done: true },
    { id: 3, text: 'Comprendre la communication', done: false },
  ]);
  const [input, setInput] = useState('');

  const handleToggle = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleDelete = (id: number) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input, done: false }]);
    setInput('');
  };

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: '30rem', margin: '0 auto', padding: '1.5rem' }}>
      <h1>Todo — Props ↓ Events ↑</h1>
      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Nouvelle tâche..."
          style={{ flex: 1, padding: '0.5rem', borderRadius: 6, border: '1px solid #cbd5e1' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: 6 }}>
          Ajouter
        </button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}          // ↓ props descendent
            onToggle={handleToggle}  // ↓ callback descend
            onDelete={handleDelete}  // ↓ callback descend
          />
        ))}
      </ul>
      <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
        {todos.filter(t => !t.done).length} tâche(s) restante(s)
      </p>
    </div>
  );
}`
};

/** Quel composant modifie l'état (la liste de tâches) ? */
export const quiz1 = `// App contient une liste de tâches
// TodoList affiche les tâches
// TodoItem affiche une tâche + bouton supprimer

// Quand on clique "supprimer" dans TodoItem,
// qui doit modifier la liste ?`;
