---
title: "Parâmetro Candidato — Rendimento Específico de H₂ por Reforma a Vapor de Biogás Bruto (SMR/BSR)"
tipo_nota: parametro_candidato
parametro_chave: "rendimento_especifico_h2_biogas_smr"
dominio: hidrogenio
status_pits: "CANDIDATO_EM_ESTUDO"
minimo: 0.14
tipico: null
maximo: 0.19
unidade: "kg H2/Nm3 biogas"
condicoes: "Simulação de processo em Aspen Plus para Reforma a Vapor de Biogás/LFG variando S/C, temperatura, pressão e composição; consumo energético específico 0.048–0.075 MWh/kg H2 e demanda térmica auxiliar de 1.4–2.1 Nm3 biogás combustível por Nm3 reformado"
tipo_estudo: SIMULACAO
escala: industrial
doi_url: "https://doi.org/10.3390/en18102631"
nota_literatura: "[[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2]]"
referencia: "Singh, Sirini & Lombardi (2025), Energies, 18(10), 2631"
agente_responsavel: cientista-hidrogenio-termoquimica
data_revisao: 2026-12-29
tags:
  - cerebro
  - parametro
  - dominio/hidrogenio
---

# Parâmetro Candidato — Rendimento Específico de $\text{H}_2$ por Reforma a Vapor de Biogás Bruto (SMR/BSR)

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]] | [[Hidrogenio-e-Termoquimica-Biomassa]]

> [!warning] Regra de Monotonicidade e Proveniência
> - Monotonicidade verificada: `minimo = 0.14 <= maximo = 0.19` ($\text{kg H}_2\text{/Nm}^3\text{ biogás}$), mantendo `tipico: null` porque o resumo primário reporta o intervalo operacional $[0{,}14;\ 0{,}19]$ sem ponto central único (proibição de interpolação artificial).
> - Conformidade estequiométrica verificada via `vibe-math`: equivale a $2{,}59\text{–}3{,}52\text{ mol H}_2\text{/mol CH}_4$ (a $60\%\text{ CH}_4$ e $\rho_{\text{CH}_4} = 0{,}7168\text{ kg/Nm}^3$ ISO 6976:2016), estritamente abaixo do teto molecular de $4{,}0\text{ mol H}_2\text{/mol CH}_4$.

## 1. Definição Física e Escopo

- **Variável / Chave candidata:** `rendimento_especifico_h2_biogas_smr`
- **Base-alvo na PITS:** `data/literature/h2_parametros.csv` (validação cruzada da Rota B em `src/lib/calcH2.ts`)
- **Matéria-prima / Tecnologia:** Reforma catalítica a vapor (SMR/BSR) de biogás metânico comparada à reforma a seco (DMR: $0{,}104\text{–}0{,}136\text{ kg H}_2\text{/Nm}^3$).
- **Condições de referência:** Alimentação expressa por $\text{Nm}^3$ de biogás enviado ao reformador; consumo energético específico reportado entre $0{,}048$ e $0{,}075\text{ MWh/kg H}_2$, exigindo $1{,}4$ a $2{,}1\text{ Nm}^3$ adicionais de biogás como combustível térmico externo por $\text{Nm}^3$ reformado.

## 2. Evidência Documental

- **Referência completa:** Singh, D., Sirini, P., & Lombardi, L. (2025). *Green Hydrogen Production from Biogas or Landfill Gas by Steam Reforming or Dry Reforming: Specific Production and Energy Requirements*. Energies, 18(10), 2631.
- **DOI / URL oficial:** `https://doi.org/10.3390/en18102631`
- **Nota de literatura no cofre:** [[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2]]

## 3. Checagem de Coerência e Pendências

- [x] **Auditoria cruzada de $\rho_{\text{CH}_4}$ (Ciclo C1 do [[Curriculo-Continuo-e-Lacunas]]):** `vibe-math` confirmou que $\rho_{\text{CH}_4} = 0{,}7168\text{ kg/Nm}^3$ corresponde a $0^\circ\text{C}, 1\text{ atm}$ (CNTP, ISO 6976:2016), enquanto `0.657 kg/Nm3` em `data/literature/h2_parametros.csv` corresponde fisicamente a $25^\circ\text{C}, 1\text{ atm}$ ($\approx 0{,}656\text{ kg/Sm}^3$).
- [x] Identificado também em auditoria OpenAlex que o DOI `10.1016/j.ijhydene.2013.04.140` associado a `rendimento_h2_ch4` em `h2_parametros.csv` aponta para artigo de células PEMFC (Burheim et al., 2013), tornando [[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2]] referência essencial para saneamento bibliográfico futuro da Rota B.
- [ ] Extrair tabela completa de frações de $\text{CH}_4$ e perdas PSA do texto integral aberto de Singh et al. (2025) antes de definir valor `tipico` e converter para $\text{mol H}_2\text{/mol CH}_4$ líquido pós-PSA.
