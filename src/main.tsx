import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/grenze-gotisch/300.css';
import '@fontsource/grenze-gotisch/400.css';
import '@fontsource/grenze-gotisch/500.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
