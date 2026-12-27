import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles/app.css';
import './styles/reader.css';
import './styles/home.css';
import './styles/examples.css';
import './styles/sheets.css';
import './styles/guides.css';
import './styles/concepts.css';
import './styles/visuals.css';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('缺少 #root 容器');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
