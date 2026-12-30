import React from "react";
import { HelpCircle, BookOpen, Compass, Calculator, AlertCircle, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface IndicadorExplicadoProps {
  titulo: string;
  sigla?: string;
  oQueMede: string;
  oQueIndicaAqui: string;
  comoAfetaPlanejamento: string[];
  formula?: string;
  fonte: string;
  limitacoes?: string;
  urlFonte?: string;
  compact?: boolean;
}

export default function IndicadorExplicado({
  titulo,
  sigla,
  oQueMede,
  oQueIndicaAqui,
  comoAfetaPlanejamento,
  formula,
  fonte,
  limitacoes,
  urlFonte,
  compact = false,
}: IndicadorExplicadoProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/50 hover:bg-primary/10 hover:border-primary/40 hover:text-primary text-muted-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
            compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]"
          } font-medium shrink-0`}
          aria-label={`Entender ${titulo}`}
        >
          <HelpCircle size={compact ? 11 : 12} />
          <span>Entenda</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto bg-card border-border/80">
        <DialogHeader>
          <DialogTitle className="text-base sm:text-lg flex items-center gap-2">
            <BookOpen size={18} className="text-primary shrink-0" />
            <span>
              {sigla ? `${sigla} — ${titulo}` : titulo}
            </span>
          </DialogTitle>
          <DialogDescription className="sr-only">
            {oQueMede}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-xs sm:text-sm">
          {/* 1. O que mede */}
          <div className="p-3.5 rounded-xl border border-border/70 bg-muted/20 space-y-1">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
              1. O que este indicador mede
            </h4>
            <p className="text-foreground leading-relaxed">{oQueMede}</p>
          </div>

          {/* 2. O que indica no município */}
          <div className="p-3.5 rounded-xl border border-primary/25 bg-primary/5 space-y-1">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Compass size={13} />
              2. O que este valor indica neste território
            </h4>
            <p className="text-foreground leading-relaxed">{oQueIndicaAqui}</p>
          </div>

          {/* 3. Como afeta o planejamento */}
          <div className="p-3.5 rounded-xl border border-secondary/30 bg-secondary/5 space-y-2">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-secondary">
              3. Como isso afeta o planejamento municipal
            </h4>
            <ul className="list-disc list-inside space-y-1 text-foreground/90 leading-relaxed">
              {comoAfetaPlanejamento.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* 4. Rigor técnico: fórmula, fonte e limitações */}
          <div className="p-3.5 rounded-xl border border-border/70 bg-background/70 space-y-2 text-xs">
            <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calculator size={13} />
              4. Rigor técnico, fórmula e limitações
            </h4>
            {formula && (
              <div className="p-2 rounded bg-muted/60 font-mono text-[11px] text-foreground border border-border/50">
                {formula}
              </div>
            )}
            <p className="text-muted-foreground">
              <strong className="text-foreground">Fonte oficial:</strong> {fonte}
            </p>
            {limitacoes && (
              <div className="flex items-start gap-1.5 pits-alert-warning p-2 rounded">
                <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Limitação / Cuidado na leitura:</strong> {limitacoes}
                </span>
              </div>
            )}
            {urlFonte && urlFonte !== "NÃO APLICÁVEL" && (
              <a
                href={urlFonte}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline font-medium pt-0.5"
              >
                <ExternalLink size={12} /> Acessar documentação/base oficial
              </a>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
