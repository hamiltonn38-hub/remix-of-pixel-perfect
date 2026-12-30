import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import { Database, CheckCircle, ExternalLink, Activity, CloudRain, Plus, Trash2 } from "lucide-react";
import { PitsLineChart, PitsBarChart } from "@/components/charts/PitsCharts";
import { getMapBiomasMunicipio } from "@/data/mapbiomas";
import { getConectoresManifest } from "@/lib/provenance";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";
import IndicadorExplicado from "@/components/IndicadorExplicado";

const MESES_PT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export default function Modulo4() {
  const {
    selectedMunicipio: m,
    registrosCampo,
    addRegistroCampo,
    removeRegistroCampo,
  } = usePits();

  const mb = getMapBiomasMunicipio(m.codigoIBGE || m.municipio);
  const conectoresDinamicos = useMemo(() => getConectoresManifest(), []);
  const [periodoSerie, setPeriodoSerie] = useState<"recente" | "completa">("recente");

  const serieCoberturaNativa = useMemo(() => {
    if (!mb) return [];
    const base = periodoSerie === "completa" ? mb.serie_vegetacao_nativa_completa : mb.serie_vegetacao_nativa;
    return base.map((s) => ({
      ano: s.ano,
      cobertura: s.pct,
    }));
  }, [mb, periodoSerie]);

  // Rotulada explicitamente como estimativa derivada (Área MapBiomas × Densidade Média IFN-CE 34,5 t/ha)
  const serieBiomassaDerivada = useMemo(() => {
    if (!mb) return [];
    const base = periodoSerie === "completa" ? mb.serie_vegetacao_nativa_completa : mb.serie_vegetacao_nativa;
    return base.map((s) => ({
      ano: s.ano,
      biomassa_t_ha: Number((m.estoque_biomassa_t_ha * (s.pct / Math.max(1, m.cobertura_nativa_pct))).toFixed(1)),
    }));
  }, [mb, m, periodoSerie]);

  const normalMensalChart = useMemo(() => {
    const arr = m.clima_normal_estacao?.mensal_mm;
    if (!arr || arr.length !== 12) return [];
    return arr.map((mm, idx) => ({
      mes: MESES_PT[idx],
      mm,
    }));
  }, [m.clima_normal_estacao]);

  const estacaoInfo = m.estacao_inmet;
  const registrosMunicipio = registrosCampo.filter((r) => r.municipio === m.municipio);

  const [novoRegistroOpen, setNovoRegistroOpen] = useState(false);
  const [localidadeForm, setLocalidadeForm] = useState("");
  const [responsavelForm, setResponsavelForm] = useState("");
  const [tipoForm, setTipoForm] = useState("Regeneração Natural");
  const [detalhesForm, setDetalhesForm] = useState("");

  const handleSalvarRegistro = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localidadeForm.trim() || !responsavelForm.trim()) {
      toast.error("Preencha a localidade e o responsável.");
      return;
    }

    addRegistroCampo({
      municipio: m.municipio,
      localidade: localidadeForm.trim(),
      responsavel: responsavelForm.trim(),
      tipo: tipoForm,
      detalhes: detalhesForm.trim() || "Vistoria participativa de campo realizada sem anomalias críticas.",
    });
    toast.success(`Registro de campo salvo para ${m.municipio}!`);
    setLocalidadeForm("");
    setResponsavelForm("");
    setDetalhesForm("");
    setNovoRegistroOpen(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Módulo IV — Monitoramento Socioecológico</h1>
        <p className="text-sm text-muted-foreground">
          Monitoramento contínuo integrado com proveniência criptográfica (SHA-256) e séries reais para {m.municipio}
        </p>
      </div>

      {/* Painel Dinâmico de Conectores do MANIFEST.json */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
            Painel de Conectores Oficiais (Gerado Dinamicamente do MANIFEST.json)
          </h2>
          <span className="text-[11px] text-muted-foreground">
            Contagens e datas reais verificadas
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {conectoresDinamicos.map((f) => (
            <div key={f.id} className="pits-card flex flex-col justify-between space-y-2">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database size={16} className="text-primary" />
                    <h3 className="font-semibold text-sm">{f.nome}</h3>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-medium flex items-center gap-1 ${
                      f.status === "Auditado"
                        ? "bg-success/15 text-success"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <CheckCircle size={10} /> {f.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{f.desc}</p>
              </div>

              <div className="pt-2 border-t border-border/40 text-[11px] text-muted-foreground font-mono space-y-1">
                <div className="flex justify-between items-center">
                  <span>Registros auditados:</span>
                  <strong className="text-primary text-xs font-bold">{f.totalVariaveis} variáveis</strong>
                </div>
                <div className="flex justify-between">
                  <span>Última consulta:</span>
                  <span className="text-foreground">{f.dataConsulta}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Séries Históricas com Eixos Separados e Rotulagem Honesta */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Séries Temporais de Cobertura Nativa e Estoque Derivado
          </h2>
          <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-[11px] self-start sm:self-auto">
            <button
              type="button"
              aria-pressed={periodoSerie === "recente"}
              onClick={() => setPeriodoSerie("recente")}
              className={`px-2.5 py-0.5 rounded font-medium ${
                periodoSerie === "recente" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              2018–2025
            </button>
            <button
              type="button"
              aria-pressed={periodoSerie === "completa"}
              onClick={() => setPeriodoSerie("completa")}
              className={`px-2.5 py-0.5 rounded font-medium ${
                periodoSerie === "completa" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              1985–2025 (41 anos)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="pits-card space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="pits-section-title">
                  Série Histórica de Vegetação Nativa ({periodoSerie === "completa" ? "1985–2025" : "2018–2025"})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dado anual direto de sensoriamento remoto (MapBiomas Col. 11)
                </p>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/25 font-semibold font-mono tabular-nums self-start sm:self-auto shrink-0">
                2025: {m.cobertura_nativa_pct}%
              </span>
            </div>

            {serieCoberturaNativa.length > 0 ? (
              <PitsLineChart
                data={serieCoberturaNativa}
                xKey="ano"
                height={240}
                yDomain={[0, 100]}
                yUnit="%"
                lines={[
                  {
                    key: "cobertura",
                    name: "Vegetação Nativa (%)",
                    color: "hsl(var(--secondary))",
                    strokeWidth: 2.5,
                    dotRadius: periodoSerie === "completa" ? 2 : 4,
                  },
                ]}
              />
            ) : (
              <div className="h-[240px] flex items-center justify-center text-xs text-muted-foreground italic">
                Dados indisponíveis
              </div>
            )}

            <FonteInfo variavel="cobertura_vegetal_nativa_2025" codigoIBGE={m.codigoIBGE} selo="MapBiomas" />
          </div>

          <div className="pits-card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="pits-section-title">
                  Estimativa Derivada de Estoque de Biomassa ({periodoSerie === "completa" ? "1985–2025" : "2018–2025"})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Derivação analítica: Área nativa anual (MapBiomas) × densidade média constante do IFN-CE (34,5 t/ha) — não é inventário anual em campo
                </p>
              </div>
              <IndicadorExplicado
                titulo="Estimativa Derivada de Estoque de Biomassa"
                compact
                oQueMede="Projeta a variação de estoque aéreo municipal aplicando a densidade média única do IFN-CE (34,5 t/ha) sobre a série histórica de área nativa do MapBiomas."
                oQueIndicaAqui={`Em ${m.municipio}, o estoque atual equivale a ${m.estoque_biomassa_t_ha} t/ha territoriais (${m.estoque_biomassa_total_t.toLocaleString("pt-BR")} t no município).`}
                comoAfetaPlanejamento={[
                  "Mostra se a trajetória histórica de perda de cobertura reduziu o estoque total de carbono e lenha do município.",
                ]}
                fonte="SFB / IFN-CE (densidade única de referência) cruzado com MapBiomas Col. 11"
                limitacoes="Não captura degradação seletiva sem perda de dossel nem variação anual de crescimento; é uma estimativa proporcional à área."
              />
            </div>

            {serieBiomassaDerivada.length > 0 ? (
              <PitsBarChart
                data={serieBiomassaDerivada}
                xKey="ano"
                yUnit=" t/ha"
                height={240}
                bars={[
                  {
                    key: "biomassa_t_ha",
                    name: "Estoque Derivado (t/ha territorial)",
                    color: "hsl(var(--primary))",
                  },
                ]}
              />
            ) : (
              <div className="h-[240px] flex items-center justify-center text-xs text-muted-foreground italic">
                Dados indisponíveis
              </div>
            )}

            <FonteInfo
              instituicao="Serviço Florestal Brasileiro (IFN-CE) × MapBiomas Col. 11"
              ano={2025}
              dataConsulta="11/10/2026"
              tabela="Estimativa derivada (34,5 t/ha × % nativa anual)"
              selo="SFB"
            />
          </div>
        </div>
      </div>

      {/* Painel Meteorológico INMET: Normal 1991-2020 + Completude 2024 */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CloudRain size={18} className="text-hydro" />
            <div>
              <h2 className="pits-section-title">Clima e Precipitação — INMET (Normal 1991–2020 & BDMEP 2024)</h2>
              <p className="text-xs text-muted-foreground">
                Comparação entre a Normal Climatológica local e a completude horária da estação automática em 2024
              </p>
            </div>
          </div>
          {estacaoInfo && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-hydro/15 text-hydro border border-hydro/25 font-semibold font-mono">
              Est. Automática {estacaoInfo.codigo} ({estacaoInfo.nome}) a {estacaoInfo.distanciaKm} km
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="pits-block p-3">
            <p className="text-[11px] text-muted-foreground font-medium">Normal Climatológica (1991–2020)</p>
            <p className="text-xl font-extrabold text-hydro mt-1 tabular-nums">
              {m.clima_normal_mm !== null ? `${m.clima_normal_mm} mm/ano` : "Dados indisponíveis"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {m.clima_normal_estacao
                ? `Estação WMO ${m.clima_normal_estacao.codigo_wmo} — ${m.clima_normal_estacao.estacao} (${m.clima_normal_estacao.distanciaKm} km)`
                : "Referência regional"}
            </p>
          </div>

          <div className="pits-block p-3">
            <p className="text-[11px] text-muted-foreground font-medium">Precipitação Observada (2024)</p>
            <p className="text-xl font-extrabold text-foreground mt-1">
              {m.clima_2024_valida && m.precipitacao_anual_mm !== null
                ? `${m.precipitacao_anual_mm} mm`
                : "Série 2024 incompleta"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {m.clima_2024_valida
                ? `${m.precipitacao_registros_horarios}h válidas (${m.clima_2024_completude_pct}% — válido pelo critério WMO ≥ 80%)`
                : `Apenas ${m.precipitacao_registros_horarios} de 8.784 h (${m.clima_2024_completude_pct}%). Exigido ≥ 80% pela WMO para evitar falso diagnóstico de seca.`}
            </p>
          </div>

          <div className="pits-block p-3">
            <p className="text-[11px] text-muted-foreground font-medium">Balanço Pluviométrico 2024 vs Normal</p>
            <p className="text-xl font-extrabold text-foreground mt-1">
              {m.clima_2024_valida && m.precipitacao_anual_mm !== null && m.clima_normal_mm
                ? `${(((m.precipitacao_anual_mm - m.clima_normal_mm) / m.clima_normal_mm) * 100).toFixed(1)}%`
                : "Não calculável"}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {m.clima_2024_valida
                ? m.deficit_pluviometrico_2024 && m.deficit_pluviometrico_2024 > 0
                  ? `Déficit de ${(m.deficit_pluviometrico_2024 * 100).toFixed(1)}% (aplicável ao δ_seca)`
                  : "Ano acima ou dentro da Normal 1991–2020"
                : "Requer série anual com completude ≥ 80%"}
            </p>
          </div>
        </div>

        {normalMensalChart.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-foreground">
              Regime Mensal da Normal Climatológica 1991–2020 ({m.clima_normal_estacao?.estacao} — mm/mês)
            </h3>
            <PitsBarChart
              data={normalMensalChart}
              xKey="mes"
              yUnit=" mm"
              height={200}
              bars={[{ key: "mm", name: "Precipitação Média Mensal (mm)", color: "hsl(var(--hydro))" }]}
            />
          </div>
        )}

        <FonteInfo
          variavel="normal_pluviometrica_1991_2020"
          codigoIBGE={m.codigoIBGE}
          selo="INMET"
          integracaoReal={true}
        />
      </div>

      {/* Monitoramento Participativo de Campo */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title flex items-center gap-2">
              <Activity size={18} className="text-primary" />
              Monitoramento Participativo de Campo — {m.municipio}
            </h2>
            <p className="text-xs text-muted-foreground">
              Vistorias comunitárias de regeneração da Caatinga, focos de pressão e apontamentos de campo (exportados nos relatórios)
            </p>
          </div>

          <Dialog open={novoRegistroOpen} onOpenChange={setNovoRegistroOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus size={14} className="mr-1.5" /> Novo Registro de Campo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-card">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <Activity size={18} className="text-primary" />
                  Cadastrar Registro de Vistoria de Campo
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSalvarRegistro} className="space-y-3.5 text-xs">
                <div>
                  <Label htmlFor="campo-municipio" className="text-xs">Município</Label>
                  <Input id="campo-municipio" value={`${m.municipio} — ${m.estado}`} disabled className="text-xs mt-1" />
                </div>
                <div>
                  <Label htmlFor="campo-localidade" className="text-xs">Ponto de Coleta / Localidade *</Label>
                  <Input
                    id="campo-localidade"
                    placeholder="Ex: Área de Caatinga Comunitária"
                    value={localidadeForm}
                    onChange={(e) => setLocalidadeForm(e.target.value)}
                    required
                    className="text-xs mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="campo-responsavel" className="text-xs">Responsável pela Coleta *</Label>
                    <Input
                      id="campo-responsavel"
                      placeholder="Ex: Equipe Técnica / Agente Local"
                      value={responsavelForm}
                      onChange={(e) => setResponsavelForm(e.target.value)}
                      required
                      className="text-xs mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="campo-tipo" className="text-xs">Tipo de Vistoria</Label>
                    <Select value={tipoForm} onValueChange={setTipoForm}>
                      <SelectTrigger id="campo-tipo" className="w-full h-9 text-xs mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem className="text-xs" value="Regeneração Natural">Regeneração Natural</SelectItem>
                        <SelectItem className="text-xs" value="Foco de Corte / Queimada">Foco de Corte / Queimada</SelectItem>
                        <SelectItem className="text-xs" value="Uso da Biomassa e Forragem">Uso da Biomassa e Forragem</SelectItem>
                        <SelectItem className="text-xs" value="Recursos Hídricos e Nascentes">Recursos Hídricos e Nascentes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="campo-detalhes" className="text-xs">Observações e Notas de Campo</Label>
                  <Input
                    id="campo-detalhes"
                    placeholder="Ex: Área em regeneração com brotação de sabiá e catingueira..."
                    value={detalhesForm}
                    onChange={(e) => setDetalhesForm(e.target.value)}
                    className="text-xs mt-1"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setNovoRegistroOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" size="sm" className="bg-primary text-primary-foreground">
                    Salvar Registro
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {registrosMunicipio.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-bold text-foreground">
              {registrosMunicipio.length} registro(s) de campo · último em {registrosMunicipio[0].data}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 px-3">Localidade</th>
                    <th className="text-left py-2 px-3">Tipo de Vistoria</th>
                    <th className="text-left py-2 px-3">Responsável</th>
                    <th className="text-left py-2 px-3">Data</th>
                    <th className="text-left py-2 px-3">Notas de Campo</th>
                    <th className="text-right py-2 px-3">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {registrosMunicipio.map((r) => (
                    <tr key={r.id} className="border-b border-border/40 hover:bg-muted/30">
                      <td className="py-2 px-3 font-semibold text-foreground">{r.localidade}</td>
                      <td className="py-2 px-3">{r.tipo}</td>
                      <td className="py-2 px-3 text-muted-foreground">{r.responsavel}</td>
                      <td className="py-2 px-3 text-muted-foreground">{r.data}</td>
                      <td className="py-2 px-3 text-xs text-muted-foreground max-w-xs truncate" title={r.detalhes}>{r.detalhes}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            removeRegistroCampo(r.id);
                            toast.info("Registro de campo excluído.");
                          }}
                          className="text-destructive hover:opacity-80 p-1 rounded"
                          title="Remover registro"
                          aria-label={`Remover registro de campo em ${r.localidade}`}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-8 border border-dashed border-border rounded-xl text-center bg-muted/10 space-y-2">
            <Activity size={32} className="mx-auto text-muted-foreground/50" />
            <h3 className="text-sm font-semibold text-foreground">Sem registros — aguardando coleta de campo</h3>
            <p className="text-xs text-muted-foreground max-w-lg mx-auto leading-relaxed">
              O módulo de monitoramento participativo em <strong>{m.municipio}</strong> aguarda os registros locais de campo. Cadastre apontamentos acima; eles são sincronizados com os relatórios.
            </p>
          </div>
        )}

        <FonteInfo
          instituicao="Monitoramento Participativo de Campo (Coleta Local)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Cadernos de Campo e Vistorias Comunitárias"
        />
      </div>

      {/* Alinhamento ao PNDBio */}
      <div className="pits-card border-l-4 border-l-secondary space-y-3">
        <div className="flex items-center gap-2">
          <Database size={18} className="text-secondary" />
          <h2 className="pits-section-title">Estratégia Nacional de Bioeconomia (PNDBio) — Evidências e Monitoramento</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          O <strong>PNDBio</strong> (Decreto Federal nº 12.044/2024, Missão 8: <em>Bioeconomia dos Ecossistemas Terrestres e Aquáticos</em>) preconiza sistemas integrados de monitoramento ambiental, rastreabilidade e geração de evidências territoriais baseadas em dados abertos.
        </p>
        <Detalhes titulo="Ver links oficiais">
          <div className="flex gap-3 pt-2">
            <a
              href="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Portal Oficial PNDBio (gov.br/mma)
            </a>
            <a
              href="https://brasil.mapbiomas.org/downloads/estatisticas/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Estatísticas Municipais MapBiomas Brasil
            </a>
          </div>
        </Detalhes>
        <FonteInfo
          instituicao="Ministério do Meio Ambiente e Mudança do Clima (MMA)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Decreto Federal nº 12.044/2024 (Missão 8)"
          url="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
        />
      </div>
    </div>
  );
}
