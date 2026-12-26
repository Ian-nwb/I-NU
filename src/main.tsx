import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { wakeUp } from './state/save.ts';
import { App } from './ui/App.tsx';
import { soundCheck } from './ui/sound.ts';
import './ui/theme.css';

soundCheck();
const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
// Without the second copy the app starts with what the page itself remembers.
void wakeUp().then(start, start);
