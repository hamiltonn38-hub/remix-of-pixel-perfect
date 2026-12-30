import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from "react";
import {
  buildMunicipiosList,
  type MunicipioPits as Municipio,
} from "@/data/municipiosData";
import {
  REGIMES_PEL,
  DEFAULT_LITERATURA_PARAMS,
  DEFAULT_IVS_WEIGHTS,
  normalizeWeights,
  type RegimePEL,
  type LenteAnalitica,
  type LiteraturaParams,
} from "@/lib/calcPits";

export interface AcordoManejoItem {
  id: string;
  municipio: string;
  comunidade: string;
  modalidade: string;
  areaHa: number;
  responsavel: string;
  dataRegistro: string;
}

export interface ContratoPsaItem {
  id: string;
  municipio: string;
  projeto: string;
  modalidade: string;
  areaHa: number;
  recursoAnual: number;
  familias: number;
  dataRegistro: string;
}

export interface RegistroCampoItem {
  id: string;
  municipio: string;
  localidade: string;
  responsavel: string;
  tipo: string;
  data: string;
  detalhes: string;
}

export type OstromStatus = "nao_avaliado" | "cumprido" | "parcial" | "nao_cumprido";

export interface OstromAvaliacao {
  status: OstromStatus;
  observacao: string;
  data?: string;
}

interface PitsContextType {
  selectedMunicipio: Municipio;
  setSelectedMunicipio: (m: Municipio) => void;
  selectMunicipioByCode: (codigoIBGE: string) => void;
  allMunicipios: Municipio[];

  // Configuração global do modelo (sincronizada entre Dashboard, IPSE, Simulador e PDF/CSV)
  regimePEL: RegimePEL;
  setRegimePEL: (r: RegimePEL) => void;
  litParams: LiteraturaParams;
  setLitParams: React.Dispatch<React.SetStateAction<LiteraturaParams>>;
  ivsWeights: number[];
  setIvsWeights: React.Dispatch<React.SetStateAction<number[]>>;
  adjustIvsWeight: (index: number, newVal: number) => void;
  droughtPenalty: number;
  setDroughtPenalty: (val: number) => void;
  lenteAnalitica: LenteAnalitica;
  setLenteAnalitica: (l: LenteAnalitica) => void;
  isCustomConfig: boolean;
  resetModelConfig: () => void;

  // Cadastros de campo offline-first (sincronizados com Módulo III, IV e Relatórios PDF/CSV)
  acordos: AcordoManejoItem[];
  addAcordo: (item: Omit<AcordoManejoItem, "id" | "dataRegistro">) => void;
  removeAcordo: (id: string) => void;

  psaContratos: ContratoPsaItem[];
  addPsaContrato: (item: Omit<ContratoPsaItem, "id" | "dataRegistro">) => void;
  removePsaContrato: (id: string) => void;

  registrosCampo: RegistroCampoItem[];
  addRegistroCampo: (item: Omit<RegistroCampoItem, "id" | "data">) => void;
  removeRegistroCampo: (id: string) => void;

  ostromAvaliacoes: Record<string, Record<number, OstromAvaliacao>>;
  setOstromAvaliacao: (municipio: string, numeroPrincipio: number, av: OstromAvaliacao) => void;

  exportFieldBackupJSON: () => string;
  importFieldBackupJSON: (rawJson: string) => { ok: boolean; message: string };
}

const PitsContext = createContext<PitsContextType | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function PitsProvider({ children }: { children: React.ReactNode }) {
  const [selectedCode, setSelectedCode] = useState<string>("2311306"); // Quixadá padrão
  const [regimePEL, setRegimePELState] = useState<RegimePEL>("caatinga_pmfs");
  const [litParams, setLitParams] = useState<LiteraturaParams>({ ...DEFAULT_LITERATURA_PARAMS });
  const [ivsWeights, setIvsWeights] = useState<number[]>([...DEFAULT_IVS_WEIGHTS]);
  const [droughtPenalty, setDroughtPenalty] = useState<number>(0);
  const [lenteAnalitica, setLenteAnalitica] = useState<LenteAnalitica>("prontidao");

  const [acordos, setAcordos] = useState<AcordoManejoItem[]>(() => loadStorage("pits_acordos_manejo", []));
  const [psaContratos, setPsaContratos] = useState<ContratoPsaItem[]>(() => loadStorage("pits_psa_contratos", []));
  const [registrosCampo, setRegistrosCampo] = useState<RegistroCampoItem[]>(() => loadStorage("pits_registros_campo", []));
  const [ostromAvaliacoes, setOstromAvaliacoes] = useState<Record<string, Record<number, OstromAvaliacao>>>(() =>
    loadStorage("pits_ostrom_avaliacoes", {})
  );

  useEffect(() => {
    try {
      localStorage.setItem("pits_acordos_manejo", JSON.stringify(acordos));
    } catch {
      // ignore storage errors
    }
  }, [acordos]);

  useEffect(() => {
    try {
      localStorage.setItem("pits_psa_contratos", JSON.stringify(psaContratos));
    } catch {
      // ignore storage errors
    }
  }, [psaContratos]);

  useEffect(() => {
    try {
      localStorage.setItem("pits_registros_campo", JSON.stringify(registrosCampo));
    } catch {
      // ignore storage errors
    }
  }, [registrosCampo]);

  useEffect(() => {
    try {
      localStorage.setItem("pits_ostrom_avaliacoes", JSON.stringify(ostromAvaliacoes));
    } catch {
      // ignore storage errors
    }
  }, [ostromAvaliacoes]);

  const setRegimePEL = useCallback((r: RegimePEL) => {
    setRegimePELState(r);
    const cfg = REGIMES_PEL[r];
    setLitParams({
      Y_i: cfg.Y_i,
      f_i: cfg.f_i,
      PCI: cfg.PCI,
      eta: cfg.eta,
    });
  }, []);

  const adjustIvsWeight = useCallback((index: number, newVal: number) => {
    setIvsWeights((prev) => {
      const old = prev[index];
      const diff = newVal - old;
      const othersSum = prev.reduce((acc, w, i) => (i === index ? acc : acc + w), 0);
      const next = prev.map((w, i) => {
        if (i === index) return newVal;
        if (othersSum === 0) return (1 - newVal) / 3;
        return Math.max(0, w - (diff * w) / othersSum);
      });
      return normalizeWeights(next);
    });
  }, []);

  const resetModelConfig = useCallback(() => {
    setRegimePELState("caatinga_pmfs");
    setLitParams({ ...DEFAULT_LITERATURA_PARAMS });
    setIvsWeights([...DEFAULT_IVS_WEIGHTS]);
    setDroughtPenalty(0);
    setLenteAnalitica("prontidao");
  }, []);

  const isCustomConfig = useMemo(() => {
    const weightsChanged = ivsWeights.some((w, i) => Math.abs(w - DEFAULT_IVS_WEIGHTS[i]) > 0.005);
    return (
      regimePEL !== "caatinga_pmfs" ||
      lenteAnalitica !== "prontidao" ||
      Math.abs(litParams.Y_i - DEFAULT_LITERATURA_PARAMS.Y_i) > 0.01 ||
      Math.abs(litParams.f_i - DEFAULT_LITERATURA_PARAMS.f_i) > 0.005 ||
      Math.abs(litParams.PCI - DEFAULT_LITERATURA_PARAMS.PCI) > 0.01 ||
      Math.abs(litParams.eta - DEFAULT_LITERATURA_PARAMS.eta) > 0.005 ||
      droughtPenalty > 0.001 ||
      weightsChanged
    );
  }, [regimePEL, lenteAnalitica, litParams, droughtPenalty, ivsWeights]);

  const allMunicipios = useMemo(
    () => buildMunicipiosList(litParams, droughtPenalty, ivsWeights),
    [litParams, droughtPenalty, ivsWeights]
  );

  const selectedMunicipio = useMemo(
    () => allMunicipios.find((m) => m.codigoIBGE === selectedCode) ?? allMunicipios[0],
    [allMunicipios, selectedCode]
  );

  const setSelectedMunicipio = useCallback((m: Municipio) => {
    setSelectedCode(m.codigoIBGE);
  }, []);

  const selectMunicipioByCode = useCallback((codigoIBGE: string) => {
    setSelectedCode(codigoIBGE);
  }, []);

  const addAcordo = useCallback((item: Omit<AcordoManejoItem, "id" | "dataRegistro">) => {
    setAcordos((prev) => [
      { ...item, id: Math.random().toString(36).substring(2, 9), dataRegistro: new Date().toLocaleDateString("pt-BR") },
      ...prev,
    ]);
  }, []);

  const removeAcordo = useCallback((id: string) => {
    setAcordos((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addPsaContrato = useCallback((item: Omit<ContratoPsaItem, "id" | "dataRegistro">) => {
    setPsaContratos((prev) => [
      { ...item, id: Math.random().toString(36).substring(2, 9), dataRegistro: new Date().toLocaleDateString("pt-BR") },
      ...prev,
    ]);
  }, []);

  const removePsaContrato = useCallback((id: string) => {
    setPsaContratos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addRegistroCampo = useCallback((item: Omit<RegistroCampoItem, "id" | "data">) => {
    setRegistrosCampo((prev) => [
      { ...item, id: Math.random().toString(36).substring(2, 9), data: new Date().toLocaleDateString("pt-BR") },
      ...prev,
    ]);
  }, []);

  const removeRegistroCampo = useCallback((id: string) => {
    setRegistrosCampo((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const setOstromAvaliacao = useCallback((municipio: string, numeroPrincipio: number, av: OstromAvaliacao) => {
    setOstromAvaliacoes((prev) => ({
      ...prev,
      [municipio]: {
        ...(prev[municipio] || {}),
        [numeroPrincipio]: av,
      },
    }));
  }, []);

  const exportFieldBackupJSON = useCallback(() => {
    return JSON.stringify(
      {
        sistema: "PITS — Backup de Cadastros Participativos de Campo",
        exportado_em: new Date().toISOString(),
        acordos,
        psaContratos,
        registrosCampo,
        ostromAvaliacoes,
      },
      null,
      2
    );
  }, [acordos, psaContratos, registrosCampo, ostromAvaliacoes]);

  const importFieldBackupJSON = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson);
      if (typeof parsed !== "object" || parsed === null) {
        return { ok: false, message: "Arquivo JSON inválido." };
      }
      if (Array.isArray(parsed.acordos)) setAcordos(parsed.acordos);
      if (Array.isArray(parsed.psaContratos)) setPsaContratos(parsed.psaContratos);
      if (Array.isArray(parsed.registrosCampo)) setRegistrosCampo(parsed.registrosCampo);
      if (parsed.ostromAvaliacoes && typeof parsed.ostromAvaliacoes === "object") {
        setOstromAvaliacoes(parsed.ostromAvaliacoes);
      }
      return { ok: true, message: "Backup de campo restaurado com sucesso!" };
    } catch {
      return { ok: false, message: "Não foi possível ler o arquivo JSON selecionado." };
    }
  }, []);

  return (
    <PitsContext.Provider
      value={{
        selectedMunicipio,
        setSelectedMunicipio,
        selectMunicipioByCode,
        allMunicipios,
        regimePEL,
        setRegimePEL,
        litParams,
        setLitParams,
        ivsWeights,
        setIvsWeights,
        adjustIvsWeight,
        droughtPenalty,
        setDroughtPenalty,
        lenteAnalitica,
        setLenteAnalitica,
        isCustomConfig,
        resetModelConfig,
        acordos,
        addAcordo,
        removeAcordo,
        psaContratos,
        addPsaContrato,
        removePsaContrato,
        registrosCampo,
        addRegistroCampo,
        removeRegistroCampo,
        ostromAvaliacoes,
        setOstromAvaliacao,
        exportFieldBackupJSON,
        importFieldBackupJSON,
      }}
    >
      {children}
    </PitsContext.Provider>
  );
}

export function usePits() {
  const ctx = useContext(PitsContext);
  if (!ctx) throw new Error("usePits must be used within PitsProvider");
  return ctx;
}
