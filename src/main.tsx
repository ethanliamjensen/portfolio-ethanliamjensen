import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { initLang } from './lib/i18n'
import './index.css'

// Escolhe o idioma antes do primeiro desenho: preferência salva ou idioma do navegador.
initLang();

createRoot(document.getElementById("root")!).render(<App />);
