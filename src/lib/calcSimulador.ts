/**
 * SIMULADOR PROSPECTIVO FÍSICO ("E SE?") — PLATAFORMA PITS
 *
 * Princípios de rigor implementados:
 * 1. Separação física estrita: restauração da Caatinga nativa usa produtividade PMFS
 *    (Y_i, f_i configuráveis), enquanto novos SAFs usam área própria acumulada e produtividade
 *    agroflorestal/plantio (sem inflar artificialmente a produtividade da mata nativa existente).
 * 2. Conexão real com extração de lenha (IBGE PEVS 2025): a substituição de lenha não manejada
 *    calcula o volume poupado (m³/ano), massa lenhosa equivalente (densidade 0,73 t/m³) e
 *    equivalente em área de vegetação nativa poupada (estoque médio IFN-CE = 34,5 t/ha).
 * 3. PSA (Lei 14.119/2021): não fabrica floresta instantânea; financia proteção contra supressão
 *    limitada ao estoque não protegido e à pressão de desmatamento observada, com custo/ha editável.
 * 4. IVS simulado diretamente sobre as 4 carências reais do Censo 2022 (água, esgoto, lixo, renda).
 * 5. Normalização Min-Max coerente contra os limites reais [min, max] dos 10 municípios
 *    (eliminando o bug que travava o 10º colocado em 0,000 ao multiplicar por ipseBaseNorm).
 */

import {
  calcPEL,
  calcIVS,
  calcIVSStar,
  calcIPSE,
  calcIPSEInclusao,
  gjToMwh,
  classificarQuadrante,
  DEFAULT_LITERATURA_PARAMS,
  DEFAULT_IVS_WEIGHTS,
  DENSIDADE_MADEIRA_CAATINGA_T_M3,
  BIOMASSA_MEDIA_IFN_CE_THA,
  type LiteraturaParams,
  type LenteAnalitica,
  type QuadranteInfo,
} from "@/lib/calcPits";
import type { MunicipioPits } from "@/data/municipiosData";

export interface CenarioVars {
  /** Restauração assistida de Caatinga (ha/ano) */
  reflorestamento_ha_ano: number;
  /** Implantação de novos Sistemas Agroflorestais produtivos (ha/ano) */
  safs_ha_ano: number;
  /** Substituição de lenha sem manejo por cocção eficiente / PMFS (%) */
  reducaoLenha_pct: number;
  /** Recursos anuais destinados a PSA (R$/ano) */
  psa_recursos_ano: number;
  /** Premissa editável: custo médio de PSA por hectare/ano (R$/ha/ano) */
  psa_custo_ha_ano: number;
  /** Redução gradual de carência de água até o final do horizonte (pontos percentuais) */
  reducao_agua_pp: number;
  /** Redução gradual de carência de esgoto até o final do horizonte (pontos percentuais) */
  reducao_esgoto_pp: number;
  /** Redução gradual de carência de coleta de lixo até o final do horizonte (pontos percentuais) */
  reducao_lixo_pp: number;
  /** Redução gradual de déficit de renda até o final do horizonte (pontos percentuais) */
  reducao_renda_pp: number;
}

export const DEFAULT_CENARIO_VARS: CenarioVars = {
  reflorestamento_ha_ano: 100,
  safs_ha_ano: 50,
  reducaoLenha_pct: 30,
  psa_recursos_ano: 150000,
  psa_custo_ha_ano: 300,
  reducao_agua_pp: 5,
  reducao_esgoto_pp: 10,
  reducao_lixo_pp: 5,
  reducao_renda_pp: 5,
};

export interface PontoSimulacao {
  ano: number;
  base: number;
  simulado: number;
  meta: number;
  pelBaseGJ: number;
  pelSimuladoGJ: number;
  pelSimuladoMWh: number;
  ivsBase: number;
  ivsSimulado: number;
  ipseBrutoSimulado: number;
  areaNativaSimuladaHa: number;
  areaSafAcumuladaHa: number;
  lenhaPoupadaM3Ano: number;
  areaPoupadaLenhaHaAno: number;
  areaProtegidaPsaHa: number;
  desmatamentoEvitadoAcumHa: number;
  ibEstimado: number;
  quadrante: QuadranteInfo;
}

export interface SimulacaoContexto {
  litParams?: Partial<LiteraturaParams>;
  ivsWeights?: number[];
  droughtPenalty?: number;
  lenteAnalitica?: LenteAnalitica;
  /** Limites Min e Max do IPSE bruto no grupo de municípios para normalização relativa consistente */
  refMinIPSE?: number;
  refMaxIPSE?: number;
  medianaPel?: number;
  medianaIvs?: number;
}

export const META_FIXA_IPSE_NORM = 0.60;

/** Produtividade adotada apenas para hectares novos de SAF agroenergético (base seca, t/ha/ano — Martins et al., 2013 / Drumond, 2013) */
export const Y_SAF_AGROENERGETICO = 10.0;

export function calcProjecaoSimulada(
  m: MunicipioPits,
  vars: CenarioVars,
  horizonte: number,
  anoInicial: number,
  ctx: SimulacaoContexto = {}
): PontoSimulacao[] {
  const litParams: LiteraturaParams = {
    Y_i: ctx.litParams?.Y_i ?? DEFAULT_LITERATURA_PARAMS.Y_i,
    f_i: ctx.litParams?.f_i ?? DEFAULT_LITERATURA_PARAMS.f_i,
    PCI: ctx.litParams?.PCI ?? DEFAULT_LITERATURA_PARAMS.PCI,
    eta: ctx.litParams?.eta ?? DEFAULT_LITERATURA_PARAMS.eta,
  };
  const ivsWeights = ctx.ivsWeights ?? DEFAULT_IVS_WEIGHTS;
  const droughtPenalty = ctx.droughtPenalty ?? 0;
  const lente = ctx.lenteAnalitica ?? "prontidao";

  const areaTotalHa = Math.max(1000, m.area_km2 * 100);
  const totalEstabReais = Math.max(1, m.total_estabelecimentos || 1);

  // Taxa anual média de pressão de supressão estimada pelos alertas validados ou 0 se ausente
  const pressaoDesmatAnualRef =
    m.area_desmatamento_alertas_ha > 0 ? m.area_desmatamento_alertas_ha / 3 : 0;

  const custoPsa = Math.max(50, vars.psa_custo_ha_ano || 300);
  const areaFinanciavelPsaHa = vars.psa_recursos_ano > 0 ? vars.psa_recursos_ano / custoPsa : 0;

  const pelBaseGJ = calcPEL(m.area_nativa_ha, litParams) ?? m.PEL;
  const ivsBase = calcIVS(m.carencias, ivsWeights) ?? m.IVS;
  const ivsStarBase = calcIVSStar(ivsBase, { droughtPenalty }) ?? m.IVS_star;
  const ipseBrutoBase =
    lente === "inclusao"
      ? (calcIPSEInclusao(pelBaseGJ, ivsStarBase) ?? m.IPSE_inclusao)
      : (calcIPSE(pelBaseGJ, ivsStarBase) ?? m.IPSE);

  const minRef = ctx.refMinIPSE ?? Math.min(ipseBrutoBase * 0.5, ipseBrutoBase);
  const maxRef = ctx.refMaxIPSE ?? Math.max(ipseBrutoBase * 1.8, minRef + 1);
  const spanRef = Math.max(1, maxRef - minRef);

  const normAgainstGroup = (rawIpse: number) => {
    const val = (rawIpse - minRef) / spanRef;
    return Number(Math.max(0, Math.min(1, val)).toFixed(3));
  };

  const ipseBaseNorm = normAgainstGroup(ipseBrutoBase);
  const medPel = ctx.medianaPel ?? pelBaseGJ;
  const medIvs = ctx.medianaIvs ?? ivsBase;

  const points: PontoSimulacao[] = [];

  for (let i = 0; i <= horizonte; i++) {
    const ano = anoInicial + i;
    const progresso = horizonte > 0 ? i / horizonte : 0;

    // 1. Restauração de Caatinga (ha acumulados limitados à área não-nativa disponível)
    const areaNaoNativaHa = Math.max(0, areaTotalHa - m.area_nativa_ha);
    const areaReflorestadaAcumHa = Math.min(areaNaoNativaHa, vars.reflorestamento_ha_ano * i);

    // 2. Redução real de extração predatória de lenha (IBGE PEVS) -> área de Caatinga poupada
    const lenhaPoupadaM3Ano =
      i === 0 ? 0 : m.lenha_pevs_m3_ano * (Math.max(0, Math.min(100, vars.reducaoLenha_pct)) / 100);
    const massaMadeiraPoupadaT = lenhaPoupadaM3Ano * DENSIDADE_MADEIRA_CAATINGA_T_M3;
    const areaPoupadaLenhaHaAno = massaMadeiraPoupadaT / BIOMASSA_MEDIA_IFN_CE_THA;
    const areaPoupadaLenhaAcumHa = areaPoupadaLenhaHaAno * Math.min(i, 5); // efeito de preservação no estoque

    // 3. PSA financia proteção contra desmatamento observado (nunca inventa vegetação acima do teto territorial)
    const areaProtegidaPsaHa = Math.min(m.area_nativa_ha, areaFinanciavelPsaHa * progresso);
    const desmatamentoEvitadoAcumHa = Math.min(
      areaProtegidaPsaHa,
      pressaoDesmatAnualRef * i
    );

    const areaNativaSimuladaHa = Math.min(
      areaTotalHa,
      m.area_nativa_ha + areaReflorestadaAcumHa + desmatamentoEvitadoAcumHa + areaPoupadaLenhaAcumHa * 0.25
    );

    // 4. SAFs novos modelados separadamente (só sobre a área nova de SAF implantada, limitada pela área agropecuária/não-nativa)
    const areaDisponivelSaf = Math.max(0, areaTotalHa - areaNativaSimuladaHa);
    const areaSafAcumuladaHa = Math.min(areaDisponivelSaf, vars.safs_ha_ano * i);

    const pelNativaGJ = calcPEL(areaNativaSimuladaHa, litParams) ?? 0;
    const pelSafGJ =
      calcPEL(areaSafAcumuladaHa, {
        Y_i: Y_SAF_AGROENERGETICO,
        f_i: 1.0,
        PCI: litParams.PCI,
        eta: litParams.eta,
      }) ?? 0;
    const pelSimuladoGJ = Number((pelNativaGJ + pelSafGJ).toFixed(2));

    // 5. Redução direta das 4 carências reais do IVS (Censo 2022)
    const carenciasSimuladas = {
      agua: Math.max(0.01, m.carencias.agua - (vars.reducao_agua_pp / 100) * progresso),
      esgoto: Math.max(0.01, m.carencias.esgoto - (vars.reducao_esgoto_pp / 100) * progresso),
      lixo: Math.max(0.01, m.carencias.lixo - (vars.reducao_lixo_pp / 100) * progresso),
      renda: Math.max(0.01, m.carencias.renda - (vars.reducao_renda_pp / 100) * progresso),
    };

    const ivsSimulado = calcIVS(carenciasSimuladas, ivsWeights) ?? ivsBase;
    const ivsStarSimulado = calcIVSStar(ivsSimulado, { droughtPenalty }) ?? ivsStarBase;

    // 6. IPSE bruto e normalizado pela lente ativa (sem o bug de multiplicar por 0!)
    const ipseBrutoSimulado =
      lente === "inclusao"
        ? (calcIPSEInclusao(pelSimuladoGJ, ivsStarSimulado) ?? ipseBrutoBase)
        : (calcIPSE(pelSimuladoGJ, ivsStarSimulado) ?? ipseBrutoBase);

    const ipseNormSimulado = normAgainstGroup(ipseBrutoSimulado);

    const ibEstimado = Number(Math.min(1.0, areaNativaSimuladaHa / areaTotalHa).toFixed(2));
    const quadrante = classificarQuadrante(pelSimuladoGJ, ivsSimulado, medPel, medIvs);

    // Nota: totalEstabReais pode contextualizar escala de adoção de SAFs
    void totalEstabReais;

    points.push({
      ano,
      base: ipseBaseNorm,
      simulado: ipseNormSimulado,
      meta: META_FIXA_IPSE_NORM,
      pelBaseGJ,
      pelSimuladoGJ,
      pelSimuladoMWh: gjToMwh(pelSimuladoGJ),
      ivsBase,
      ivsSimulado,
      ipseBrutoSimulado,
      areaNativaSimuladaHa: Number(areaNativaSimuladaHa.toFixed(1)),
      areaSafAcumuladaHa: Number(areaSafAcumuladaHa.toFixed(1)),
      lenhaPoupadaM3Ano: Number(lenhaPoupadaM3Ano.toFixed(0)),
      areaPoupadaLenhaHaAno: Number(areaPoupadaLenhaHaAno.toFixed(1)),
      areaProtegidaPsaHa: Number(areaProtegidaPsaHa.toFixed(1)),
      desmatamentoEvitadoAcumHa: Number(desmatamentoEvitadoAcumHa.toFixed(1)),
      ibEstimado,
      quadrante,
    });
  }

  return points;
}
