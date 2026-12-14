"""
Script de enriquecimento de dados oficiais (PITS)
Baixa bases públicas verificadas via IBGE SIDRA e INMET Normais Climatológicas
para os municípios configurados (padrão: 10 municípios-piloto do Ceará).

Fontes oficiais consultadas:
- IBGE PPM (Tabela 3939): Efetivo dos rebanhos municipais
- IBGE PIB Municipal (Tabela 5938): PIB e VAB setorial a preços correntes
- IBGE Censo Demográfico 2022 (Tabela 10299): Rendimento nominal médio e mediano mensal (14+ anos)
- IBGE Censo Demográfico 2010 (Tabela 3217): Acesso à energia elétrica municipal (referência histórica)
- IBGE PNAD Contínua (Tabela 6737): Percentual de domicílios com energia elétrica no Ceará
- INMET Normais Climatológicas 1991-2020 (N208): Precipitação média mensal e anual das estações WMO do Ceará
"""

import argparse
import hashlib
import json
import os
import urllib.request
from datetime import datetime

ROOT_DIR = os.path.join(os.path.dirname(__file__), "..")
RAW_DIR = os.path.join(ROOT_DIR, "data", "raw")
os.makedirs(RAW_DIR, exist_ok=True)

DEFAULT_CODES = [
    "2311306",  # Quixadá
    "2304103",  # Crateús
    "2305506",  # Iguatu
    "2312908",  # Sobral
    "2307304",  # Juazeiro do Norte
    "2304202",  # Crato
    "2312700",  # Senador Pompeu
    "2313302",  # Tauá
    "2302800",  # Canindé
    "2303501",  # Cascavel
]

# Estações convencionais WMO do Ceará com Normais Climatológicas 1991-2020 disponíveis na API INMET N208
INMET_WMO_CE = [
    {"codigo": "82397", "nome": "Fortaleza", "uf": "CE", "lat": -3.8158, "lon": -38.5378},
    {"codigo": "82392", "nome": "Sobral", "uf": "CE", "lat": -3.7322, "lon": -40.3458},
    {"codigo": "82487", "nome": "Guaramiranga", "uf": "CE", "lat": -4.2667, "lon": -38.9333},
    {"codigo": "82583", "nome": "Crateús", "uf": "CE", "lat": -5.1744, "lon": -40.6697},
    {"codigo": "82586", "nome": "Quixeramobim", "uf": "CE", "lat": -5.1744, "lon": -39.2894},
    {"codigo": "82588", "nome": "Morada Nova", "uf": "CE", "lat": -5.1117, "lon": -38.3742},
    {"codigo": "82683", "nome": "Tauá", "uf": "CE", "lat": -6.0083, "lon": -40.2933},
    {"codigo": "82686", "nome": "Iguatu", "uf": "CE", "lat": -6.3667, "lon": -39.2983},
    {"codigo": "82784", "nome": "Barbalha", "uf": "CE", "lat": -7.3000, "lon": -39.3000},
    {"codigo": "82789", "nome": "Campos Sales", "uf": "CE", "lat": -7.0778, "lon": -40.3628},
]


def fetch_json(url: str, timeout: int = 30):
    req = urllib.request.Request(url, headers={"User-Agent": "PITS-Enrichment/2.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        if resp.status != 200:
            raise RuntimeError(f"HTTP {resp.status} em {url}")
        return json.loads(resp.read().decode("utf-8"))


def save_json(filename: str, payload) -> str:
    path = os.path.join(RAW_DIR, filename)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    sha = h.hexdigest()
    print(f"[OK] {filename} salvo (SHA-256: {sha[:16]}...)")
    return sha


def main():
    parser = argparse.ArgumentParser(description="Baixa bases oficiais complementares do IBGE e INMET para a PITS.")
    parser.add_argument("--codes", type=str, default=",".join(DEFAULT_CODES), help="Códigos IBGE separados por vírgula")
    args = parser.parse_args()
    codes = args.codes.strip()

    print("=== BAIXANDO BASES OFICIAIS COMPLEMENTARES (PITS) ===")
    data_consulta = datetime.now().strftime("%d/%m/%Y")

    # 1. IBGE PPM (Tabela 3939)
    ppm_url = f"https://apisidra.ibge.gov.br/values/t/3939/p/last%201/v/105/c79/2670,32794,2681,2677,32796/n6/{codes}"
    ppm_data = fetch_json(ppm_url)
    if not isinstance(ppm_data, list) or len(ppm_data) <= 1:
        raise RuntimeError("Resposta inválida da Tabela 3939 (PPM)")
    save_json("ibge_ppm_rebanhos.json", ppm_data)

    # 2. IBGE PIB Municipal (Tabela 5938)
    pib_url = f"https://apisidra.ibge.gov.br/values/t/5938/p/last%201/v/37,498,513,517/n6/{codes}"
    pib_data = fetch_json(pib_url)
    if not isinstance(pib_data, list) or len(pib_data) <= 1:
        raise RuntimeError("Resposta inválida da Tabela 5938 (PIB)")
    save_json("ibge_pib_municipios.json", pib_data)

    # 3. IBGE Censo 2022 Rendimento (Tabela 10299)
    rend_url = f"https://apisidra.ibge.gov.br/values/t/10299/p/last%201/v/13502,13503/c2/6794/c629/32385/c58/95253/n6/{codes}"
    rend_data = fetch_json(rend_url)
    if not isinstance(rend_data, list) or len(rend_data) <= 1:
        raise RuntimeError("Resposta inválida da Tabela 10299 (Rendimento)")
    save_json("ibge_censo2022_rendimento.json", rend_data)

    # 4. IBGE Censo 2010 Energia Elétrica Municipal (Tabela 3217)
    censo2010_url = f"https://apisidra.ibge.gov.br/values/t/3217/p/last%201/v/96/c1/0/c61/0/c67/0/c309/0,3018/n6/{codes}"
    censo2010_data = fetch_json(censo2010_url)
    if not isinstance(censo2010_data, list) or len(censo2010_data) <= 1:
        raise RuntimeError("Resposta inválida da Tabela 3217 (Censo 2010 Energia)")
    save_json("ibge_censo2010_energia.json", censo2010_data)

    # 5. IBGE PNAD Contínua Ceará Energia Elétrica (Tabela 6737)
    pnadc_url = "https://apisidra.ibge.gov.br/values/t/6737/p/last%201/v/5074/c1/6795/c827/46296/n3/23"
    pnadc_data = fetch_json(pnadc_url)
    if not isinstance(pnadc_data, list) or len(pnadc_data) <= 1:
        raise RuntimeError("Resposta inválida da Tabela 6737 (PNADc Energia CE)")
    save_json("ibge_pnadc_ce_energia.json", pnadc_data)

    # 6. INMET Normais Climatológicas 1991-2020 (N208) para estações do Ceará
    estacoes = []
    for st in INMET_WMO_CE:
        url = f"https://apitempo.inmet.gov.br/normais/consulta/1/N208/{st['codigo']}"
        raw_rows = fetch_json(url)
        if not isinstance(raw_rows, list) or len(raw_rows) < 12:
            raise RuntimeError(f"Resposta inválida de Normal INMET para {st['codigo']}")

        mensal = {}
        anual_mm = None
        for row in raw_rows:
            mes = str(row.get("MES_MEDICAO", "")).zfill(2)
            val_str = str(row.get("VALOR", "")).strip()
            if val_str in ("", "-", "null", "None"):
                continue
            val = float(val_str)
            if mes == "13":
                anual_mm = round(val, 1)
            elif mes.isdigit() and 1 <= int(mes) <= 12:
                mensal[mes] = round(val, 1)

        mensal_ordenado = [mensal[f"{m:02d}"] for m in range(1, 13) if f"{m:02d}" in mensal]
        if len(mensal_ordenado) != 12:
            raise RuntimeError(f"Estação {st['codigo']} sem os 12 meses completos")
        if anual_mm is None:
            anual_mm = round(sum(mensal_ordenado), 1)

        estacoes.append({
            "codigo": st["codigo"],
            "nome": st["nome"],
            "uf": st["uf"],
            "lat": st["lat"],
            "lon": st["lon"],
            "periodo": "1991-2020",
            "anual_mm": anual_mm,
            "mensal_mm": mensal_ordenado,
        })

    normais_payload = {
        "fonte": "INMET - Normais Climatológicas do Brasil 1991-2020",
        "url_base": "https://apitempo.inmet.gov.br/normais/consulta/1/N208/",
        "data_consulta": data_consulta,
        "estacoes": estacoes,
    }
    save_json("inmet_normais_ce.json", normais_payload)

    # 7. IBGE Malhas Territoriais v3 (GeoJSON + Metadados) + Localidades v1 (Mesorregião)
    code_list = [c.strip() for c in codes.split(",") if c.strip()]
    malhas_municipios = {}
    for code in code_list:
        geojson_url = (
            f"https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{code}"
            "?formato=application/vnd.geo+json&qualidade=intermediaria"
        )
        meta_url = f"https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{code}/metadados"
        loc_url = f"https://servicodados.ibge.gov.br/api/v1/localidades/municipios/{code}"

        geojson = fetch_json(geojson_url)
        meta_raw = fetch_json(meta_url)
        loc_raw = fetch_json(loc_url)

        meta = meta_raw[0] if isinstance(meta_raw, list) and meta_raw else {}
        centroide = meta.get("centroide") or {}
        area_dim = meta.get("area", {}).get("dimensao")
        mesorregiao = (
            (loc_raw or {})
            .get("microrregiao", {})
            .get("mesorregiao", {})
            .get("nome")
        )

        malhas_municipios[code] = {
            "codigoIBGE": code,
            "municipio": (loc_raw or {}).get("nome"),
            "mesorregiao": mesorregiao,
            "latitude": float(centroide["latitude"]) if centroide.get("latitude") is not None else None,
            "longitude": float(centroide["longitude"]) if centroide.get("longitude") is not None else None,
            "area_km2": float(area_dim) if area_dim is not None else None,
            "geojson": geojson,
        }

    save_json(
        "ibge_malhas_municipios.json",
        {
            "fonte": "IBGE — Malhas Territoriais v3 (GeoJSON intermediária) e Localidades v1",
            "data_consulta": data_consulta,
            "municipios": malhas_municipios,
        },
    )
    print("=== ENRIQUECIMENTO CONCLUÍDO COM SUCESSO ===")


if __name__ == "__main__":
    main()
