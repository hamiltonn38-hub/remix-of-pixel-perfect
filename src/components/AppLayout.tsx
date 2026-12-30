import { Outlet } from "react-router-dom";
import AppSidebar from "@/components/AppSidebar";
import MunicipioSelector from "@/components/MunicipioSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePits } from "@/context/PitsContext";
import { REGIMES_PEL } from "@/lib/calcPits";
import { RotateCcw, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppLayout() {
  const { isCustomConfig, resetModelConfig, regimePEL, lenteAnalitica } = usePits();

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>
      <AppSidebar />
      <main id="main-content" tabIndex={-1} className="flex-1 overflow-x-clip focus:outline-none">
        <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-sm border-b border-border px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="lg:hidden w-10" />
          <div className="hidden md:flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="px-2 py-0.5 rounded bg-muted/60 border border-border/60 font-medium text-foreground">
              Regime: {REGIMES_PEL[regimePEL].shortLabel}
            </span>
            <span className="px-2 py-0.5 rounded bg-muted/60 border border-border/60 font-medium text-foreground">
              Lente: {lenteAnalitica === "inclusao" ? "Inclusão Social (PEL × IVS*)" : "Prontidão (PEL / IVS*)"}
            </span>
          </div>
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
            <MunicipioSelector />
            <ThemeToggle />
          </div>
        </header>

        {isCustomConfig && (
          <div className="bg-primary/10 border-b border-primary/25 px-4 md:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-foreground">
              <Sliders size={14} className="text-primary shrink-0" />
              <span>
                <strong>Configuração personalizada ativa</strong> ({REGIMES_PEL[regimePEL].label} •{" "}
                {lenteAnalitica === "inclusao" ? "Lente de Inclusão Social" : "Lente de Prontidão Bioenergética"}).
                Todos os painéis e relatórios PDF/CSV estão sincronizados com esses parâmetros.
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={resetModelConfig} className="h-7 text-[11px]">
              <RotateCcw size={12} className="mr-1" /> Restaurar padrão oficial
            </Button>
          </div>
        )}

        <div className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
