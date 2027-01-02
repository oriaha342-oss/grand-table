import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import App from './App.jsx';
import { KITCHEN_SCREEN } from './kitchen/config.js';

const Kitchen = lazy(() => import('./kitchen/Kitchen.jsx'));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {KITCHEN_SCREEN ? <Suspense fallback={null}><Kitchen /></Suspense> : <App />}
  </StrictMode>,
);
