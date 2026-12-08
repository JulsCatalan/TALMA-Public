// Si una página falla al cargar o al pintarse, en vez de una pantalla en blanco
// se ofrece volver a cargar (y si es JS de una versión anterior, recarga sola).
// Va fuera del router y no importa nada del canal, para no mezclar sus archivos.
import { Component, type ErrorInfo, type ReactNode } from 'react';
import ErrorScreen from './ErrorScreen';
import { isChannelPath } from './links';
import { reloadOnce, shouldReload } from './staleReload';

interface State {
  failed: boolean;
  reloading: boolean;
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false, reloading: false };

  static getDerivedStateFromError(error: unknown): State {
    // Mientras recarga no se pinta el aviso: solo parpadearía.
    return { failed: true, reloading: shouldReload(error) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (this.state.reloading) {
      reloadOnce();
      return;
    }
    console.error('Page failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.state.reloading) return null;
    return <ErrorScreen channel={isChannelPath(window.location.pathname)} />;
  }
}
