import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import './styles.css';

createRoot(document.querySelector('#racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
