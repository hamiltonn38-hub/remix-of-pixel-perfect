import { useState, useEffect, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import { FileText, Download, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { classifyIPSENorm, gjToMwh, REGIMES_PEL } from "@/lib/calcPits";
import { gerarDiagnosticoMunicipal } from "@/lib/diagnostico";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";

interface RelatorioHistorico {
  id: string;
  periodo: string;
  periodoExtenso: string;
  municipio: string;
  gerado: string;
  tipo: string;
}

export default function Relatorios() {
  const {
    selectedMunicipio: m,
    allMunicipios,
    regimePEL,
    lenteAnalitica,
    litParams,
    acordos,
    psaContratos,
    registrosCampo,
  } = usePits();

  const diagnostico = useMemo(
    () => gerarDiagnosticoMunicipal(m, allMunicipios, lenteAnalitica),
    [m, allMunicipios, lenteAnalitica]
  );

  const extraContexto = useMemo(
    () => ({
      regimePEL,
      lenteAnalitica,
      litParams,
      diagnostico,
      acordos,
      psaContratos,
      registrosCampo,
    }),
    [regimePEL, lenteAnalitica, litParams, diagnostico, acordos, psaContratos, registrosCampo]
  );

  const [historico, setHistorico] = useState<RelatorioHistorico[]>(() => {
    try {
      const stored = localStorage.getItem("pits_relatorios");
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem("pits_relatorios", JSON.stringify(historico));
    } catch {
      // ignore
    }
  }, [historico]);

  const now = new Date();
  const isS1 = now.getMonth() < 6;
  const periodoSemestralCodigo = `${now.getFullYear()}-${isS1 ? "S1" : "S2"}`;
  const periodoSemestralExtenso = isS1
    ? `1º Semestre de ${now.getFullYear()} (01/01 a 30/06)`
    : `2º Semestre de ${now.getFullYear()} (01/07 a 31/12)`;

  const handleGenerate = async () => {
    const loadingId = toast.loading("Gerando PDF com dados oficiais auditados...");
    try {
      const { generateRelatorioPDF } = await import("@/lib/generatePDF");
      await generateRelatorioPDF(m, extraContexto);

      const newRelatorio: RelatorioHistorico = {
        id: Math.random().toString(36).substring(2, 9),
        periodo: periodoSemestralCodigo,
        periodoExtenso: periodoSemestralExtenso,
        municipio: m.municipio,
        gerado: now.toLocaleDateString("pt-BR"),
        tipo: `Relatório Técnico (${REGIMES_PEL[regimePEL].shortLabel})`,
      };
      setHistorico((prev) => [newRelatorio, ...prev]);
      toast.success("PDF gerado com sucesso!", { id: loadingId });
    } catch (err) {
      console.error("[Relatórios] Erro ao gerar PDF:", err);
      toast.error("Erro ao gerar o PDF. Verifique o console.", { id: loadingId });
    }
  };

  const acordosMun = acordos.filter((a) => a.municipio === m.municipio);
  const psaMun = psaContratos.filter((p) => p.municipio === m.municipio);
  const registrosMun = registrosCampo.filter((r) => r.municipio === m.municipio);

  const ipseNormAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao_norm : m.IPSE_norm;
  const ipseBrutoAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao : m.IPSE;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Relatórios Territoriais</h1>
        <p className="text-sm text-muted-foreground">
          Geração, exportação e proveniência de dados oficiais sincronizados com a configuração global e cadastros de campo
        </p>
      </div>

      {/* Generator */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Gerar Relatório — {m.municipio}</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <Calendar size={13} className="text-primary" />
              Período: <strong className="text-foreground">{periodoSemestralExtenso}</strong> • Regime:{" "}
              <strong className="text-foreground">{REGIMES_PEL[regimePEL].label}</strong>
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 font-bold">
            {periodoSemestralCodigo}
          </span>
        </div>

        <p className="text-sm text-muted-foreground">
          Exporta em PDF vetorial ou CSV UTF-8 todas as variáveis auditadas do <strong>IBGE (Censo 2022, Censo Agro 2017, PEVS, PPM, PIB)</strong>, <strong>MapBiomas Col. 11</strong>, <strong>SFB/IFN-CE</strong>, <strong>INMET</strong>, <strong>IPECE IQM</strong> e os cadastros de campo de {m.municipio} ({acordosMun.length} acordos, {psaMun.length} PSAs, {registrosMun.length} vistorias).
        </p>

        <div className="flex flex-wrap gap-3">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleGenerate}>
            <FileText size={16} className="mr-2" />
            Gerar Relatório Técnico Semestral (PDF)
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              const { exportCSV } = await import("@/lib/generatePDF");
              exportCSV(m, extraContexto);
              toast.success("Planilha CSV com proveniência exportada!");
            }}
          >
            <Download size={16} className="mr-2" />
            Exportar Dados Oficiais (CSV)
          </Button>
        </div>

        <FonteInfo
          instituicao="PITS / MANIFEST.json"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Base consolidada de indicadores municipais auditados"
        />
      </div>

      {/* Preview */}
      <div className="pits-card space-y-4">
        <h2 className="pits-section-title">Prévia do Diagnóstico Territorial — {m.municipio}</h2>
        <div className="space-y-4 text-sm">
          <div className="pits-block p-4 space-y-2">
            <h3 className="font-semibold text-foreground">
              1. Diagnóstico do Índice IPSE ({lenteAnalitica === "inclusao" ? "Lente Inclusão Social" : "Lente Prontidão Bioenergética"})
            </h3>
            <p className="text-xs md:text-sm text-foreground">
              IPSE Norm <strong className="text-primary">{ipseNormAtivo.toFixed(3)}</strong> ({classifyIPSENorm(ipseNormAtivo).label}) · Bruto{" "}
              <strong>{(ipseBrutoAtivo / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}k GJ/ano</strong> · Quadrante{" "}
              <strong>{m.quadrante.titulo}</strong>
            </p>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">{diagnostico.resumoExecutivo}</p>
          </div>

          <div className="pits-block p-4 space-y-2">
            <h3 className="font-semibold text-foreground">2. Variáveis do Modelo e Indicadores Setoriais de Apoio</h3>
            <p className="text-xs md:text-sm text-foreground">
              PEL <strong>{gjToMwh(m.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano</strong> ({(m.PEL / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}k GJ/ano) · IVS{" "}
              <strong>{m.IVS.toFixed(4)}</strong> · IB <strong>{m.IB.toFixed(2)}</strong> · IIE <strong>{m.IIE.toFixed(2)}</strong> · IGL{" "}
              <strong>{m.IGL.toFixed(2)}</strong>
            </p>
            <Detalhes titulo="Ver descrição detalhada das variáveis e cadastros">
              <ul className="space-y-1.5 list-disc list-inside text-muted-foreground text-xs md:text-sm">
                <li><strong>Carências IVS (Censo 2022):</strong> Água {(m.carencias.agua * 100).toFixed(1)}% · Esgoto {(m.carencias.esgoto * 100).toFixed(1)}% · Lixo {(m.carencias.lixo * 100).toFixed(1)}% · Déficit Renda {(m.carencias.renda * 100).toFixed(1)}%</li>
                <li><strong>Economia (IBGE):</strong> Rendimento mediano R$ {m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")}/mês · PIB per capita{" "}
                  {m.economia_ibge.pib_per_capita_reais !== null && m.economia_ibge.pib_per_capita_reais !== undefined
                    ? `R$ ${m.economia_ibge.pib_per_capita_reais.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`
                    : "Dados indisponíveis"}
                </li>
                <li><strong>Lenha Extraída (PEVS 2025):</strong> {m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano</li>
                <li><strong>Cadastros de Campo Locais:</strong> {acordosMun.length} acordos de manejo · {psaMun.length} contratos PSA · {registrosMun.length} vistorias</li>
              </ul>
            </Detalhes>
          </div>

          <div className="pits-block p-4 space-y-2">
            <h3 className="font-semibold text-foreground">3. Prioridades de Planejamento Baseadas em Evidências</h3>
            <ul className="space-y-1.5 list-disc list-inside text-muted-foreground text-xs md:text-sm">
              {diagnostico.prioridades.map((p) => (
                <li key={p.id}>
                  <strong className="text-foreground">{p.titulo}:</strong> {p.impactoPlanejamento}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FonteInfo
          instituicao="PITS / Motor de Diagnóstico Unificado"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Especificação Metodológica do IPSE e Cadastros Locais"
        />
      </div>

      {/* History */}
      <div className="pits-card space-y-3">
        <h2 className="pits-section-title">Histórico de Relatórios Emitidos</h2>
        <p className="text-sm font-bold text-foreground">
          {historico.length > 0
            ? `${historico.length} relatório(s) emitido(s) · último: ${historico[0].periodo} (${historico[0].municipio})`
            : "Nenhum relatório emitido nesta sessão"}
        </p>
        <Detalhes titulo="Ver histórico completo">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="text-left py-2 px-3">Código Período</th>
                  <th className="text-left py-2 px-3">Período Auditado</th>
                  <th className="text-left py-2 px-3">Município</th>
                  <th className="text-left py-2 px-3">Tipo de Documento</th>
                  <th className="text-left py-2 px-3">Data de Emissão</th>
                  <th className="text-right py-2 px-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {historico.length > 0 ? (
                  historico.map((r) => (
                    <tr key={r.id} className="border-b border-border/50 hover:bg-muted/50">
                      <td className="py-2.5 px-3 font-mono font-bold text-xs text-primary">{r.periodo}</td>
                      <td className="py-2.5 px-3 text-xs">{r.periodoExtenso || r.periodo}</td>
                      <td className="py-2.5 px-3 font-medium">{r.municipio}</td>
                      <td className="py-2.5 px-3 text-xs text-muted-foreground">{r.tipo}</td>
                      <td className="py-2.5 px-3 text-xs text-muted-foreground">{r.gerado}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          className="text-xs text-primary hover:underline font-medium rounded px-1"
                          onClick={async () => {
                            const { generateRelatorioPDF } = await import("@/lib/generatePDF");
                            const target = allMunicipios.find((mu) => mu.municipio === r.municipio) || m;
                            const targetDiag = gerarDiagnosticoMunicipal(target, allMunicipios, lenteAnalitica);
                            await generateRelatorioPDF(target, { ...extraContexto, diagnostico: targetDiag });
                            toast.success("PDF baixado!");
                          }}
                        >
                          Baixar Novamente
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-xs text-muted-foreground">
                      Nenhum relatório emitido nesta sessão. Clique no botão acima para gerar seu primeiro relatório semestral.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Detalhes>
      </div>
    </div>
  );
}
