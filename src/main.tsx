import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CenturionApp from './components/CenturionApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CenturionApp />
  </StrictMode>
);
