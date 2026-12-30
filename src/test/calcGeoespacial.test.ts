import { describe, it, expect } from "vitest";
import {
  calcDistanciaHaversineKm,
  getCoordenadasMunicipios,
  calcMatrizDistanciasKm,
  buildPesosEspaciaisKNN,
  calcAnaliseEspacialMoranLISA,
  calcCorredoresBioenergeticos,
  VARIAVEIS_ESPACIAIS,
} from "@/lib/calcGeoespacial";
import { municipiosReais } from "@/data/municipiosData";

describe("Motor de Inteligência Geoespacial — calcGeoespacial.ts", () => {
  it("calcula distâncias geodésicas reais coerentes entre municípios do Ceará (Crato–Juazeiro e Quixadá–Canindé)", () => {
    const coords = getCoordenadasMunicipios(municipiosReais);
    expect(coords.length).toBe(10);

    const crato = coords.find((c) => c.codigoIBGE === "2304202")!;
    const juazeiro = coords.find((c) => c.codigoIBGE === "2307304")!;
    const quixada = coords.find((c) => c.codigoIBGE === "2311306")!;
    const caninde = coords.find((c) => c.codigoIBGE === "2302800")!;

    const distCariri = calcDistanciaHaversineKm(crato.lat, crato.lon, juazeiro.lat, juazeiro.lon);
    const distSertao = calcDistanciaHaversineKm(quixada.lat, quixada.lon, caninde.lat, caninde.lon);

    // Conurbação do Cariri: ~15–25 km entre centróides municipais
    expect(distCariri).toBeGreaterThan(10);
    expect(distCariri).toBeLessThan(35);
    // Quixadá–Canindé: ~75–90 km
    expect(distSertao).toBeGreaterThan(70);
    expect(distSertao).toBeLessThan(95);
    expect(calcDistanciaHaversineKm(crato.lat, crato.lon, crato.lat, crato.lon)).toBe(0);
  });

  it("gera matriz de pesos espaciais k-NN padronizada por linha (soma = 1, diagonal = 0)", () => {
    const coords = getCoordenadasMunicipios(municipiosReais);
    const dist = calcMatrizDistanciasKm(coords);
    const W = buildPesosEspaciaisKNN(dist, 3);

    expect(W.length).toBe(10);
    for (let i = 0; i < W.length; i++) {
      expect(W[i][i]).toBe(0);
      const nonZero = W[i].filter((w) => w > 0).length;
      expect(nonZero).toBe(3);
      const rowSum = W[i].reduce((s, v) => s + v, 0);
      expect(rowSum).toBeCloseTo(1.0, 10);
    }
  });

  it("satisfaz a identidade algébrica exata de Anselin (1995): média dos Moran Locais = Moran Global", () => {
    for (const v of VARIAVEIS_ESPACIAIS) {
      const res = calcAnaliseEspacialMoranLISA(municipiosReais, {
        variavel: v.id,
        kVizinhos: 3,
        permutacoes: 199,
        seed: 42,
      });

      expect(res.n).toBe(10);
      expect(res.itens.length).toBe(10);
      expect(res.esperadoE_I).toBeCloseTo(-1 / 9, 4);
      expect(res.pseudoPGlobal).toBeGreaterThan(0);
      expect(res.pseudoPGlobal).toBeLessThanOrEqual(1);

      const mediaLocal = res.itens.reduce((s, it) => s + it.moranLocalI, 0) / res.n;
      expect(mediaLocal).toBeCloseTo(res.moranGlobalI, 3);
    }
  });

  it("é 100% determinístico com a mesma semente e preserva ΔIPSE = 0", () => {
    const ipseAntes = municipiosReais.map((m) => m.IPSE);
    const a = calcAnaliseEspacialMoranLISA(municipiosReais, {
      variavel: "pel_mwh",
      kVizinhos: 3,
      permutacoes: 299,
      seed: 42,
    });
    const b = calcAnaliseEspacialMoranLISA(municipiosReais, {
      variavel: "pel_mwh",
      kVizinhos: 3,
      permutacoes: 299,
      seed: 42,
    });

    expect(a).toEqual(b);
    expect(municipiosReais.map((m) => m.IPSE)).toEqual(ipseAntes);
  });

  it("identifica Corredores Bioenergéticos Cooperativos ordenados por distância e coerentes com o raio", () => {
    const res120 = calcCorredoresBioenergeticos(municipiosReais, 120);
    const res50 = calcCorredoresBioenergeticos(municipiosReais, 50);

    expect(res120.totalParesAvaliados).toBe(45); // C(10, 2) = 45
    expect(res120.corredores.length).toBeGreaterThan(res50.corredores.length);
    // Par mais próximo nos 10 municípios-piloto é Juazeiro do Norte ↔ Crato
    expect(res50.corredores.length).toBeGreaterThanOrEqual(1);
    const parMaisProximo = res50.corredores[0];
    const nomes = [parMaisProximo.origemNome, parMaisProximo.destinoNome].sort();
    expect(nomes).toEqual(["Crato", "Juazeiro do Norte"]);
    expect(parMaisProximo.pelCombinadoMWh).toBeGreaterThan(0);
    expect(parMaisProximo.ch4CombinadoNm3Ano).toBeGreaterThan(0);

    // Ordenação crescente de distância
    for (let i = 1; i < res120.corredores.length; i++) {
      expect(res120.corredores[i].distanciaKm).toBeGreaterThanOrEqual(
        res120.corredores[i - 1].distanciaKm
      );
    }
  });
});
