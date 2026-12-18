import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import LammaMain from './LammaMain.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LammaMain />
  </StrictMode>
);
