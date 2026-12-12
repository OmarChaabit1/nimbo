import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import App from './App';
import { setHotData } from './src/hot';

// On the web, load the brand fonts when the host page has not already done it.
function ensureWebFonts() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  if (document.querySelector('link[href*="fonts.googleapis.com"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap';
  document.head.appendChild(l);
}

function start(data: unknown) {
  setHotData(data);
  ensureWebFonts();
  registerRootComponent(App);
}

const hot = typeof window !== 'undefined' ? (window as any).claude?.hot : undefined;
if (hot?.ready) hot.ready(start);
else start(hot?.data ?? {});
