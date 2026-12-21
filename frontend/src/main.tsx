import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/global.css';
import App from './App';
import { ConsentProvider } from './context/ConsentContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConsentProvider>
      <App />
    </ConsentProvider>
  </StrictMode>,
);
