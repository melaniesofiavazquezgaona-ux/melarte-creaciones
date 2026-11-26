import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7FD] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#DFCFF0] p-7 text-center shadow-sm">
            <h1 className="font-serif text-2xl font-semibold text-[#1E0A33] mb-2">
              Algo no salió como esperábamos
            </h1>
            <p className="text-sm text-[#4B3D5C] mb-5 leading-relaxed">
              Ocurrió un problema al conectar con la base de datos. Por favor,
              recarga la página para intentarlo nuevamente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#4B1D74] text-white text-sm font-semibold hover:bg-[#2F104B] transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
