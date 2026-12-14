import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Droplets, Leaf, Users, BarChart3, Target } from "lucide-react";
import Detalhes from "./Detalhes";

export default function SobreModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 text-xs text-sidebar-foreground/75 hover:text-sidebar-foreground transition-colors font-medium">
          <Droplets size={14} />
          <span>Sobre a Plataforma</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-card border-border/80">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Droplets size={22} className="text-primary" />
            PITS — Plataforma de Inteligência Territorial Socioenergética
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 text-sm">
          <div className="pits-block p-4 space-y-2">
            <h3 className="font-semibold text-base flex items-center gap-2">
              <Target size={16} className="text-secondary" />
              Framework HAMILTON
            </h3>
            <p className="text-foreground leading-relaxed text-xs sm:text-sm">
              O <strong>HAMILTON</strong> é um framework interdisciplinar voltado ao planejamento territorial sustentável do semiárido brasileiro, integrando dados ambientais, produtivos, climáticos e socioeconômicos auditados.
            </p>
            <Detalhes titulo="Ver detalhamento conceitual">
              <p className="text-muted-foreground leading-relaxed text-xs">
                Estruturado em <strong>quatro módulos interdependentes</strong>, o framework conecta conservação da Caatinga, cadeias de biomassa e hidrogênio renovável, governança participativa (Ostrom, 1990) e monitoramento aberto com proveniência criptográfica.
              </p>
            </Detalhes>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Módulos do Framework</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Leaf, title: "I — Biofísico-Ecológico", desc: "Cobertura nativa MapBiomas (1985–2025), biomassa IFN-CE e alertas SAD-Caatinga." },
                { icon: BarChart3, title: "II — Integração Produtiva", desc: "SAFs, extração de lenha PEVS, rebanhos PPM e potencial teórico de H₂." },
                { icon: Users, title: "III — Governança Participativa", desc: "Acordos comunitários, modalidades PNPSA (Lei 14.119/2021) e princípios de Ostrom (1990)." },
                { icon: Target, title: "IV — Monitoramento Socioecológico", desc: "Conectores auditados, Normais INMET (1991–2020) e registros participativos de campo." },
              ].map((mod) => (
                <div key={mod.title} className="pits-block p-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <mod.icon size={15} className="text-primary shrink-0" />
                    <h4 className="font-semibold text-xs text-foreground">{mod.title}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">{mod.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-xl border border-primary/25 space-y-2">
            <h3 className="font-semibold">Modelo do IPSE (Lente Dupla + Quadrantes)</h3>
            <div className="font-mono text-xs text-center text-foreground font-bold p-2.5 bg-background/80 rounded-lg border border-border/60">
              PEL = A_i · f_i · Y_i · PCI · η &nbsp;•&nbsp; Prontidão = PEL / IVS* &nbsp;•&nbsp; Inclusão = PEL × IVS*
            </div>
            <Detalhes titulo="Ver explicação dos componentes">
              <p className="text-muted-foreground text-xs leading-relaxed">
                O <strong>IVS</strong> agrega 4 carências reais do Censo 2022 (água, esgoto, lixo e déficit de rendimento mediano). A plataforma oferece o regime padrão de manejo sustentável (Caatinga PMFS: Yᵢ = 2,1 t/ha/ano, fᵢ = 0,20) e o preset do Teto do Artigo (Yᵢ = 10,0 t/ha/ano, fᵢ = 1,0).
              </p>
            </Detalhes>
          </div>

          <Detalhes titulo="Sobre o Projeto FUNDECI/2025.0016 e Público-alvo">
            <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/25 space-y-2">
              <h3 className="font-semibold text-xs text-foreground">Projeto FUNDECI/2025.0016</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Desenvolvido no âmbito do projeto <strong>FUNDECI/2025.0016</strong> para municípios-piloto do semiárido cearense.
              </p>
              <div className="pt-2 border-t border-border/40 text-xs text-muted-foreground">
                <strong className="text-foreground">Público-alvo:</strong> Gestores públicos • Lideranças comunitárias • Pesquisadores • Financiadores
              </div>
            </div>
          </Detalhes>
        </div>
      </DialogContent>
    </Dialog>
  );
}
