import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Component, type ErrorInfo, type ReactNode, Suspense, lazy } from "react";
import { PitsProvider } from "@/context/PitsContext";
import AppLayout from "@/components/AppLayout";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Modulo1 = lazy(() => import("@/pages/Modulo1"));
const Modulo2 = lazy(() => import("@/pages/Modulo2"));
const Modulo3 = lazy(() => import("@/pages/Modulo3"));
const Modulo4 = lazy(() => import("@/pages/Modulo4"));
const IPSEPage = lazy(() => import("@/pages/IPSEPage"));
const Simulador = lazy(() => import("@/pages/Simulador"));
const SimuladorBioenergia = lazy(() => import("@/pages/SimuladorBioenergia"));
const Relatorios = lazy(() => import("@/pages/Relatorios"));
const Comparador = lazy(() => import("@/pages/Comparador"));
const Glossario = lazy(() => import("@/pages/Glossario"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient();

function PageLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full flex-col gap-6 bg-background p-6 md:p-8"
    >
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
      <Skeleton className="h-72 rounded-xl" />
      <span className="sr-only">Carregando módulo da Plataforma PITS...</span>
    </div>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[PITS ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="flex min-h-screen items-center justify-center bg-background p-6">
          <div className="pits-card max-w-md space-y-3 text-center">
            <h1 className="text-lg font-bold text-foreground">
              Não foi possível carregar este módulo
            </h1>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Ocorreu uma falha inesperada na interface da Plataforma de Inteligência Territorial Socioenergética (PITS). Os dados oficiais permanecem preservados.
            </p>
            <Button type="button" size="sm" onClick={() => window.location.reload()}>
              Recarregar plataforma
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => (
  <ThemeProvider defaultTheme="system" storageKey="pits-ui-theme">
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PitsProvider>
          <Toaster />
          <Sonner />
          <AppErrorBoundary>
            <BrowserRouter>
              <Suspense fallback={<PageLoadingFallback />}>
                <Routes>
                  <Route element={<AppLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/modulo-1" element={<Modulo1 />} />
                    <Route path="/modulo-2" element={<Modulo2 />} />
                    <Route path="/modulo-3" element={<Modulo3 />} />
                    <Route path="/modulo-4" element={<Modulo4 />} />
                    <Route path="/ipse" element={<IPSEPage />} />
                    <Route path="/simulador" element={<Simulador />} />
                    <Route path="/bioenergia" element={<SimuladorBioenergia />} />
                    <Route path="/comparar" element={<Comparador />} />
                    <Route path="/comparador" element={<Navigate to="/comparar" replace />} />
                    <Route path="/relatorios" element={<Relatorios />} />
                    <Route path="/guia" element={<Glossario />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AppErrorBoundary>
        </PitsProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
