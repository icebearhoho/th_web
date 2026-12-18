import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { App } from './App';
import './index.css';

export function mountApp(container: HTMLElement | null): Root {
  if (!container) {
    throw new Error('Root mount container (#root) not found in document.');
  }

  const root = createRoot(container);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  return root;
}

const rootElement = document.getElementById('root');
if (rootElement) {
  mountApp(rootElement);
}
