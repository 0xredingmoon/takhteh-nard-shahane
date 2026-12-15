import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Immediately register Service Worker so all WebP textures, fonts, JS & CSS are cached
// on device storage — repeat Home Screen launches consume zero internet bandwidth.
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      // Gently check for new versions when online without forcing extra asset downloads
      registration.update().catch(() => {});
    }
  },
});

createRoot(document.getElementById('root')!).render(<App />);
