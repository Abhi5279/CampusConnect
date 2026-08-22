export function register() {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA] ServiceWorker registered with scope: ', registration.scope);
        })
        .catch((error) => {
          console.error('[PWA] ServiceWorker registration failed: ', error);
        });
    });
  } else if ('serviceWorker' in navigator) {
    // In dev mode, register as well to support local testing if desired
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA Dev] ServiceWorker registered: ', registration.scope);
        })
        .catch((err) => {
          console.log('[PWA Dev] ServiceWorker setup:', err.message);
        });
    });
  }
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error(error.message);
      });
  }
}
