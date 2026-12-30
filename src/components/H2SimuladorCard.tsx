import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import {
  calcRotaA,
  calcRotaB,
  calcBiogasRebanhoPPM,
  limiteEstequiometricoRotaB,
} from "@/lib/calcH2";
import {
  TECNOLOGIAS_H2,
  ESPECIES_H2,
} from "@/data/h2ParametrosData";
import {
  Atom,
  Flame,
  Droplets,
  Zap,
  Info,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import Detalhes from "@/components/Detalhes";
import IncertezaSateliteCard from "@/components/bioenergia/IncertezaSateliteCard";
import { calcIncertezaH2MC } from "@/lib/calcSensibilidade";

export default function H2SimuladorCard() {
  const { selectedMunicipio: m, litParams } = usePits();

  const [rota, setRota] = useState<"ROTA_A" | "ROTA_B">("ROTA_A");
  const [tecnologiaId, setTecnologiaId] = useState<string>("gasificacao_vapor");
  const [especieId, setEspecieId] = useState<string>("sabia");
  const [fracaoManejo, setFracaoManejo] = useState<number>(0.20);
  const [areaPalmaHa, setAreaPalmaHa] = useState<number>(250);
  const [fatorColetaRebanho, setFatorColetaRebanho] = useState<number>(0.15);
  const [modoBiogas, setModoBiogas] = useState<"ppm" | "manual">("ppm");
  const [volumeCH4Manual, setVolumeCH4Manual] = useState<number>(100000);

  const tecnologiasRotaA = useMemo(
    () => TECNOLOGIAS_H2.filter((t) => t.rota === "ROTA_A"),
    []
  );
  const tecnologiaAtual = useMemo(
    () => TECNOLOGIAS_H2.find((t) => t.id === tecnologiaId) || TECNOLOGIAS_H2[0],
    [tecnologiaId]
  );
  const especieAtual = useMemo(
    () => ESPECIES_H2.find((e) => e.id === especieId) || ESPECIES_H2[0],
    [especieId]
  );

  const isCultivoAgricola = especieAtual.tipoBiomassa === "cultivo_agricola";

  // Produtividade coerente com a espécie: Caatinga nativa usa litParams.Y_i (padrão 2,1 t/ha/ano PMFS);
  // Palma forrageira usa área agrícola simulada (não vegetação nativa!) e produtividade seca de cultivo (15 t/ha/ano).
  const areaBaseRotaA = isCultivoAgricola ? areaPalmaHa : m.area_nativa_ha;
  const fracaoEfetiva = isCultivoAgricola ? 1.0 : fracaoManejo;
  const produtividadeBase = isCultivoAgricola
    ? especieAtual.produtividadeRef_t_ha_ano
    : litParams.Y_i;
  // produtividadeBase (litParams.Y_i para nativa e produtividadeRef_t_ha_ano = 15,0 t/ha/ano para palma)
  // já é expressa em MATÉRIA SECA (para palma, 15,0 t MS/ha/ano ≈ ~167 t/ha/ano frescos a 91% de umidade),
  // portanto u_i = 0 evita descontar (1 - 0,91) duas vezes em calcRotaA.
  const umidadeBase = 0;

  const resultadosRotaA = useMemo(() => {
    const pci = especieAtual.pci_mj_kg.tipico;
    const min = calcRotaA(areaBaseRotaA, produtividadeBase, fracaoEfetiva, umidadeBase, tecnologiaAtual.rendimento.min, pci);
    const tipico = calcRotaA(areaBaseRotaA, produtividadeBase, fracaoEfetiva, umidadeBase, tecnologiaAtual.rendimento.tipico, pci);
    const max = calcRotaA(areaBaseRotaA, produtividadeBase, fracaoEfetiva, umidadeBase, tecnologiaAtual.rendimento.max, pci);
    return { min, tipico, max };
  }, [areaBaseRotaA, produtividadeBase, fracaoEfetiva, umidadeBase, tecnologiaAtual, especieAtual]);

  // Potencial teórico de metano a partir dos rebanhos reais do IBGE PPM (IPCC 2019)
  const biogasRebanho = useMemo(
    () => calcBiogasRebanhoPPM(m.pecuaria_ppm, fatorColetaRebanho, 0.65),
    [m.pecuaria_ppm, fatorColetaRebanho]
  );

  const rotaBPpmIndisponivel = modoBiogas === "ppm" && biogasRebanho === null;
  const volumeCH4Ativo =
    modoBiogas === "ppm"
      ? (biogasRebanho?.ch4_recuperavel_nm3_ano ?? null)
      : volumeCH4Manual;

  const resultadosRotaB = useMemo(() => {
    if (volumeCH4Ativo === null) {
      return { min: null, tipico: null, max: null };
    }
    const tecBiogas = TECNOLOGIAS_H2.find((t) => t.id === "reforma_biogas")!;
    const min = calcRotaB(volumeCH4Ativo, tecBiogas.rendimento.min, 0.25);
    const tipico = calcRotaB(volumeCH4Ativo, tecBiogas.rendimento.tipico, 0.18);
    const max = calcRotaB(volumeCH4Ativo, tecBiogas.rendimento.max, 0.10);
    return { min, tipico, max };
  }, [volumeCH4Ativo]);

  const incertezaH2RotaA = useMemo(
    () =>
      calcIncertezaH2MC(
        {
          rota: "ROTA_A",
          areaHa: areaBaseRotaA,
          produtividadeBase,
          fracaoManejo: fracaoEfetiva,
          isCultivoAgricola,
          rendimento: {
            min: tecnologiaAtual.rendimento.min,
            tipico: tecnologiaAtual.rendimento.tipico,
            max: tecnologiaAtual.rendimento.max,
          },
          tetoEstequiometricoKgKg: especieAtual.limiteEstequiometrico_kg_kg,
          pciBiomassa: especieAtual.pci_mj_kg.tipico,
        },
        { amostrasBase: 512, seed: 42 }
      ),
    [areaBaseRotaA, produtividadeBase, fracaoEfetiva, isCultivoAgricola, tecnologiaAtual, especieAtual]
  );

  const incertezaH2RotaB = useMemo(
    () =>
      calcIncertezaH2MC(
        {
          rota: "ROTA_B",
          modoBiogas,
          rebanho: m.pecuaria_ppm,
          fatorColeta: fatorColetaRebanho,
          volumeCH4Manual,
        },
        { amostrasBase: 512, seed: 42 }
      ),
    [modoBiogas, m.pecuaria_ppm, fatorColetaRebanho, volumeCH4Manual]
  );

  return (
    <div className="pits-card space-y-5 border-primary/20 shadow-sm">
      {/* Cabeçalho com Aviso Metodológico Obrigatório (Guarda b) */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-hydro/10 text-hydro">
              <Atom size={22} />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Simulação de Potencial de Hidrogênio Renovável (H₂ de Biomassa)
              </h2>
              <p className="text-xs text-muted-foreground">
                Modelagem estequiométrica e termoquímica isolada do IPSE (ΔIPSE = 0)
              </p>
            </div>
          </div>

          <IndicadorExplicado
            titulo="Simulador de Hidrogênio (Rota A e Rota B)"
            compact
            oQueMede="Estima o potencial teórico-tecnológico de hidrogênio (H₂) por gaseificação de biomassa sólida (Rota A) ou reforma a vapor de biogás (Rota B), respeitando a conservação de massa e energia."
            oQueIndicaAqui={
              rota === "ROTA_A"
                ? `Para ${especieAtual.nomePopular} em ${m.municipio}, o regime típico projeta ${
                    resultadosRotaA.tipico?.massa_h2_kg_ano
                      ? (resultadosRotaA.tipico.massa_h2_kg_ano / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })
                      : "—"
                  } t H₂/ano e exige pelo menos ${
                    resultadosRotaA.tipico?.demanda_agua_m3_ano.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) ?? "—"
                  } m³/ano de água apenas para a reação química.`
                : `Com base no rebanho real do IBGE PPM em ${m.municipio} (${(
                    m.pecuaria_ppm.bovino +
                    m.pecuaria_ppm.caprino +
                    m.pecuaria_ppm.ovino +
                    m.pecuaria_ppm.suino
                  ).toLocaleString("pt-BR")} cabeças) e coleta de ${(fatorColetaRebanho * 100).toFixed(0)}%, o potencial teórico recuperável de CH₄ é ${
                    volumeCH4Ativo !== null ? `${volumeCH4Ativo.toLocaleString("pt-BR")} Nm³/ano` : "Dados indisponíveis"
                  }.`
            }
            comoAfetaPlanejamento={[
              "Permite comparar a escala energética teórica e verificar se há restrição hídrica no semiárido antes de propor projetos-piloto.",
              "Não altera o IPSE oficial municipal e não pressupõe viabilidade comercial imediata.",
            ]}
            formula="Rota A: M_H2 = A·Y·f·(1-u)·y_H2 | Rota B: CH₄ + 2 H₂O → CO₂ + 4 H₂ | PCI(H₂) = 120 MJ/kg"
            fonte="IEA Bioenergy Task 33; Maggio et al. (2024); Singh et al. (2025) Energies; IPCC (2019); IBGE PPM"
            limitacoes="Não modela CAPEX/OPEX, logística de coleta nem purificação hídrica completa (apenas água estequiométrica mínima de reação)."
          />
        </div>

        <div className="p-2.5 rounded-md pits-alert-warning text-xs flex items-center gap-2 font-medium">
          <AlertTriangle size={16} className="shrink-0" aria-hidden="true" />
          <span>
            <strong>Aviso Metodológico Obrigatório:</strong> Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial.
          </span>
        </div>
      </div>

      {/* Seleção de Rota Tecnológica */}
      <Tabs
        value={rota}
        onValueChange={(v) => {
          setRota(v as "ROTA_A" | "ROTA_B");
          if (v === "ROTA_B") {
            setTecnologiaId("reforma_biogas");
          } else {
            setTecnologiaId("gasificacao_vapor");
          }
        }}
      >
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 h-auto gap-1">
          <TabsTrigger value="ROTA_A" className="flex items-center justify-center gap-2 py-2 whitespace-normal text-center text-xs sm:text-sm">
            <Flame size={16} className="shrink-0" aria-hidden="true" />
            <span>Rota A: Biomassa Sólida (Gaseificação)</span>
          </TabsTrigger>
          <TabsTrigger value="ROTA_B" className="flex items-center justify-center gap-2 py-2 whitespace-normal text-center text-xs sm:text-sm">
            <Zap size={16} className="shrink-0" aria-hidden="true" />
            <span>Rota B: Biogás (Reforma a Vapor / BSR)</span>
          </TabsTrigger>
        </TabsList>

        {/* -------------------- CONTEÚDO ROTA A -------------------- */}
        <TabsContent value="ROTA_A" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3.5 bg-muted/30 rounded-lg border border-border/60">
            {/* Seletor de Tecnologia */}
            <div className="space-y-1.5">
              <label htmlFor="h2-select-tecnologia" className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Tecnologia de Conversão</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono tabular-nums">
                  TRL {tecnologiaAtual.trl.tipico} (IEA)
                </span>
              </label>
              <Select value={tecnologiaId} onValueChange={setTecnologiaId}>
                <SelectTrigger id="h2-select-tecnologia" aria-label="Tecnologia de conversão de hidrogênio" className="text-xs">
                  <SelectValue placeholder="Selecione a tecnologia" />
                </SelectTrigger>
                <SelectContent>
                  {tecnologiasRotaA.map((t) => (
                    <SelectItem key={t.id} value={t.id} className="text-xs">
                      {t.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">{tecnologiaAtual.condicoes}</p>
            </div>

            {/* Seletor de Espécie */}
            <div className="space-y-1.5">
              <label htmlFor="h2-select-especie" className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Espécie / Matéria-Prima</span>
                <span className="text-[10px] text-muted-foreground font-mono tabular-nums">
                  PCI: {especieAtual.pci_mj_kg.tipico} MJ/kg
                </span>
              </label>
              <Select value={especieId} onValueChange={setEspecieId}>
                <SelectTrigger id="h2-select-especie" aria-label="Espécie ou matéria-prima de biomassa" className="text-xs">
                  <SelectValue placeholder="Selecione a espécie" />
                </SelectTrigger>
                <SelectContent>
                  {ESPECIES_H2.map((e) => (
                    <SelectItem key={e.id} value={e.id} className="text-xs">
                      {e.nomePopular} ({e.nomeCientifico})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground">
                Base seca: C {especieAtual.carbono_pct}%, H {especieAtual.hidrogenio_pct}%, O {especieAtual.oxigenio_pct}%
                {isCultivoAgricola ? ` • Umidade na colheita: ${especieAtual.umidade_colheita_pct.tipico}%` : ""}
              </p>
            </div>

            {/* Controle condicional: Fração PMFS para Caatinga nativa OU Área Cultivada para Palma */}
            {isCultivoAgricola ? (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span>Área Cultivada Simulada (ha)</span>
                  <span className="text-primary font-mono tabular-nums">{areaPalmaHa.toLocaleString("pt-BR")} ha</span>
                </div>
                <Slider
                  aria-label="Área cultivada simulada de palma em hectares"
                  value={[areaPalmaHa]}
                  min={50}
                  max={2000}
                  step={50}
                  onValueChange={(val) => setAreaPalmaHa(val[0])}
                  className="mt-2"
                />
                <p className="text-[10px] text-accent-readable">
                  Palma forrageira é cultivo agrícola (não usa área de mata nativa). Produtividade adotada: {especieAtual.produtividadeRef_t_ha_ano} t de matéria seca/ha/ano (equiv. a ~167 t/ha/ano de cladódios frescos a 91% de umidade — exige secagem/desidratação prévia antes da gaseificação).
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span>Fração sob Manejo Sustentável (fᵢ)</span>
                  <span className="text-primary font-mono tabular-nums">{(fracaoManejo * 100).toFixed(0)}% da área</span>
                </div>
                <Slider
                  aria-label="Fração sob manejo sustentável da área nativa"
                  value={[fracaoManejo * 100]}
                  min={5}
                  max={30}
                  step={5}
                  onValueChange={(val) => setFracaoManejo(val[0] / 100)}
                  className="mt-2"
                />
                <p className="text-[10px] text-muted-foreground">
                  Atenção: a colheita sustentável (padrão 20%) pressupõe Plano de Manejo Florestal Sustentável (PMFS) em talhões rotativos de 15–20 anos licenciado pela SEMACE/SFB com emissão de DOF/SINAFLOR.
                </p>
              </div>
            )}
          </div>

          {/* Dados Territoriais Aplicados */}
          <div className="p-3 bg-secondary/5 rounded-lg border border-secondary/25 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              {isCultivoAgricola ? (
                <>
                  <span className="text-muted-foreground">Área Agrícola Simulada (Palma): </span>
                  <strong className="text-foreground">{areaPalmaHa.toLocaleString("pt-BR")} ha</strong>
                  <span className="text-muted-foreground"> (sem uso de Caatinga nativa)</span>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground">Vegetação Nativa Elegível (MapBiomas Col. 11): </span>
                  <strong className="text-foreground">{m.area_nativa_ha.toLocaleString("pt-BR")} ha</strong>
                  <span className="text-muted-foreground">
                    {" "}
                    (Yᵢ={produtividadeBase} t/ha/ano • {m.municipio})
                  </span>
                </>
              )}
            </div>
            <div>
              <span className="text-muted-foreground">Teto Estequiométrico Mássico: </span>
              <strong className="font-mono text-secondary">
                {especieAtual.limiteEstequiometrico_kg_kg} kg H₂/kg biomassa
              </strong>
            </div>
          </div>

          {/* Resultados em Faixas */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Resultados da Simulação por Regime Tecnológico
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  regime: "Conservador",
                  sub: `Rendimento: ${tecnologiaAtual.rendimento.min} kg H₂/kg`,
                  data: resultadosRotaA.min,
                  destaque: false,
                },
                {
                  regime: "Típico (Referência)",
                  sub: `Rendimento: ${tecnologiaAtual.rendimento.tipico} kg H₂/kg`,
                  data: resultadosRotaA.tipico,
                  destaque: true,
                },
                {
                  regime: "Otimista",
                  sub: `Rendimento: ${tecnologiaAtual.rendimento.max} kg H₂/kg`,
                  data: resultadosRotaA.max,
                  destaque: false,
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between space-y-3 ${
                    card.destaque
                      ? "border-primary/50 bg-primary/5 shadow-sm"
                      : "border-border/60 bg-muted/20"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-foreground">{card.regime}</span>
                      {card.destaque && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-medium">
                          Padrão
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{card.sub}</p>
                  </div>

                  <div className="space-y-2 text-xs tabular-nums">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Potencial Energético (MWh PCI/ano)</p>
                      <p className="text-xl font-extrabold text-primary tabular-nums">
                        {card.data ? card.data.pel_h2_mwh_ano.toLocaleString("pt-BR") : "Dados indisponíveis"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/40 text-[11px]">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Produção H₂</p>
                        <p className="font-bold text-foreground tabular-nums">
                          {card.data
                            ? `${(card.data.massa_h2_kg_ano / 1000).toLocaleString("pt-BR", {
                                maximumFractionDigits: 1,
                              })} t/ano`
                            : "Dados indisponíveis"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Eficiência Térmica</p>
                        <p className="font-bold text-foreground tabular-nums">
                          {card.data ? `${card.data.eficiencia_conversao_pct}%` : "Dados indisponíveis"}
                        </p>
                      </div>
                    </div>

                    <div className="pt-1 border-t border-border/30">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Droplets size={12} className="text-hydro shrink-0" aria-hidden="true" />
                        Demanda Mín. Água Reação
                      </p>
                      <p className="text-xs font-medium text-foreground tabular-nums">
                        {card.data
                          ? `${card.data.demanda_agua_m3_ano.toLocaleString("pt-BR", {
                              maximumFractionDigits: 1,
                            })} m³/ano`
                          : "Dados indisponíveis"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <IncertezaSateliteCard
            titulo="Propagação de Incerteza (Monte Carlo) & Sobol/Jansen — H₂ Rota A"
            subtitulo={`Intervalos [P5, P50, P95] truncados ao teto estequiométrico de ${especieAtual.nomePopular} (${especieAtual.limiteEstequiometrico_kg_kg} kg H₂/kg).`}
            corTema="primary"
            amostrasBase={incertezaH2RotaA?.amostrasBase}
            totalAvaliacoes={incertezaH2RotaA?.totalAvaliacoes}
            seed={incertezaH2RotaA?.seed}
            indisponivel={!incertezaH2RotaA}
            metricas={
              incertezaH2RotaA
                ? [
                    {
                      rotulo: "Potencial Energético H₂",
                      unidade: "MWh PCI/ano",
                      intervalo: incertezaH2RotaA.pelH2MWh,
                      casasDecimais: 1,
                    },
                    {
                      rotulo: "Massa de H₂ Produzida",
                      unidade: "t H₂/ano",
                      intervalo: incertezaH2RotaA.massaH2Toneladas,
                      casasDecimais: 1,
                    },
                    {
                      rotulo: "Água Mín. Estequiométrica",
                      unidade: "m³/ano",
                      intervalo: incertezaH2RotaA.demandaAguaM3,
                      casasDecimais: 1,
                    },
                  ]
                : []
            }
            fatoresSobol={incertezaH2RotaA?.fatoresSobol ?? []}
          />

          <Detalhes titulo="Ver fontes e referências">
            <div className="pt-2 border-t border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Fonte do Rendimento:</span>
                <a
                  href={tecnologiaAtual.doi_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  {tecnologiaAtual.referencia}
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Fonte Botânica:</span>
                <a
                  href={especieAtual.doi_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  {especieAtual.referencia}
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </Detalhes>
        </TabsContent>

        {/* -------------------- CONTEÚDO ROTA B -------------------- */}
        <TabsContent value="ROTA_B" className="space-y-4 mt-4">
          <div className="p-3.5 pits-alert-warning rounded-lg text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <Info size={16} aria-hidden="true" />
              <span>Biodigestores Instalados vs. Potencial Teórico do Rebanho em {m.municipio}</span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Conforme a <strong>Regra 2c</strong>, não há cadastro público oficial de biodigestores instalados em {m.municipio} (<strong>Dados indisponíveis</strong>). Porém, utilizando o efetivo real de rebanhos do <strong>IBGE PPM ({m.pecuaria_ppm.ano})</strong> e os parâmetros de emissão do <strong>IPCC (2019)</strong>, é possível estimar o potencial teórico de metano biogênico recuperável.
            </p>
          </div>

          {/* Seletor: Rebanho Real IBGE PPM vs Simulação Manual */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                aria-pressed={modoBiogas === "ppm"}
                onClick={() => setModoBiogas("ppm")}
                className={`px-3 py-1 rounded-md font-medium ${
                  modoBiogas === "ppm" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Rebanho Real IBGE PPM ({m.pecuaria_ppm.ano})
              </button>
              <button
                type="button"
                aria-pressed={modoBiogas === "manual"}
                onClick={() => setModoBiogas("manual")}
                className={`px-3 py-1 rounded-md font-medium ${
                  modoBiogas === "manual" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                Volume Manual de CH₄
              </button>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-primary">
              Metano disponível simulado:{" "}
              {rotaBPpmIndisponivel || volumeCH4Ativo === null
                ? "Dados indisponíveis"
                : `${volumeCH4Ativo.toLocaleString("pt-BR")} Nm³ CH₄/ano`}
            </span>
          </div>

          {modoBiogas === "ppm" ? (
            <div className="p-3.5 bg-muted/30 rounded-lg border border-border/50 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { nome: "Bovinos", val: m.pecuaria_ppm.bovino },
                  { nome: "Ovinos", val: m.pecuaria_ppm.ovino },
                  { nome: "Caprinos", val: m.pecuaria_ppm.caprino },
                  { nome: "Suínos", val: m.pecuaria_ppm.suino },
                ].map((r) => (
                  <div key={r.nome} className="pits-block p-2 text-center">
                    <p className="text-[10px] text-muted-foreground">{r.nome} (IBGE PPM)</p>
                    <p className="font-bold font-mono tabular-nums text-sm">{r.val.toLocaleString("pt-BR")}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center text-xs font-semibold">
                <span>Fator de Coleta / Confinamento de Dejetos</span>
                <span className="text-primary font-mono tabular-nums">{(fatorColetaRebanho * 100).toFixed(0)}% do rebanho</span>
              </div>
              <Slider
                aria-label="Fator de coleta ou confinamento de dejetos"
                value={[fatorColetaRebanho * 100]}
                min={5}
                max={50}
                step={5}
                onValueChange={(val) => setFatorColetaRebanho(val[0] / 100)}
              />
              <p className="text-[10px] text-muted-foreground">
                No semiárido, a pecuária é majoritariamente extensiva/semi-intensiva (recolhimento em currais noturnos). Eficiência de biodigestão adotada: 65% (fator de coleta configurável de 5% a 50%).
              </p>
            </div>
          ) : (
            <div className="p-3.5 bg-muted/30 rounded-lg border border-border/50 space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span>Volume de Metano Biogênico para Simulação (Nm³ CH₄/ano)</span>
                <span className="text-primary font-mono tabular-nums text-sm">
                  {volumeCH4Manual.toLocaleString("pt-BR")} Nm³/ano
                </span>
              </div>
              <Slider
                aria-label="Volume manual de metano biogênico em Nm³ por ano"
                value={[volumeCH4Manual]}
                min={20000}
                max={500000}
                step={10000}
                onValueChange={(val) => setVolumeCH4Manual(val[0])}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px] text-muted-foreground">
                <span>20.000 Nm³ (Pequeno porte rural)</span>
                <span className="sm:text-center">100.000 Nm³ (Médio porte cooperativo)</span>
                <span className="sm:text-right">500.000 Nm³ (Porte agroindustrial)</span>
              </div>
            </div>
          )}

          {/* Limite Estequiométrico e TRL */}
          <div className="p-3 bg-hydro/5 rounded-lg border border-hydro/20 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-muted-foreground">Reação Global: </span>
              <code className="text-foreground font-semibold">CH₄ + 2 H₂O → CO₂ + 4 H₂ + PSA</code>
            </div>
            <div>
              <span className="text-muted-foreground">Limite Estequiométrico Teórico: </span>
              <strong className="font-mono text-hydro">
                {limiteEstequiometricoRotaB().toFixed(1)} mol H₂/mol CH₄
              </strong>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-hydro/20 text-hydro font-medium">
              TRL 8–9 (Comercial / IEA Hydrogen)
            </span>
          </div>

          {/* Resultados Rota B */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Resultados da Simulação da Rota B (Reforma + Purificação PSA)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  regime: "Conservador",
                  sub: "Rend: 2.40 mol/mol, Perda PSA: 25%",
                  data: resultadosRotaB.min,
                  destaque: false,
                },
                {
                  regime: "Típico (Referência)",
                  sub: "Rend: 2.75 mol/mol, Perda PSA: 18%",
                  data: resultadosRotaB.tipico,
                  destaque: true,
                },
                {
                  regime: "Otimista",
                  sub: "Rend: 2.95 mol/mol, Perda PSA: 10%",
                  data: resultadosRotaB.max,
                  destaque: false,
                },
              ].map((card, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between space-y-3 ${
                    card.destaque
                      ? "border-hydro/50 bg-hydro/5 shadow-sm"
                      : "border-border/60 bg-muted/20"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-foreground">{card.regime}</span>
                      {card.destaque && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-hydro/20 text-hydro font-medium">
                          Padrão
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{card.sub}</p>
                  </div>

                  <div className="space-y-2 text-xs tabular-nums">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Potencial Energético (MWh PCI/ano)</p>
                      <p className="text-xl font-extrabold text-hydro tabular-nums">
                        {card.data ? card.data.pel_h2_mwh_ano.toLocaleString("pt-BR") : "Dados indisponíveis"}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/40 text-[11px]">
                      <div>
                        <p className="text-[10px] text-muted-foreground">Massa H₂ Líquida</p>
                        <p className="font-bold text-foreground tabular-nums">
                          {card.data
                            ? `${(card.data.massa_h2_kg_ano / 1000).toLocaleString("pt-BR", {
                                maximumFractionDigits: 2,
                              })} t/ano`
                            : "Dados indisponíveis"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Eficiência Térmica</p>
                        <p className="font-bold text-foreground tabular-nums">
                          {card.data ? `${card.data.eficiencia_conversao_pct}%` : "Dados indisponíveis"}
                        </p>
                      </div>
                    </div>

                    <div className="pt-1 border-t border-border/30">
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Droplets size={12} className="text-hydro shrink-0" aria-hidden="true" />
                        Demanda Mín. Água Reação
                      </p>
                      <p className="text-xs font-medium text-foreground tabular-nums">
                        {card.data
                          ? `${card.data.demanda_agua_m3_ano.toLocaleString("pt-BR", {
                              maximumFractionDigits: 1,
                            })} m³/ano`
                          : "Dados indisponíveis"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <IncertezaSateliteCard
            titulo="Propagação de Incerteza (Monte Carlo) & Sobol/Jansen — H₂ Rota B (BSR + PSA)"
            subtitulo="Intervalos [P5, P50, P95] limitados estritamente ao teto estequiométrico de 4,0 mol H₂/mol CH₄."
            corTema="hydro"
            amostrasBase={incertezaH2RotaB?.amostrasBase}
            totalAvaliacoes={incertezaH2RotaB?.totalAvaliacoes}
            seed={incertezaH2RotaB?.seed}
            indisponivel={!incertezaH2RotaB}
            metricas={
              incertezaH2RotaB
                ? [
                    {
                      rotulo: "Potencial Energético H₂",
                      unidade: "MWh PCI/ano",
                      intervalo: incertezaH2RotaB.pelH2MWh,
                      casasDecimais: 1,
                    },
                    {
                      rotulo: "Massa Líquida de H₂",
                      unidade: "t H₂/ano",
                      intervalo: incertezaH2RotaB.massaH2Toneladas,
                      casasDecimais: 2,
                    },
                    {
                      rotulo: "Água Mín. Estequiométrica",
                      unidade: "m³/ano",
                      intervalo: incertezaH2RotaB.demandaAguaM3,
                      casasDecimais: 1,
                    },
                  ]
                : []
            }
            fatoresSobol={incertezaH2RotaB?.fatoresSobol ?? []}
          />

          <Detalhes titulo="Ver fontes e referências">
            <div className="pt-2 border-t border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Literatura BSR &amp; IPCC:</span>
                <a
                  href="https://doi.org/10.3390/en18102631"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  Singh et al. (2025) Energies; IPCC (2019 Vol. 4 Ch. 10)
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Separação PSA:</span>
                <a
                  href="https://doi.org/10.1007/s10450-022-00366-z"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  Luberti et al. (2022) — Adsorption
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </Detalhes>
        </TabsContent>
      </Tabs>
    </div>
  );
}
