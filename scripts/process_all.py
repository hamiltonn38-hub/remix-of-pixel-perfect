"""
Pipeline central de processamento de dados (PITS)
Consolida todas as fontes brutas reais (IBGE SIDRA, MapBiomas Col. 11, INMET BDMEP & Normais,
IPECE IQM, SFB/IFN-CE e MapBiomas Alerta) para os 10 municípios-piloto cearenses.

Gera:
- data/processed/municipios_processed.json
- data/processed/alertas_auditados.json (limpo, sem PII/e-mail)
- data/MANIFEST.json (proveniência completa e hash SHA-256 de cada fonte bruta conforme Regra 4)
"""

import hashlib
import json
import math
import os
from datetime import datetime

ROOT_DIR = os.path.join(os.path.dirname(__file__), "..")
RAW_DIR = os.path.join(ROOT_DIR, "data", "raw")
PROCESSED_DIR = os.path.join(ROOT_DIR, "data", "processed")
os.makedirs(PROCESSED_DIR, exist_ok=True)

# Salário mínimo vigente no Brasil em 2022 (Lei nº 14.358/2022), referência para o Censo 2022
SALARIO_MINIMO_2022_BRL = 1212.0

# Critério WMO de completude mínima para total anual válido de estação horária (80% de 8.784 h em ano bissexto)
HORAS_ANO_BISSEXTO_2024 = 8784.0
WMO_COMPLETUDE_MIN_PCT = 80.0

MUNICIPIOS = [
    {"codigo": "2311306", "nome": "Quixadá"},
    {"codigo": "2304103", "nome": "Crateús"},
    {"codigo": "2305506", "nome": "Iguatu"},
    {"codigo": "2312908", "nome": "Sobral"},
    {"codigo": "2307304", "nome": "Juazeiro do Norte"},
    {"codigo": "2304202", "nome": "Crato"},
    {"codigo": "2312700", "nome": "Senador Pompeu"},
    {"codigo": "2313302", "nome": "Tauá"},
    {"codigo": "2302800", "nome": "Canindé"},
    {"codigo": "2303501", "nome": "Cascavel"},
]


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def get_file_sha256(path):
    if not os.path.exists(path):
        return None
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()


def load_json(name):
    p = os.path.join(RAW_DIR, name)
    if os.path.exists(p):
        with open(p, "r", encoding="utf-8") as f:
            return json.load(f)
    return None


def get_sidra_val(data, mun_code, var_code=None, cat_codes=None):
    if not data or len(data) <= 1:
        return None
    for row in data[1:]:
        has_mun = any(str(row.get(k)) == str(mun_code) for k in row.keys() if k.endswith("C"))
        if not has_mun:
            continue
        if var_code and str(row.get("D2C")) != str(var_code):
            continue
        if cat_codes:
            row_c_vals = {str(v) for k, v in row.items() if k.endswith("C") and k not in ["D1C", "D2C"]}
            if not all(str(c) in row_c_vals for c in cat_codes):
                continue
        val_str = str(row.get("V", "")).strip().replace(",", ".")
        if val_str in ["..", "-", "...", "X", ""]:
            return 0
        try:
            return float(val_str) if "." in val_str else int(val_str)
        except Exception:
            return val_str
    return None


def get_sidra_year(data, mun_code, var_code=None):
    if not data or len(data) <= 1:
        return None
    for row in data[1:]:
        has_mun = any(str(row.get(k)) == str(mun_code) for k in row.keys() if k.endswith("C"))
        if not has_mun:
            continue
        if var_code and str(row.get("D2C")) != str(var_code):
            continue
        yr = str(row.get("D1C", "")).strip()
        if yr.isdigit():
            return int(yr)
    return None


def main():
    print("=== EXECUTANDO PIPELINE DE PROCESSAMENTO PITS ===")
    data_consulta_atual = datetime.now().strftime("%d/%m/%Y")

    # 1. Carregar dados brutos originais
    pop_area_raw = load_json("ibge_censo2022_pop_area.json")
    pevs_raw = load_json("ibge_pevs_lenha.json")
    agua_raw = load_json("ibge_censo2022_agua.json")
    esgoto_raw = load_json("ibge_censo2022_esgoto.json")
    lixo_raw = load_json("ibge_censo2022_lixo.json")
    terras_raw = load_json("ibge_censoagro2017_utilizacao_terras.json")
    praticas_raw = load_json("ibge_censoagro2017_praticas.json")
    adub_raw = load_json("ibge_censoagro2017_adubacao_assoc.json")
    org_raw = load_json("ibge_censoagro2017_organica.json")
    assist_raw = load_json("ibge_censoagro2017_assistencia.json")
    solar_raw = load_json("ibge_censoagro2017_energia_solar.json")
    mapbiomas_raw = load_json("mapbiomas_col11_municipios.json")
    iqm_raw = load_json("ipece_iqm_municipios.json")
    clima_raw = load_json("precipitacao_municipios.json")
    estacoes_coords_raw = load_json("inmet_estacoes_proximas.json") or []
    alertas_raw = load_json("mapbiomas_alertas_municipios.json")
    biomassa_raw = load_json("ifn_biomassa_ce.json")

    # 1b. Carregar novas bases oficiais baixadas
    ppm_raw = load_json("ibge_ppm_rebanhos.json")
    pib_raw = load_json("ibge_pib_municipios.json")
    rend_raw = load_json("ibge_censo2022_rendimento.json")
    censo2010_energia_raw = load_json("ibge_censo2010_energia.json")
    pnadc_energia_raw = load_json("ibge_pnadc_ce_energia.json")
    normais_raw = load_json("inmet_normais_ce.json") or {}
    malhas_raw = load_json("ibge_malhas_municipios.json") or {}
    malhas_mun_raw = malhas_raw.get("municipios", {})

    coords_por_mun = {item["codigoIBGE"]: item for item in estacoes_coords_raw if "codigoIBGE" in item}
    estacoes_normais = normais_raw.get("estacoes", [])

    pnadc_energia_ce_pct = None
    pnadc_energia_ano = 2025
    if pnadc_energia_raw and len(pnadc_energia_raw) > 1:
        try:
            pnadc_energia_ce_pct = float(str(pnadc_energia_raw[1].get("V", "0")).replace(",", "."))
            pnadc_energia_ano = int(pnadc_energia_raw[1].get("D1C", 2025))
        except Exception:
            pass

    # Hashes dos arquivos brutos
    raw_hashes = {
        "ibge_censo2022_pop_area.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2022_pop_area.json")),
        "ibge_pevs_lenha.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_pevs_lenha.json")),
        "ibge_censo2022_agua.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2022_agua.json")),
        "ibge_censo2022_esgoto.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2022_esgoto.json")),
        "ibge_censo2022_lixo.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2022_lixo.json")),
        "ibge_censo2022_rendimento.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2022_rendimento.json")),
        "ibge_censo2010_energia.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censo2010_energia.json")),
        "ibge_pnadc_ce_energia.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_pnadc_ce_energia.json")),
        "ibge_ppm_rebanhos.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_ppm_rebanhos.json")),
        "ibge_pib_municipios.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_pib_municipios.json")),
        "ibge_censoagro2017_utilizacao_terras.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_utilizacao_terras.json")),
        "ibge_censoagro2017_praticas.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_praticas.json")),
        "ibge_censoagro2017_adubacao_assoc.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_adubacao_assoc.json")),
        "ibge_censoagro2017_organica.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_organica.json")),
        "ibge_censoagro2017_assistencia.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_assistencia.json")),
        "ibge_censoagro2017_energia_solar.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_censoagro2017_energia_solar.json")),
        "mapbiomas_col11_zip": get_file_sha256(os.path.join(RAW_DIR, "MAPBIOMAS_BRAZIL-COL.11-BIOME_STATE_MUNICIPALITY.zip")),
        "mapbiomas_alertas_municipios.json": get_file_sha256(os.path.join(RAW_DIR, "mapbiomas_alertas_municipios.json")),
        "ifn_biomassa_ce.json": get_file_sha256(os.path.join(RAW_DIR, "ifn_biomassa_ce.json")),
        "ipece_iqm_2026_xlsx": get_file_sha256(os.path.join(RAW_DIR, "IQM_Base-de-Dados_2026.xlsx")),
        "ipece_resultados_xlsx": get_file_sha256(os.path.join(RAW_DIR, "Resultados_2018-2026.xlsx")),
        "inmet_2024_zip": get_file_sha256(os.path.join(RAW_DIR, "inmet_dadoshistoricos_2024.zip")),
        "inmet_normais_ce.json": get_file_sha256(os.path.join(RAW_DIR, "inmet_normais_ce.json")),
        "ibge_malhas_municipios.json": get_file_sha256(os.path.join(RAW_DIR, "ibge_malhas_municipios.json")),
        "taxonomy_resolved.json": get_file_sha256(os.path.join(RAW_DIR, "taxonomy_resolved.json")),
    }

    manifest_entries = []
    processed_municipios = {}
    alertas_auditados_mun = {}
    malhas_processadas_mun = {}

    for m in MUNICIPIOS:
        code = m["codigo"]
        nome = m["nome"]
        print(f"-> Processando município {nome} ({code})...")

        # 1. População e Área (Censo 2022)
        pop = get_sidra_val(pop_area_raw, code, var_code="93")
        area = get_sidra_val(pop_area_raw, code, var_code="6318")
        densidade = round(pop / area, 2) if pop and area else None

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "populacao",
            "valor": pop, "unidade": "habitantes", "ano": 2022, "instituicao": "IBGE",
            "tabela": "Tabela 4714", "variavel_codigo": "V93",
            "url": f"https://apisidra.ibge.gov.br/values/t/4714/p/last%201/v/93/n6/{code}",
            "data_consulta": "11/10/2026", "raw_file": "ibge_censo2022_pop_area.json",
            "raw_sha256": raw_hashes["ibge_censo2022_pop_area.json"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "area_territorial",
            "valor": area, "unidade": "km²", "ano": 2022, "instituicao": "IBGE",
            "tabela": "Tabela 4714", "variavel_codigo": "V6318",
            "url": f"https://apisidra.ibge.gov.br/values/t/4714/p/last%201/v/6318/n6/{code}",
            "data_consulta": "11/10/2026", "raw_file": "ibge_censo2022_pop_area.json",
            "raw_sha256": raw_hashes["ibge_censo2022_pop_area.json"],
        })

        malha_entry = malhas_mun_raw.get(code)
        if malha_entry:
            malhas_processadas_mun[code] = {
                "codigoIBGE": code,
                "municipio": malha_entry.get("municipio") or nome,
                "mesorregiao": malha_entry.get("mesorregiao"),
                "latitude": malha_entry.get("latitude"),
                "longitude": malha_entry.get("longitude"),
                "area_km2": malha_entry.get("area_km2") or area,
                "geojson": malha_entry.get("geojson"),
            }
            manifest_entries.append({
                "municipio": nome, "codigoIBGE": code, "variavel": "malha_territorial_ibge",
                "valor": malha_entry.get("area_km2") or area,
                "unidade": "GeoJSON + centroide", "ano": 2022, "instituicao": "IBGE",
                "tabela": "Malhas Territoriais v3 / Localidades v1",
                "variavel_codigo": f"Polígono GeoJSON ({malha_entry.get('mesorregiao') or 'CE'})",
                "url": f"https://servicodados.ibge.gov.br/api/v3/malhas/municipios/{code}?formato=application/vnd.geo+json&qualidade=intermediaria",
                "data_consulta": malhas_raw.get("data_consulta", data_consulta_atual),
                "raw_file": "ibge_malhas_municipios.json",
                "raw_sha256": raw_hashes["ibge_malhas_municipios.json"],
            })

        # 2. Lenha PEVS 2025
        lenha_m3 = get_sidra_val(pevs_raw, code, var_code="144", cat_codes=["3434"])
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "lenha_extrativismo_vegetal",
            "valor": lenha_m3, "unidade": "m³", "ano": 2025, "instituicao": "IBGE",
            "tabela": "Tabela 289 (PEVS)", "variavel_codigo": "V144 / C3434 (7.2 - Lenha)",
            "url": f"https://apisidra.ibge.gov.br/values/t/289/p/last%201/v/144/c193/3434/n6/{code}",
            "data_consulta": "11/10/2026", "raw_file": "ibge_pevs_lenha.json",
            "raw_sha256": raw_hashes["ibge_pevs_lenha.json"],
        })

        # 3. IVS Próprio Censo 2022 (4 dimensões reais: água, esgoto, lixo e carência de renda)
        total_dom = get_sidra_val(agua_raw, code, var_code="381", cat_codes=["72129"]) or 1
        agua_rede = get_sidra_val(agua_raw, code, var_code="381", cat_codes=["72144"]) or 0
        p_agua = round((total_dom - agua_rede) / total_dom, 4)

        esgoto_total = get_sidra_val(esgoto_raw, code, var_code="381", cat_codes=["46292"]) or total_dom
        esgoto_rede = get_sidra_val(esgoto_raw, code, var_code="381", cat_codes=["46290"]) or 0
        p_esgoto = round((esgoto_total - esgoto_rede) / esgoto_total, 4)

        lixo_total = get_sidra_val(lixo_raw, code, var_code="381", cat_codes=["10972"]) or total_dom
        lixo_coletado = get_sidra_val(lixo_raw, code, var_code="381", cat_codes=["2520"]) or 0
        p_lixo = round((lixo_total - lixo_coletado) / lixo_total, 4)

        rend_medio = get_sidra_val(rend_raw, code, var_code="13502")
        rend_mediano = get_sidra_val(rend_raw, code, var_code="13503")
        if rend_mediano is None or rend_mediano <= 0:
            raise RuntimeError(f"Rendimento mediano ausente para {nome} ({code})")
        # Carência de renda: déficit do rendimento mediano municipal em relação ao salário mínimo de 2022 (R$ 1.212)
        p_renda = round(max(0.0, min(1.0, 1.0 - (float(rend_mediano) / SALARIO_MINIMO_2022_BRL))), 4)

        ivs_proprio = round((p_agua + p_esgoto + p_lixo + p_renda) / 4.0, 4)

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "ivs_proprio_censo2022",
            "valor": ivs_proprio, "unidade": "índice (0-1)", "ano": 2022, "instituicao": "PITS / IBGE Censo Demográfico",
            "tabela": "Equação 4 (Tabelas 6803, 6806, 6892 e 10299)",
            "variavel_codigo": "Média equiponderada (25% cada): água, esgoto, lixo e déficit de renda vs. SM 2022",
            "url": "https://apisidra.ibge.gov.br/values/t/6803",
            "data_consulta": data_consulta_atual, "raw_file": "ibge_censo2022_rendimento.json",
            "raw_sha256": raw_hashes["ibge_censo2022_rendimento.json"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "rendimento_mediano_censo2022",
            "valor": rend_mediano, "unidade": "R$/mês", "ano": 2022, "instituicao": "IBGE",
            "tabela": "Tabela 10299 (Censo 2022)", "variavel_codigo": "V13503 (Rendimento nominal mediano mensal, 14+ anos)",
            "url": f"https://apisidra.ibge.gov.br/values/t/10299/p/last%201/v/13503/c2/6794/c629/32385/c58/95253/n6/{code}",
            "data_consulta": data_consulta_atual, "raw_file": "ibge_censo2022_rendimento.json",
            "raw_sha256": raw_hashes["ibge_censo2022_rendimento.json"],
        })

        # Referência contextual de energia elétrica (Censo 2010 municipal + PNADc 2025 Ceará)
        c10_total = get_sidra_val(censo2010_energia_raw, code, var_code="96", cat_codes=["0", "0"]) or 1
        c10_sem_energia = get_sidra_val(censo2010_energia_raw, code, var_code="96", cat_codes=["3018"]) or 0
        c10_sem_energia_pct = round((c10_sem_energia / c10_total) * 100, 2)

        # 3b. Economia Municipal (PIB Table 5938)
        pib_mil = get_sidra_val(pib_raw, code, var_code="37") or 0
        pib_ano = get_sidra_year(pib_raw, code, var_code="37") or 2023
        vab_agro_mil = get_sidra_val(pib_raw, code, var_code="513") or 0
        vab_ind_mil = get_sidra_val(pib_raw, code, var_code="517") or 0
        pib_per_capita = round((float(pib_mil) * 1000.0) / float(pop), 2) if pop else None

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "pib_municipal",
            "valor": pib_mil, "unidade": "Mil Reais", "ano": pib_ano, "instituicao": "IBGE",
            "tabela": "Tabela 5938 (PIB Municípios)", "variavel_codigo": "V37 (PIB a preços correntes)",
            "url": f"https://apisidra.ibge.gov.br/values/t/5938/p/last%201/v/37/n6/{code}",
            "data_consulta": data_consulta_atual, "raw_file": "ibge_pib_municipios.json",
            "raw_sha256": raw_hashes["ibge_pib_municipios.json"],
        })

        # 3c. Pecuária Municipal (PPM Table 3939)
        ppm_ano = get_sidra_year(ppm_raw, code, var_code="105") or 2025
        reb_bovino = int(get_sidra_val(ppm_raw, code, var_code="105", cat_codes=["2670"]) or 0)
        reb_suino = int(get_sidra_val(ppm_raw, code, var_code="105", cat_codes=["32794"]) or 0)
        reb_caprino = int(get_sidra_val(ppm_raw, code, var_code="105", cat_codes=["2681"]) or 0)
        reb_ovino = int(get_sidra_val(ppm_raw, code, var_code="105", cat_codes=["2677"]) or 0)
        reb_galinaceos = int(get_sidra_val(ppm_raw, code, var_code="105", cat_codes=["32796"]) or 0)

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "rebanhos_ppm",
            "valor": reb_bovino + reb_suino + reb_caprino + reb_ovino,
            "unidade": "cabeças (bovinos+suínos+caprinos+ovinos)", "ano": ppm_ano, "instituicao": "IBGE",
            "tabela": "Tabela 3939 (PPM)", "variavel_codigo": "V105 / C79 (2670, 32794, 2681, 2677, 32796)",
            "url": f"https://apisidra.ibge.gov.br/values/t/3939/p/last%201/v/105/c79/2670,32794,2681,2677,32796/n6/{code}",
            "data_consulta": data_consulta_atual, "raw_file": "ibge_ppm_rebanhos.json",
            "raw_sha256": raw_hashes["ibge_ppm_rebanhos.json"],
        })

        # 4. Censo Agropecuário 2017
        total_est = get_sidra_val(terras_raw, code, var_code="9587", cat_codes=["110087"]) or 1
        est_saf = get_sidra_val(terras_raw, code, var_code="9587", cat_codes=["113476"]) or 0
        area_saf_ha = get_sidra_val(terras_raw, code, var_code="184", cat_codes=["113476"]) or 0.0
        pct_saf = round((est_saf / total_est) * 100, 2)

        area_past_nat = get_sidra_val(terras_raw, code, var_code="184", cat_codes=["113472"]) or 0.0
        area_past_plant = get_sidra_val(terras_raw, code, var_code="184", cat_codes=["113469"]) or 0.0
        area_matas = (get_sidra_val(terras_raw, code, var_code="184", cat_codes=["40679"]) or 0.0) + (get_sidra_val(terras_raw, code, var_code="184", cat_codes=["40680"]) or 0.0)
        area_lavouras = (get_sidra_val(terras_raw, code, var_code="184", cat_codes=["113470"]) or 0.0) + (get_sidra_val(terras_raw, code, var_code="184", cat_codes=["113471"]) or 0.0)

        est_manejo_flor = get_sidra_val(praticas_raw, code, var_code="183", cat_codes=["41002"]) or 0
        est_rotacao = get_sidra_val(praticas_raw, code, var_code="183", cat_codes=["112677"]) or 0
        est_adub_org = get_sidra_val(adub_raw, code, var_code="183", cat_codes=["46548"]) or 0
        pct_adub_org = round((est_adub_org / total_est) * 100, 2)

        est_org = get_sidra_val(org_raw, code, var_code="183", cat_codes=["47123"]) or 0
        pct_org = round((est_org / total_est) * 100, 2)

        est_assoc = get_sidra_val(adub_raw, code, var_code="183", cat_codes=["114543"]) or 0
        pct_assoc = round((est_assoc / total_est) * 100, 2)

        est_assist = get_sidra_val(assist_raw, code, var_code="183", cat_codes=["113111"]) or 0
        pct_assist = round((est_assist / total_est) * 100, 2)

        est_solar = get_sidra_val(solar_raw, code, var_code="183", cat_codes=["113135"]) or 0
        pct_solar = round((est_solar / total_est) * 100, 2)

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "safs_censoagro2017",
            "valor": pct_saf, "unidade": "% estabelecimentos", "ano": 2017, "instituicao": "IBGE",
            "tabela": "Tabela 6881", "variavel_codigo": "V9587 / Cat 113476 (Sistemas agroflorestais)",
            "url": "https://apisidra.ibge.gov.br/values/t/6881",
            "data_consulta": "11/10/2026", "raw_file": "ibge_censoagro2017_utilizacao_terras.json",
            "raw_sha256": raw_hashes["ibge_censoagro2017_utilizacao_terras.json"],
        })

        # 5. MapBiomas Coleção 11
        mb_mun = mapbiomas_raw.get("municipios", {}).get(code, {}).get("dados", []) if mapbiomas_raw else []
        mb_serie = {}
        for y in range(1985, 2026):
            y_key = f"y{y}"
            nativa_ha = 0.0
            total_ha = 0.0
            pastagem_ha = 0.0
            agricultura_ha = 0.0
            for d in mb_mun:
                cls_id = int(d.get("class", 0))
                val_ha = float(d.get(y_key, 0.0) or 0.0)
                total_ha += val_ha
                if cls_id in [3, 4, 12]:  # Florestal, Savânica, Campestre
                    nativa_ha += val_ha
                elif cls_id == 15:
                    pastagem_ha += val_ha
                elif cls_id in [41, 48]:
                    agricultura_ha += val_ha
            pct_nativa = round((nativa_ha / total_ha) * 100, 2) if total_ha > 0 else 0.0
            mb_serie[str(y)] = {
                "nativa_ha": round(nativa_ha, 1),
                "nativa_pct": pct_nativa,
                "pastagem_ha": round(pastagem_ha, 1),
                "agricultura_ha": round(agricultura_ha, 1),
                "total_mapeado_ha": round(total_ha, 1),
            }

        recente_2025 = mb_serie.get("2025", {})
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "cobertura_vegetal_nativa_2025",
            "valor": recente_2025.get("nativa_pct"), "unidade": "% da área total", "ano": 2025,
            "instituicao": "MapBiomas", "tabela": "Coleção 11 - Estatísticas Municipais",
            "variavel_codigo": "Classes 3 + 4 + 12 (Florestal, Savânica, Campestre)",
            "url": "https://brasil.mapbiomas.org/downloads/estatisticas/",
            "data_consulta": "11/10/2026", "raw_file": "MAPBIOMAS_BRAZIL-COL.11-BIOME_STATE_MUNICIPALITY.zip",
            "raw_sha256": raw_hashes["mapbiomas_col11_zip"],
        })

        # 6. Clima e Precipitação INMET (BDMEP 2024 + Normal Climatológica 1991-2020 local)
        clima_mun = {}
        if clima_raw and "municipios" in clima_raw:
            for cm in clima_raw["municipios"]:
                if cm.get("codigoIBGE") == code:
                    clima_mun = dict(cm)
                    break

        mun_coord = coords_por_mun.get(code, {})
        mun_lat = mun_coord.get("lat")
        mun_lon = mun_coord.get("lon")
        normal_proxima = None
        # 82487 Guaramiranga (Serra de Baturité, alt ~865 m, 1.726,8 mm/ano) é enclave
        # serrano de chuva orográfica e não representa municípios de depressão sertaneja
        # semiárida (ex.: Canindé, alt ~150 m). Excluí-la evita superestimar a normal local.
        ESTACOES_ENCLAVE_SERRANO = {"82487"}
        if mun_lat is not None and mun_lon is not None and estacoes_normais:
            melhor_dist = float("inf")
            for est in estacoes_normais:
                if str(est.get("codigo")) in ESTACOES_ENCLAVE_SERRANO:
                    continue
                dist = haversine_km(mun_lat, mun_lon, est["lat"], est["lon"])
                if dist < melhor_dist:
                    melhor_dist = dist
                    normal_proxima = {**est, "distanciaKm": dist}

        reg_horarios = int(clima_mun.get("precipitacao_2024", {}).get("registros_horarios") or 0)
        precip_2024_bruta = clima_mun.get("precipitacao_2024", {}).get("precipitacao_total_mm")
        completude_2024_pct = round(min(100.0, (reg_horarios / HORAS_ANO_BISSEXTO_2024) * 100.0), 1)
        serie_2024_valida = reg_horarios >= (HORAS_ANO_BISSEXTO_2024 * (WMO_COMPLETUDE_MIN_PCT / 100.0))

        normal_anual_mm = normal_proxima["anual_mm"] if normal_proxima else clima_mun.get("precipitacao_normal_referencia_mm")
        deficit_2024 = None
        if serie_2024_valida and precip_2024_bruta is not None and normal_anual_mm:
            deficit_2024 = round(max(0.0, (float(normal_anual_mm) - float(precip_2024_bruta)) / float(normal_anual_mm)), 4)

        clima_mun["completude_2024_pct"] = completude_2024_pct
        clima_mun["serie_2024_valida"] = serie_2024_valida
        clima_mun["deficit_pluviometrico_2024"] = deficit_2024
        if normal_proxima:
            clima_mun["normal_climatologica_1991_2020"] = {
                "codigo_wmo": normal_proxima["codigo"],
                "estacao": normal_proxima["nome"],
                "uf": normal_proxima["uf"],
                "distanciaKm": normal_proxima["distanciaKm"],
                "anual_mm": normal_proxima["anual_mm"],
                "mensal_mm": normal_proxima["mensal_mm"],
            }

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "precipitacao_anual_2024",
            "valor": precip_2024_bruta if serie_2024_valida else None,
            "unidade": "mm", "ano": 2024, "instituicao": "INMET",
            "tabela": "BDMEP 2024 (critério WMO ≥ 80% de registros horários)",
            "variavel_codigo": f"Estação {clima_mun.get('estacao_mais_proxima', {}).get('codigo')} ({completude_2024_pct}% completude)",
            "url": "https://portal.inmet.gov.br/uploads/dadoshistoricos/2024.zip",
            "data_consulta": "11/10/2026", "raw_file": "inmet_dadoshistoricos_2024.zip",
            "raw_sha256": raw_hashes["inmet_2024_zip"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "normal_pluviometrica_1991_2020",
            "valor": normal_anual_mm,
            "unidade": "mm/ano", "ano": 2020, "instituicao": "INMET",
            "tabela": "Normais Climatológicas 1991-2020 (N208)",
            "variavel_codigo": f"Estação WMO {normal_proxima['codigo']} ({normal_proxima['nome']})" if normal_proxima else "Quixeramobim 82586",
            "url": f"https://apitempo.inmet.gov.br/normais/consulta/1/N208/{normal_proxima['codigo']}" if normal_proxima else "https://apitempo.inmet.gov.br/normais/consulta/1/N208/82586",
            "data_consulta": data_consulta_atual, "raw_file": "inmet_normais_ce.json",
            "raw_sha256": raw_hashes["inmet_normais_ce.json"],
        })

        # 7. IQM IPECE
        iqm_mun = iqm_raw.get("municipios", {}).get(code, {}).get("dados", {}) if iqm_raw else {}
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "iqm_residuos_solidos",
            "valor": iqm_mun.get("iqm_2026", {}).get("iqm_somatorio", 1.0),
            "unidade": "pontuação (0-1)", "ano": 2026, "instituicao": "IPECE / SEMA-CE",
            "tabela": "IQM Base de Dados 2026", "variavel_codigo": "Tratamento de Resíduos Sólidos",
            "url": "https://www.ipece.ce.gov.br/cota-parte-do-icms/",
            "data_consulta": "11/10/2026", "raw_file": "IQM_Base-de-Dados_2026.xlsx",
            "raw_sha256": raw_hashes["ipece_iqm_2026_xlsx"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "icms_socioambiental_coeficiente_pct",
            "valor": iqm_mun.get("rateio_icms_socioambiental", {}).get("coeficiente_rateio_meio_ambiente_pct", 0.0115101),
            "unidade": "% da cota-parte ambiental (2%)", "ano": 2026, "instituicao": "IPECE / SEFAZ-CE",
            "tabela": "Resultados 2018-2026", "variavel_codigo": "Coeficiente de Rateio do Meio Ambiente (IQM)",
            "url": "https://www.ipece.ce.gov.br/cota-parte-do-icms/",
            "data_consulta": "11/10/2026", "raw_file": "Resultados_2018-2026.xlsx",
            "raw_sha256": raw_hashes["ipece_resultados_xlsx"],
        })

        # 8. MapBiomas Alerta (M1-7) — sem PII no arquivo processado
        alerta_mun = alertas_raw.get("municipios", {}).get(code, {}) if alertas_raw else {}
        total_alertas = alerta_mun.get("total_alertas", 0)
        area_desmatada_ha = alerta_mun.get("area_total_desmatada_ha", 0.0)
        alertas_limpos = []
        for a in alerta_mun.get("alertas", []):
            coord = a.get("coordenates")
            alertas_limpos.append({
                "alertCode": str(a.get("alertCode", "")),
                "areaHa": a.get("areaHa", 0),
                "detectedAt": a.get("detectedAt", ""),
                "publishedAt": a.get("publishedAt", ""),
                "sources": a.get("sources") or [],
                "statusName": a.get("statusName") or "published",
                "centroid": (
                    {"lat": coord["latitude"], "lng": coord["longitude"]}
                    if coord and coord.get("latitude") and coord.get("longitude")
                    else None
                ),
            })

        alertas_auditados_mun[code] = {
            "municipio": nome,
            "codigoIBGE": code,
            "territoryId": alerta_mun.get("territoryId"),
            "total_alertas": total_alertas,
            "area_total_desmatada_ha": area_desmatada_ha,
            "alertas": alertas_limpos,
        }

        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "alertas_desmatamento_mapbiomas",
            "valor": total_alertas, "unidade": "quantidade de alertas validados", "ano": 2026,
            "instituicao": "MapBiomas Alerta", "tabela": "API v2 GraphQL (SAD-Caatinga)",
            "variavel_codigo": f"Territory ID {alerta_mun.get('territoryId')} - Total de Alertas Publicados",
            "url": "https://plataforma.alerta.mapbiomas.org/api/v2/graphql",
            "data_consulta": "11/10/2026", "raw_file": "mapbiomas_alertas_municipios.json",
            "raw_sha256": raw_hashes["mapbiomas_alertas_municipios.json"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "area_desmatamento_alertas_ha",
            "valor": area_desmatada_ha, "unidade": "ha", "ano": 2026,
            "instituicao": "MapBiomas Alerta", "tabela": "API v2 GraphQL (SAD-Caatinga)",
            "variavel_codigo": f"Territory ID {alerta_mun.get('territoryId')} - Área Desmatada Acumulada",
            "url": "https://plataforma.alerta.mapbiomas.org/api/v2/graphql",
            "data_consulta": "11/10/2026", "raw_file": "mapbiomas_alertas_municipios.json",
            "raw_sha256": raw_hashes["mapbiomas_alertas_municipios.json"],
        })

        # 9. Biomassa Florestal (M1-2)
        bio_mun = biomassa_raw.get("municipios", {}).get(code, {}) if biomassa_raw else {}
        dens_bio = bio_mun.get("biomassa_densidade_territorial_t_ha", 0.0)
        total_bio = bio_mun.get("estoque_biomassa_total_t", 0.0)
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "biomassa_densidade_t_ha",
            "valor": dens_bio, "unidade": "t/ha", "ano": 2025,
            "instituicao": "Serviço Florestal Brasileiro (IFN-CE) / MapBiomas",
            "tabela": "Inventário Florestal Nacional do Ceará / MapBiomas Col. 11",
            "variavel_codigo": "Biomassa aérea territorial ponderada por remanescente nativo (34.5 t/ha)",
            "url": "https://snif.florestal.gov.br/pt-br/ifn",
            "data_consulta": "11/10/2026", "raw_file": "ifn_biomassa_ce.json",
            "raw_sha256": raw_hashes["ifn_biomassa_ce.json"],
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "estoque_biomassa_total_t",
            "valor": total_bio, "unidade": "t", "ano": 2025,
            "instituicao": "Serviço Florestal Brasileiro (IFN-CE) / MapBiomas",
            "tabela": "Inventário Florestal Nacional do Ceará / MapBiomas Col. 11",
            "variavel_codigo": "Estoque de biomassa total na vegetação nativa",
            "url": "https://snif.florestal.gov.br/pt-br/ifn",
            "data_consulta": "11/10/2026", "raw_file": "ifn_biomassa_ce.json",
            "raw_sha256": raw_hashes["ifn_biomassa_ce.json"],
        })

        # 10. Projetos Comunitários e Monitoramento Participativo (Regra 2c)
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "acordos_comunitarios_locais",
            "valor": None, "unidade": "acordos formalizados", "ano": 2026,
            "instituicao": "Cadastro Participativo Local", "tabela": "Acordos Comunitários de Conservação",
            "variavel_codigo": "Status: Dados indisponíveis (aguardando coleta de campo local)",
            "url": "NÃO APLICÁVEL",
            "data_consulta": "11/10/2026", "raw_file": None,
            "raw_sha256": None,
        })
        manifest_entries.append({
            "municipio": nome, "codigoIBGE": code, "variavel": "monitoramento_participativo_local",
            "valor": None, "unidade": "pontos monitorados", "ano": 2026,
            "instituicao": "Cadastro Participativo Local", "tabela": "Monitoramento de Campo Participativo",
            "variavel_codigo": "Status: Dados indisponíveis (aguardando coleta de campo local)",
            "url": "NÃO APLICÁVEL",
            "data_consulta": "11/10/2026", "raw_file": None,
            "raw_sha256": None,
        })

        # Montar registro processado do município
        processed_municipios[code] = {
            "codigoIBGE": code,
            "nome": nome,
            "demografia_censo2022": {
                "populacao_hab": pop,
                "area_territorial_km2": area,
                "densidade_demografica_hab_km2": densidade,
            },
            "economia_ibge": {
                "pib_ano": pib_ano,
                "pib_mil_reais": pib_mil,
                "pib_per_capita_reais": pib_per_capita,
                "vab_agropecuaria_mil_reais": vab_agro_mil,
                "vab_industria_mil_reais": vab_ind_mil,
                "rendimento_medio_mensal_2022_brl": rend_medio,
                "rendimento_mediano_mensal_2022_brl": rend_mediano,
                "salario_minimo_ref_2022_brl": SALARIO_MINIMO_2022_BRL,
            },
            "extrativismo_pevs_2025": {
                "lenha_extraida_m3": lenha_m3,
            },
            "pecuaria_ppm": {
                "ano": ppm_ano,
                "bovino": reb_bovino,
                "suino": reb_suino,
                "caprino": reb_caprino,
                "ovino": reb_ovino,
                "galinaceos": reb_galinaceos,
            },
            "ivs_proprio_censo2022": {
                "ivs": ivs_proprio,
                "indicadores": {
                    "prop_domicilios_sem_rede_agua": p_agua,
                    "prop_domicilios_esgotamento_inadequado": p_esgoto,
                    "prop_domicilios_lixo_nao_coletado": p_lixo,
                    "prop_carencia_renda": p_renda,
                },
            },
            "energia_referencia": {
                "ceara_pnadc_com_energia_pct": pnadc_energia_ce_pct,
                "ceara_pnadc_ano": pnadc_energia_ano,
                "censo2010_sem_energia_pct": c10_sem_energia_pct,
            },
            "agropecuaria_censoagro2017": {
                "total_estabelecimentos": total_est,
                "safs": {
                    "estabelecimentos": est_saf,
                    "estabelecimentos_pct": pct_saf,
                    "area_saf_ha": area_saf_ha,
                },
                "utilizacao_terras_ha": {
                    "pastagens_naturais": area_past_nat,
                    "pastagens_plantadas": area_past_plant,
                    "matas_naturais": area_matas,
                    "lavouras": area_lavouras,
                },
                "praticas_sustentaveis": {
                    "manejo_florestal_estab": est_manejo_flor,
                    "rotacao_culturas_estab": est_rotacao,
                    "adubacao_organica_pct": pct_adub_org,
                    "agricultura_organica_pct": pct_org,
                    "associativismo_sindicato_pct": pct_assoc,
                    "orientacao_tecnica_pct": pct_assist,
                    "energia_solar_estab_pct": pct_solar,
                },
            },
            "cobertura_mapbiomas_col11": {
                "ano_recente": 2025,
                "vegetacao_nativa_recente_pct": recente_2025.get("nativa_pct"),
                "vegetacao_nativa_recente_ha": recente_2025.get("nativa_ha"),
                "pastagem_recente_ha": recente_2025.get("pastagem_ha"),
                "agricultura_recente_ha": recente_2025.get("agricultura_ha"),
                "serie_historica_1985_2025": mb_serie,
            },
            "clima_inmet": clima_mun,
            "iqm_icms_socioambiental_ipece": iqm_mun,
            "alertas_desmatamento_mapbiomas": {
                "territoryId": alerta_mun.get("territoryId"),
                "total_alertas": total_alertas,
                "area_total_desmatada_ha": area_desmatada_ha,
                "fonte": "MapBiomas Alerta API v2",
            },
            "biomassa_florestal_ifn": {
                "biomassa_densidade_territorial_t_ha": dens_bio,
                "estoque_biomassa_total_t": total_bio,
                "vegetacao_nativa_2025_ha": bio_mun.get("vegetacao_nativa_2025_ha"),
                "fonte": "SFB/IFN-CE e Sampaio & Silva (2005)",
            },
            "projetos_comunitarios_locais": {
                "status": "Dados indisponíveis",
                "motivo": "Aguardando coleta de campo local; sem acordos comunitários formalizados registrados na base pública",
                "acordos_comunitarios": None,
                "monitoramento_participativo": None,
            },
        }

    # Salvar data/processed/municipios_processed.json
    out_proc = os.path.join(PROCESSED_DIR, "municipios_processed.json")
    with open(out_proc, "w", encoding="utf-8") as f:
        json.dump(processed_municipios, f, ensure_ascii=False, indent=2)
    print(f"[OK] Dados consolidados processados salvos em {out_proc}")

    # Salvar data/processed/alertas_auditados.json (limpo, sem PII)
    out_alertas = os.path.join(PROCESSED_DIR, "alertas_auditados.json")
    with open(out_alertas, "w", encoding="utf-8") as f:
        json.dump({
            "fonte": "MapBiomas Alerta API v2 (SAD-Caatinga)",
            "url": "https://plataforma.alerta.mapbiomas.org/api/v2/graphql",
            "data_consulta": alertas_raw.get("data_consulta", "11/10/2026") if alertas_raw else "11/10/2026",
            "municipios": alertas_auditados_mun,
        }, f, ensure_ascii=False, indent=2)
    print(f"[OK] Alertas auditados (sem PII) salvos em {out_alertas}")

    # Salvar data/processed/malhas_ibge.json
    out_malhas = os.path.join(PROCESSED_DIR, "malhas_ibge.json")
    with open(out_malhas, "w", encoding="utf-8") as f:
        json.dump({
            "fonte": malhas_raw.get("fonte", "IBGE — Malhas Territoriais v3"),
            "data_consulta": malhas_raw.get("data_consulta", data_consulta_atual),
            "municipios": malhas_processadas_mun,
        }, f, ensure_ascii=False, indent=2)
    print(f"[OK] Malhas territoriais IBGE salvas em {out_malhas} ({len(malhas_processadas_mun)} municípios)")

    # Salvar data/MANIFEST.json
    manifest_doc = {
        "sistema": "Plataforma de Inteligência Territorial Socioenergética (PITS)",
        "gerado_em": datetime.now().isoformat(),
        "total_registros_proveniencia": len(manifest_entries),
        "arquivos_brutos_hashes": raw_hashes,
        "registros": manifest_entries,
    }
    out_manifest = os.path.join(ROOT_DIR, "data", "MANIFEST.json")
    with open(out_manifest, "w", encoding="utf-8") as f:
        json.dump(manifest_doc, f, ensure_ascii=False, indent=2)
    print(f"[OK] Manifesto de proveniência gerado em {out_manifest} ({len(manifest_entries)} registros)")


if __name__ == "__main__":
    main()
