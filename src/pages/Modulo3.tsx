import { useState, useRef, useMemo } from "react";
import { usePits, type OstromStatus } from "@/context/PitsContext";
import { Users, Coins, ExternalLink, ShieldCheck, Scale, Plus, Trash2, Download, Upload } from "lucide-react";
import { PitsPieChart } from "@/components/charts/PitsCharts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";
import IndicadorExplicado from "@/components/IndicadorExplicado";

// Modalidades qualitativas previstas nos Arts. 3º e 4º da Lei Federal nº 14.119/2021 (SEM percentuais inventados!)
const psaModalidadesLei14119 = [
  {
    nome: "Conservação da Vegetação Nativa (Art. 3º, I)",
    desc: "Manutenção, recuperação ou restauração de áreas de Caatinga e corredores ecológicos.",
    cor: "hsl(var(--secondary))",
  },
  {
    nome: "Regulação Hídrica e Bacias (Art. 3º, II)",
    desc: "Proteção de nascentes, matas ciliares e zonas de recarga em microbacias semiáridas.",
    cor: "hsl(var(--hydro))",
  },
  {
    nome: "Sequestro de Carbono e Fixação (Art. 3º, III)",
    desc: "Captura e retenção de carbono em biomassa florestal manejada e Sistemas Agroflorestais.",
    cor: "hsl(var(--primary))",
  },
  {
    nome: "Conservação da Biodiversidade (Art. 3º, IV)",
    desc: "Proteção de polinizadores, fauna nativa e recursos genéticos da sociobiodiversidade.",
    cor: "hsl(var(--accent))",
  },
];

const ostromPrincipios = [
  { numero: 1, nome: "Limites claramente definidos dos recursos e usuários", foco: "Delimitação cartográfica e reconhecimento dos territórios comunitários" },
  { numero: 2, nome: "Congruência entre regras de apropriação e condições locais", foco: "Harmonização de cotas de extração de lenha com os ciclos climáticos da Caatinga" },
  { numero: 3, nome: "Arranjos de escolha coletiva participativos", foco: "Decisões comunitárias por assembleia e consultas prévias informadas" },
  { numero: 4, nome: "Monitoramento comunitário das regras e estoques", foco: "Vistorias participativas de regeneração, focos de corte e queimadas" },
  { numero: 5, nome: "Sanções graduadas para infrações", foco: "Regimes progressivos de advertência, mediação e reparação de danos" },
  { numero: 6, nome: "Mecanismos acessíveis de resolução de conflitos", foco: "Fóruns locais de conciliação comunitária e mediação extrajudicial" },
  { numero: 7, nome: "Reconhecimento mínimo de direitos de auto-organização", foco: "Legitimação institucional dos acordos comunitários pelos órgãos ambientais" },
  { numero: 8, nome: "Empresas aninhadas (governança em múltiplos níveis)", foco: "Articulação federativa entre comunidade, município, estado e comitês de bacia" },
];

const OSTROM_LABELS: Record<OstromStatus, { label: string; cls: string }> = {
  nao_avaliado: { label: "Não avaliado", cls: "bg-muted text-muted-foreground" },
  cumprido: { label: "Cumprido", cls: "bg-success/15 text-success" },
  parcial: { label: "Parcial", cls: "bg-accent/20 text-accent-readable" },
  nao_cumprido: { label: "Não cumprido", cls: "bg-destructive/15 text-destructive" },
};

export default function Modulo3() {
  const {
    selectedMunicipio: m,
    acordos,
    addAcordo,
    removeAcordo,
    psaContratos,
    addPsaContrato,
    removePsaContrato,
    ostromAvaliacoes,
    setOstromAvaliacao,
    exportFieldBackupJSON,
    importFieldBackupJSON,
  } = usePits();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const acordosMunicipio = acordos.filter((a) => a.municipio === m.municipio);
  const psaMunicipio = psaContratos.filter((p) => p.municipio === m.municipio);
  const ostromMun = ostromAvaliacoes[m.municipio] || {};

  // Gráfico de distribuição de PSA é gerado EXCLUSIVAMENTE quando há contratos reais cadastrados
  const dadosPsaReaisChart = useMemo(() => {
    if (psaMunicipio.length === 0) return [];
    const totalHa = psaMunicipio.reduce((s, p) => s + (p.areaHa || 0), 0);
    if (totalHa <= 0) return [];
    return psaModalidadesLei14119
      .map((mod) => {
        const soma = psaMunicipio
          .filter((p) => p.modalidade === mod.nome)
          .reduce((s, p) => s + p.areaHa, 0);
        return {
          nome: mod.nome,
          valor: Number(((soma / totalHa) * 100).toFixed(1)),
          cor: mod.cor,
        };
      })
      .filter((x) => x.valor > 0);
  }, [psaMunicipio]);

  // Formulário Acordo
  const [novoAcordoOpen, setNovoAcordoOpen] = useState(false);
  const [comunidadeForm, setComunidadeForm] = useState("");
  const [modalidadeForm, setModalidadeForm] = useState("Plano de Manejo Florestal Sustentável (PMFS)");
  const [areaHaForm, setAreaHaForm] = useState("");
  const [responsavelForm, setResponsavelForm] = useState("");

  const handleSalvarAcordo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comunidadeForm.trim() || !areaHaForm.trim()) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }
    addAcordo({
      municipio: m.municipio,
      comunidade: comunidadeForm.trim(),
      modalidade: modalidadeForm,
      areaHa: parseFloat(areaHaForm) || 0,
      responsavel: responsavelForm.trim() || "Associação Comunitária",
    });
    toast.success(`Acordo registrado para ${m.municipio}!`);
    setComunidadeForm("");
    setAreaHaForm("");
    setResponsavelForm("");
    setNovoAcordoOpen(false);
  };

  // Formulário PSA
  const [novoPsaOpen, setNovoPsaOpen] = useState(false);
  const [psaProjetoForm, setPsaProjetoForm] = useState("");
  const [psaModalidadeForm, setPsaModalidadeForm] = useState(psaModalidadesLei14119[0].nome);
  const [psaAreaForm, setPsaAreaForm] = useState("");
  const [psaRecursoForm, setPsaRecursoForm] = useState("");
  const [psaFamiliasForm, setPsaFamiliasForm] = useState("");

  const handleSalvarPsa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!psaProjetoForm.trim() || !psaAreaForm.trim()) {
      toast.error("Preencha os campos obrigatórios do projeto de PSA.");
      return;
    }
    addPsaContrato({
      municipio: m.municipio,
      projeto: psaProjetoForm.trim(),
      modalidade: psaModalidadeForm,
      areaHa: parseFloat(psaAreaForm) || 0,
      recursoAnual: parseFloat(psaRecursoForm) || 0,
      familias: parseInt(psaFamiliasForm) || 0,
    });
    toast.success(`Iniciativa de PSA registrada para ${m.municipio}!`);
    setPsaProjetoForm("");
    setPsaAreaForm("");
    setPsaRecursoForm("");
    setPsaFamiliasForm("");
    setNovoPsaOpen(false);
  };

  const handleExportBackup = () => {
    const json = exportFieldBackupJSON();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pits_cadastros_campo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup JSON dos cadastros de campo exportado!");
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importFieldBackupJSON(text);
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Módulo III — Governança Participativa</h1>
          <p className="text-sm text-muted-foreground">
            Arranjos institucionais de base comunitária, governança de bens comuns e instrumentos de incentivo econômico em {m.municipio}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={handleExportBackup}>
            <Download size={14} className="mr-1.5" /> Exportar Backup (JSON)
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} className="mr-1.5" /> Importar Backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportBackup}
            className="hidden"
          />
        </div>
      </div>

      {/* Indicadores Auditados de Governança */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="pits-card flex flex-col justify-between text-center">
          <div className="space-y-1">
            <div className="flex justify-end">
              <IndicadorExplicado
                sigla="IGL"
                titulo="Índice de Gestão de Resíduos e Associativismo"
                compact
                oQueMede="Média equiponderada (50% IQM Resíduos + 50% Associativismo Rural) usada como proxy institucional municipal."
                oQueIndicaAqui={`${m.municipio} possui IGL ${m.IGL.toFixed(2)} (IQM ${m.iqm_residuos.toFixed(2)} e ${m.associativismo_pct}% de associativismo rural).`}
                comoAfetaPlanejamento={[
                  "Municípios com associativismo alto têm base comunitária pronta para acordos de manejo e projetos coletivos de PSA.",
                ]}
                fonte="IPECE/SEMA-CE (IQM 2026) & IBGE Censo Agropecuário 2017"
              />
            </div>
            <p className="pits-label text-[11px]">Índice IGL (Resíduos & Assoc.)</p>
            <p className="pits-metric text-xl sm:text-2xl">{m.IGL.toFixed(2)}</p>
            <p className="text-[11px] text-muted-foreground">50% IQM + 50% Associativismo</p>
          </div>
          <FonteInfo variavel="iqm_residuos_solidos" codigoIBGE={m.codigoIBGE} />
        </div>

        <div className="pits-card flex flex-col justify-between text-center">
          <div className="space-y-1">
            <p className="pits-label text-[11px]">IQM Resíduos Sólidos (IPECE)</p>
            <p className="pits-metric text-xl sm:text-2xl">IQM {m.iqm_residuos.toFixed(2)}</p>
            <p className="text-[11px] text-muted-foreground">
              Cota ICMS Ambiental: {m.iqm_coeficiente_icms.toFixed(4)}%
            </p>
          </div>
          <FonteInfo variavel="icms_socioambiental_coeficiente_pct" codigoIBGE={m.codigoIBGE} selo="IPECE" />
        </div>

        <div className="pits-card flex flex-col justify-between text-center">
          <div className="space-y-1">
            <p className="pits-label text-[11px]">Acordos de Manejo Cadastrados</p>
            <p className="pits-metric text-xl sm:text-2xl text-primary">
              {acordosMunicipio.length > 0 ? `${acordosMunicipio.length} ativos` : "Sem registros"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {acordosMunicipio.length > 0
                ? `${acordosMunicipio.reduce((s, a) => s + a.areaHa, 0).toFixed(1)} ha cadastrados neste dispositivo`
                : "Aguardando coleta de campo local"}
            </p>
          </div>
          <FonteInfo
            instituicao="Cadastro Participativo Local"
            ano={2026}
            dataConsulta="11/10/2026"
            tabela="Acordos Comunitários de Manejo (offline-first)"
          />
        </div>

        <div className="pits-card flex flex-col justify-between text-center">
          <div className="space-y-1">
            <p className="pits-label text-[11px]">Associativismo Rural (Censo)</p>
            <p className="pits-metric text-xl sm:text-2xl">{m.associativismo_pct}%</p>
            <p className="text-[11px] text-muted-foreground">Estabelecimentos vinculados a associações/sindicatos</p>
          </div>
          <FonteInfo variavel="safs_censoagro2017" codigoIBGE={m.codigoIBGE} selo="IBGE" />
        </div>
      </div>

      {/* Cadastro de Acordos Comunitários */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Acordos Comunitários de Manejo e Conservação Territorial</h2>
            <p className="text-xs text-muted-foreground">
              Cadastro local sincronizado com os Relatórios PDF/CSV para áreas sob compromisso comunitário em {m.municipio}
            </p>
          </div>

          <Dialog open={novoAcordoOpen} onOpenChange={setNovoAcordoOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus size={14} className="mr-1.5" /> Cadastrar Acordo de Manejo
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-card">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <ShieldCheck size={18} className="text-primary" />
                  Cadastrar Acordo Comunitário de Manejo
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSalvarAcordo} className="space-y-3.5 text-xs">
                <div>
                  <Label htmlFor="municipio-display" className="text-xs">Município</Label>
                  <Input id="municipio-display" value={`${m.municipio} — ${m.estado}`} disabled className="text-xs mt-1" />
                </div>
                <div>
                  <Label htmlFor="comunidade" className="text-xs">Nome da Comunidade / Território *</Label>
                  <Input
                    id="comunidade"
                    placeholder="Ex: Associação de Produtores"
                    value={comunidadeForm}
                    onChange={(e) => setComunidadeForm(e.target.value)}
                    required
                    className="text-xs mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="modalidade" className="text-xs">Modalidade de Manejo Sustentável</Label>
                  <Select value={modalidadeForm} onValueChange={setModalidadeForm}>
                    <SelectTrigger id="modalidade" className="w-full h-9 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem className="text-xs" value="Plano de Manejo Florestal Sustentável (PMFS)">Plano de Manejo Florestal Sustentável (PMFS)</SelectItem>
                      <SelectItem className="text-xs" value="Regeneração Natural Assistida">Regeneração Natural Assistida</SelectItem>
                      <SelectItem className="text-xs" value="Agrofloresta Comunitária (SAF)">Agrofloresta Comunitária (SAF)</SelectItem>
                      <SelectItem className="text-xs" value="Proteção de Nascentes e Olhos d'Água">Proteção de Nascentes e Olhos d'Água</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="area" className="text-xs">Área sob Manejo (ha) *</Label>
                    <Input
                      id="area"
                      type="number"
                      step="0.1"
                      placeholder="Ex: 120"
                      value={areaHaForm}
                      onChange={(e) => setAreaHaForm(e.target.value)}
                      required
                      className="text-xs mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="responsavel" className="text-xs">Responsável / Entidade</Label>
                    <Input
                      id="responsavel"
                      placeholder="Ex: Associação Comunitária"
                      value={responsavelForm}
                      onChange={(e) => setResponsavelForm(e.target.value)}
                      className="text-xs mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setNovoAcordoOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" size="sm" className="bg-primary text-primary-foreground">
                    Salvar Acordo
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {acordosMunicipio.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-bold text-foreground">
              {acordosMunicipio.length} acordo(s) · {acordosMunicipio.reduce((s, i) => s + i.areaHa, 0).toFixed(1)} ha sob manejo
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 px-3">Comunidade / Território</th>
                    <th className="text-left py-2 px-3">Modalidade</th>
                    <th className="text-right py-2 px-3">Área (ha)</th>
                    <th className="text-left py-2 px-3">Entidade Responsável</th>
                    <th className="text-left py-2 px-3">Cadastrado em</th>
                    <th className="text-right py-2 px-3">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {acordosMunicipio.map((item) => (
                    <tr key={item.id} className="border-b border-border/40 hover:bg-muted/30">
                      <td className="py-2.5 px-3 font-semibold text-foreground">{item.comunidade}</td>
                      <td className="py-2.5 px-3">{item.modalidade}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-secondary">{item.areaHa.toFixed(1)} ha</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{item.responsavel}</td>
                      <td className="py-2.5 px-3 text-muted-foreground">{item.dataRegistro}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            removeAcordo(item.id);
                            toast.info("Registro removido.");
                          }}
                          className="text-destructive hover:text-destructive/80 transition-colors p-1 rounded"
                          title="Remover acordo"
                          aria-label={`Remover acordo de ${item.comunidade}`}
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
            <ShieldCheck size={32} className="mx-auto text-muted-foreground/50" />
            <h3 className="text-sm font-semibold text-foreground">Sem registros — aguardando coleta de campo</h3>
            <p className="text-xs text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Não constam acordos comunitários públicos registrados para <strong>{m.municipio}</strong>. Os cadastros feitos aqui são salvos no dispositivo (exportáveis em JSON) e incluídos automaticamente no PDF/CSV oficial.
            </p>
          </div>
        )}

        <FonteInfo
          instituicao="Cadastro Comunitário Territorial (Coleta Local)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Acordos Comunitários de Manejo da Caatinga"
        />
      </div>

      {/* Modalidades Normativas de PSA (Lei 14.119/2021) — SEM percentuais inventados */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-primary" />
            <div>
              <h2 className="pits-section-title">
                Modalidades de Pagamento por Serviços Ambientais (Lei 14.119/2021 — PNPSA)
              </h2>
              <p className="text-xs text-muted-foreground">
                A lei define modalidades qualitativas (sem percentuais fixos). O gráfico de distribuição só aparece quando há contratos reais cadastrados.
              </p>
            </div>
          </div>

          <Dialog open={novoPsaOpen} onOpenChange={setNovoPsaOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="border-primary/40 text-primary hover:bg-primary/10">
                <Plus size={14} className="mr-1.5" /> Registrar Iniciativa de PSA
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-card">
              <DialogHeader>
                <DialogTitle className="text-base flex items-center gap-2">
                  <Coins size={18} className="text-primary" />
                  Cadastrar Iniciativa / Contrato de PSA
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSalvarPsa} className="space-y-3.5 text-xs">
                <div>
                  <Label htmlFor="psa-projeto" className="text-xs">Título do Projeto / Contrato *</Label>
                  <Input
                    id="psa-projeto"
                    placeholder="Ex: Conservação de Nascentes"
                    value={psaProjetoForm}
                    onChange={(e) => setPsaProjetoForm(e.target.value)}
                    required
                    className="text-xs mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="psa-modalidade" className="text-xs">Modalidade (Lei 14.119/2021)</Label>
                  <Select value={psaModalidadeForm} onValueChange={setPsaModalidadeForm}>
                    <SelectTrigger id="psa-modalidade" className="w-full h-9 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {psaModalidadesLei14119.map((t) => (
                        <SelectItem key={t.nome} value={t.nome} className="text-xs">{t.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <Label htmlFor="psa-area" className="text-xs">Área (ha) *</Label>
                    <Input
                      id="psa-area"
                      type="number"
                      step="0.1"
                      placeholder="Ex: 80"
                      value={psaAreaForm}
                      onChange={(e) => setPsaAreaForm(e.target.value)}
                      required
                      className="text-xs mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="psa-recurso" className="text-xs">Valor (R$/ano)</Label>
                    <Input
                      id="psa-recurso"
                      type="number"
                      step="1000"
                      placeholder="Ex: 50000"
                      value={psaRecursoForm}
                      onChange={(e) => setPsaRecursoForm(e.target.value)}
                      className="text-xs mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="psa-familias" className="text-xs">Famílias</Label>
                    <Input
                      id="psa-familias"
                      type="number"
                      placeholder="Ex: 25"
                      value={psaFamiliasForm}
                      onChange={(e) => setPsaFamiliasForm(e.target.value)}
                      className="text-xs mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setNovoPsaOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" size="sm" className="bg-primary text-primary-foreground">
                    Salvar Iniciativa
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Cards qualitativos das modalidades legais */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {psaModalidadesLei14119.map((item) => (
            <div key={item.nome} className="pits-block p-3 space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ background: item.cor }} />
                <span className="font-semibold text-foreground">{item.nome}</span>
              </div>
              <p className="text-muted-foreground pl-5 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>

        {psaMunicipio.length > 0 ? (
          <div className="pt-3 border-t border-border/40 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
              {dadosPsaReaisChart.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold mb-2">
                    Distribuição por Área Cadastrada em {m.municipio}
                  </h4>
                  <PitsPieChart data={dadosPsaReaisChart} dataKey="valor" nameKey="nome" height={220} />
                </div>
              )}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold">Projetos de PSA Cadastrados em {m.municipio}</h4>
                <p className="text-sm font-bold text-foreground">
                  {psaMunicipio.length} projeto(s) · {psaMunicipio.reduce((s, i) => s + i.areaHa, 0).toFixed(1)} ha · R${" "}
                  {psaMunicipio.reduce((s, i) => s + i.recursoAnual, 0).toLocaleString("pt-BR")}/ano
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="text-left py-1.5 px-2">Projeto</th>
                        <th className="text-right py-1.5 px-2">Área (ha)</th>
                        <th className="text-right py-1.5 px-2">R$/ano</th>
                        <th className="text-right py-1.5 px-2">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {psaMunicipio.map((item) => (
                        <tr key={item.id} className="border-b border-border/40 hover:bg-muted/30">
                          <td className="py-2 px-2 font-medium">{item.projeto}</td>
                          <td className="py-2 px-2 text-right font-mono font-semibold">{item.areaHa.toFixed(1)} ha</td>
                          <td className="py-2 px-2 text-right font-mono text-primary">
                            R$ {item.recursoAnual.toLocaleString("pt-BR")}
                          </td>
                          <td className="py-2 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                removePsaContrato(item.id);
                                toast.info("Registro de PSA removido.");
                              }}
                              className="text-destructive hover:opacity-80 p-1 rounded"
                              title="Remover projeto"
                              aria-label={`Remover projeto ${item.projeto}`}
                            >
                              <Trash2 size={12} aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 border border-dashed border-border rounded-lg text-center bg-muted/10 text-xs text-muted-foreground">
            Sem registros de contratos ou repasses de PSA cadastrados para {m.municipio} — aguardando coleta de campo.
          </div>
        )}

        <FonteInfo
          instituicao="Lei Federal nº 14.119/2021 (PNPSA)"
          ano={2021}
          dataConsulta="11/10/2026"
          tabela="Arts. 3º e 4º — Política Nacional de Pagamento por Serviços Ambientais"
          url="https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14119.htm"
        />
      </div>

      {/* Princípios de Ostrom (1990) com autoavaliação participativa opcional */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Scale size={18} className="text-primary" />
            <h2 className="pits-section-title">
              Princípios de Ostrom (1990) para Governança de Recursos de Uso Comum
            </h2>
          </div>
          <IndicadorExplicado
            titulo="8 Princípios de Elinor Ostrom (1990)"
            compact
            oQueMede="Critérios institucionais que explicam por que certas comunidades gerem florestas, águas e pastagens comuns de forma sustentável ao longo do tempo."
            oQueIndicaAqui={`Por padrão, todos os princípios iniciam como "Não avaliado" em ${m.municipio}. Durante oficinas participativas, a equipe pode registrar o status observado localmente.`}
            comoAfetaPlanejamento={[
              "Princípios ausentes (ex.: falta de monitoramento comunitário ou resolução de conflitos) devem ser fortalecidos antes de firmar contratos de PSA ou manejo coletivo.",
            ]}
            fonte="Ostrom, E. (1990) — Governing the Commons (Cambridge Univ. Press; Nobel de Economia 2009)"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Por rigor metodológico, nenhum princípio recebe status automático sem vistoria. Use o seletor em cada princípio para registrar o diagnóstico participativo de <strong>{m.municipio}</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ostromPrincipios.map((p) => {
            const atual = ostromMun[p.numero]?.status ?? "nao_avaliado";
            const badge = OSTROM_LABELS[atual];
            return (
              <div key={p.numero} className="pits-block p-3 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-mono tabular-nums font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0">
                      #{p.numero}
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold leading-tight text-foreground">{p.nome}</h4>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{p.foco}</p>
                    </div>
                  </div>
                  <Select
                    value={atual}
                    onValueChange={(val) =>
                      setOstromAvaliacao(m.municipio, p.numero, {
                        status: val as OstromStatus,
                        observacao: "",
                        data: new Date().toLocaleDateString("pt-BR"),
                      })
                    }
                  >
                    <SelectTrigger
                      aria-label={`Status do princípio de Ostrom ${p.numero}: ${p.nome}`}
                      className={`w-full sm:w-32 h-7 text-[10px] font-medium border-border/60 shrink-0 ${badge.cls}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nao_avaliado" className="text-xs">Não avaliado</SelectItem>
                      <SelectItem value="cumprido" className="text-xs">Cumprido</SelectItem>
                      <SelectItem value="parcial" className="text-xs">Parcial</SelectItem>
                      <SelectItem value="nao_cumprido" className="text-xs">Não cumprido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
        </div>

        <FonteInfo
          instituicao="Ostrom, Elinor (1990) — Governing the Commons (Nobel 2009)"
          ano={1990}
          dataConsulta="11/10/2026"
          tabela="Design Principles for Common-Pool Resource Institutions"
          url="https://doi.org/10.1017/CBO9780511807763"
        />
      </div>

      {/* Alinhamento ao PNDBio */}
      <div className="pits-card border-l-4 border-l-secondary space-y-3">
        <div className="flex items-center gap-2">
          <Users size={18} className="text-secondary" />
          <h2 className="pits-section-title">Estratégia Nacional de Bioeconomia (PNDBio) — Governança Comunitária</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          O <strong>PNDBio</strong> (Decreto Federal nº 12.044/2024, Eixo 1: <em>Sociobioeconomia e Ativos Ambientais</em>, Missão 1: <em>Negócios da Sociobioeconomia</em>) determina o protagonismo de agricultores familiares e comunidades tradicionais na gestão e partilha de benefícios dos ativos ecossistêmicos.
        </p>
        <Detalhes titulo="Ver links oficiais">
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Portal Oficial PNDBio (gov.br/mma)
            </a>
            <a
              href="https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14119.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Lei Federal nº 14.119/2021 (PNPSA)
            </a>
          </div>
        </Detalhes>
        <FonteInfo
          instituicao="Ministério do Meio Ambiente e Mudança do Clima (MMA)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Decreto Federal nº 12.044/2024 (Eixo 1, Missão 1)"
          url="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
        />
      </div>
    </div>
  );
}
