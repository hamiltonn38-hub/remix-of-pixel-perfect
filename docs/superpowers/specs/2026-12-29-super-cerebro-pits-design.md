# Especificação de Arquitetura — Super Cérebro PITS & Cofre Cognitivo Obsidian

- **Data:** 2026-12-29
- **Plataforma:** Plataforma de Inteligência Territorial Socioenergética (PITS) — Framework HAMILTON (`remix-of-pixel-perfect`)
- **Abordagem Escolhida:** Abordagem A — Sistema Cognitivo Dual (Conselho Científico + Time de Engenharia + Cofre Obsidian `cerebro/` com Funil de Homologação e Evolução Contínua)

---

## 1. Intenção e o Porquê

A **Plataforma de Inteligência Territorial Socioenergética (PITS)** já conta com uma equipe operacional de 6 papéis de engenharia e QA documentada em `.agents/TEAM.md` e regida por `AGENTS.md`, `docs/REGRAS.md` e `.agents/skills/pits-scientific-guardrails/SKILL.md`. Contudo, para que a plataforma evolua continuamente em profundidade científica, qualidade de simulações matemáticas e excelência de software, a equipe precisa de um **Super Cérebro** persistente.

O propósito deste projeto é criar esse núcleo cognitivo vivo: uma arquitetura onde **agentes cientistas especialistas** e **agentes desenvolvedores** trabalham em conjunto, estudando permanentemente tanto os **artigos científicos mais influentes (seminais)** quanto as **publicações mais recentes**, além de técnicas modernas de **simulação numérica, cálculo de produção de biogás, rotas termoquímicas de hidrogênio (H₂), manejo florestal da Caatinga, climatologia/geoprocessamento e engenharia React/TypeScript/Python**. Todo esse conhecimento passa a ser armazenado, interligado e auditado em um **Cofre Obsidian (`cerebro/`)**, alimentando um funil estruturado de propostas que se convertem em evoluções reais e verificadas para a PITS.

---

## 2. Objetivos, Não-Objetivos e Anti-Objetivos

### 2.1. Objetivos (Goals)
1. **Cofre Obsidian Nativo e Pré-Populado (`cerebro/`):** Criar um cofre completo na raiz do repositório usando Markdown Obsidian (propriedades YAML padronizadas, `[[wikilinks]]`, callouts, equações LaTeX), **Bases dinâmicas (`.base`)** (Tabelas, Cards e Kanban) e **Mapa Visual (`.canvas`)**, já povoado com:
   - a síntese fiel dos modelos e dados atuais da PITS (`docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md`, `docs/SENSIBILIDADE_IPSE.md`, `data/MANIFEST.json`, `data/literature/*.csv`);
   - uma **rodada inaugural real de literatura científica verificada** (artigos seminais de alto impacto e artigos recentes com DOIs reais consultados em bases acadêmicas como OpenAlex, PubMed, Europe PMC e arXiv);
   - as primeiras **propostas concretas de evolução da plataforma** estruturadas no laboratório do cofre.
2. **Equipe Unificada Cientistas + Desenvolvedores (`.agents/`):** Estender `.agents/TEAM.md` e `AGENTS.md` adicionando o coordenador cognitivo (`super-cerebro-orchestrator`) e 4 papéis científicos (`curador-literatura-cientifica`, `cientista-bioenergia-biogas`, `cientista-hidrogenio-termoquimica`, `cientista-territorial-caatinga`), integrados por handoffs formais aos 6 papéis de engenharia, UI, pesquisa GitHub, QA e operações já existentes.
3. **Funil de Homologação Científica em 4 Estágios:** Separar rigorosamente aprendizado exploratório de alteração em código de produção por meio dos estágios `1-Estudo` -> `2-Hipotese-Simulacao` -> `3-Pronto-Para-PITS` -> `4-Implementado`.
4. **Validação e Sincronização Determinística (`scripts/cerebro_sync.py`):** Criar um script Python 3 (usando exclusivamente biblioteca padrão para zero fragilidade de ambiente) que sincroniza o inventário criptográfico de `data/MANIFEST.json` e `data/literature/*.csv` com o cofre (`--sync`) e audita integridade estrutural, DOIs, links internos, arquivos `.base`/`.canvas` e guardrails institucionais (`--check`).
5. **Motor de Evolução Constante:** Instituir tanto o protocolo obrigatório de consulta e retroalimentação pós-tarefa na equipe quanto uma **automação agendada recorrente** no Antigravity (criada inicialmente desabilitada conforme política de segurança da plataforma, pronta para habilitação em 1 clique pelo usuário) para executar ciclos autônomos periódicos de estudo científico/técnico.

### 2.2. Não-Objetivos (Non-Goals)
- **Não acoplar o bundle React/Vite ao cofre Markdown:** A aplicação web em produção (`src/`) continuará consumindo módulos tipados em `src/data/` e `data/processed/`, sem importar arquivos de `cerebro/` no navegador.
- **Não depender do Obsidian Desktop aberto para operar:** Os agentes leem e escrevem arquivos `.md`, `.base` e `.canvas` diretamente conforme as especificações do plugin Obsidian; o uso da CLI `obsidian` é opcional para quando o usuário instalar e abrir o app desktop.

### 2.3. Anti-Objetivos (Anti-Goals)
- **Jamais sobrescrever modelos ou parâmetros de produção sem homologação:** Nenhum ciclo automático de leitura pode editar `src/lib/calc*.ts`, `data/literature/*.csv` ou `data/processed/*.json` pulando validação física/estequiométrica, registro em `data/MANIFEST.json` e revisão independente do `qa-verification-guardian`.
- **Jamais violar invariantes científicos e institucionais da PITS:** Proibido inventar números, DOIs, autores ou tendências; proibido substituir `null` por `0` (mantendo `"Dados indisponíveis"`); proibido alterar o IPSE a partir dos módulos satélites ($\Delta\text{IPSE} = 0$); proibido introduzir métricas econômicas especulativas ou equivalências populistas banidas pelos testes (`LCOE`, `LCOH`, `payback`, `R$/kg`, equivalências de carros/residências) nos módulos protegidos; proibido citar códigos ou entidades bloqueadas por `src/test/guardrailsInstitucional.test.ts`.
- **Jamais criar notas órfãs ou texto despejado sem estrutura:** Toda nota em `cerebro/` deve possuir frontmatter YAML válido, conexões `[[wikilinks]]` reais e utilidade direta para os objetivos da PITS.

---

## 3. Restrições Técnicas e de Governança

1. **Arquivos Protegidos (Somente Leitura):**
   - `.agents/skills/pits-scientific-guardrails/SKILL.md`
   - `docs/prompts/EXECUTOR_H2.md`
   - Asserções existentes em `src/test/guardrailsBioenergia.test.ts`, `src/test/guardrailsH2.test.ts` e `src/test/guardrailsInstitucional.test.ts` (nunca podem ser enfraquecidas).
2. **Retrocompatibilidade Integral de `.agents/`:**
   - Os 6 papéis, 6 skills e 6 playbooks existentes permanecem válidos e operacionais.
3. **Isolamento de Build, Lint e Git:**
   - `cerebro/` conterá apenas `.md`, `.base`, `.canvas` e JSON de configuração `.obsidian/` (zero arquivos `.ts`/`.tsx`/`.js` dentro do cofre), garantindo interferência zero em `npx tsc --noEmit`, `npm run lint` e `npm run build`.
   - `.gitignore` será atualizado apenas para ignorar arquivos efêmeros de sessão visual do Obsidian (`cerebro/.obsidian/workspace.json`, `cerebro/.obsidian/workspace-mobile.json`, `cerebro/.obsidian/cache`), mantendo notas, bases, canvas e configuração de grafo versionáveis.
4. **Compatibilidade Windows:**
   - Scripts Python devem ler e gravar explicitamente em `utf-8` (`encoding="utf-8"`). Comandos Node/NPM em PowerShell devem respeitar a nota de `npm.cmd` / `npx.cmd` documentada em `AGENTS.md`.

---

## 4. Abordagens Consideradas

1. **Abordagem A (Escolhida pelo Usuário) — Sistema Cognitivo Dual:** Super Cérebro Orquestrador coordenando Ala Científica (4 especialistas) + Ala de Engenharia (6 especialistas atuais), com memória estruturada no cofre `cerebro/` (Markdown + `.base` + `.canvas`), funil de homologação em 4 estágios, validador Python `scripts/cerebro_sync.py` e automação recorrente de estudo. *Escolhida por unir profundidade científica por domínio com proteção total aos guardrails de produção da PITS.*
2. **Abordagem B (Descartada) — Agente Único Polímata + Notas Soltas:** Dilui a separação Escritor/Revisor de `.agents/TEAM.md` e perde profundidade ao misturar literatura de múltiplos domínios e código na mesma janela de contexto.
3. **Abordagem C (Descartada) — Auto-Modificação Direta de Código em Background:** Alto risco de contaminar parâmetros regionais do Semiárido cearense com valores experimentais não aplicáveis sem curadoria crítica.

---

## 5. Desenho Detalhado do Sistema

*(Nota de autoria: o usuário definiu o objetivo de aprendizado contínuo amplo — artigos influentes e novos, simulações, biogás, programação e tudo o que for necessário para a evolução constante da PITS —, o uso do Obsidian e a escolha da Abordagem A. As escolhas concretas de nomes de pastas, esquemas YAML, divisão dos 4 cientistas, script `cerebro_sync.py` e cadência padrão da automação abaixo são decisões de engenharia propostas para materializar essa visão no repositório atual.)*

### 5.1. Topologia da Equipe Integrada (`.agents/`)

A equipe passa a operar com **11 papéis** organizados em um núcleo de coordenação e duas alas complementares:

#### A. Núcleo de Coordenação
- **`super-cerebro-orchestrator`** *(novo — `.agents/roles/super-cerebro-orchestrator.md`)*:
  - Mantém o currículo vivo de estudos (`cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`), despacha rodadas de pesquisa para a Ala Científica e para o `github-forum-research-scout`, sintetiza descobertas cruzadas no cofre `cerebro/` e promove propostas maduras ao estágio `3-Pronto-Para-PITS`.
- **`tech-lead-orchestrator`** *(existente — `.agents/roles/tech-lead-orchestrator.md`, atualizado para integração)*:
  - Recebe propostas `3-Pronto-Para-PITS` (ou demandas diretas do usuário), define propriedade disjunta de arquivos na Ala de Engenharia e conduz até o gate do `qa-verification-guardian`.

#### B. Ala Científica (Novos Papéis em `.agents/roles/`)
1. **`curador-literatura-cientifica`** (`.agents/roles/curador-literatura-cientifica.md`):
   - Opera skills acadêmicas (`literature-search-openalex`, `pubmed-database`, `literature-search-europepmc`, `literature-search-arxiv`, `citation-management`, `scientific-critical-thinking`).
   - Busca pares complementares em cada tema: **clássicos seminais mais citados** (fundamentação teórica consolidada) + **artigos de fronteira (2022–2026+)** (avanços recentes).
   - Verifica DOI/URL real, classifica escala (`laboratorio`, `bancada`, `piloto`, `industrial`, `nacional`) e tipo de estudo (`EXPERIMENTAL`, `SIMULACAO`, `REVISAO`), e grava fichamentos padronizados em `cerebro/01-Literatura/`.
2. **`cientista-bioenergia-biogas`** (`.agents/roles/cientista-bioenergia-biogas.md`):
   - Domínio: cinética de digestão anaeróbia (1ª ordem, Gompertz modificado, Chen-Hashimoto, ADM1 simplificado), curvas de BMP, estabilidade química (relação C/N, alcalinidade, inibição por $\text{NH}_3$/AGVs), co-digestão de dejetos pecuários do Semiárido com palma forrageira (*Opuntia ficus-indica*), balanço de sólidos totais e reuso de água/fração líquida do digestato, fatores MCF/IPCC, CHP e purificação de biometano (Res. ANP 886/2022).
3. **`cientista-hidrogenio-termoquimica`** (`.agents/roles/cientista-hidrogenio-termoquimica.md`):
   - Domínio: gaseificação de biomassa lignocelulósica da Caatinga, pirólise acoplada a reforma catalítica, reação *Water-Gas Shift* (WGS), reforma a vapor de biogás (BSR) e reforma seca/oxidativa, separação PSA/membranas, limites estequiométricos atômicos ($\text{CH}_m\text{O}_n$ e $4,0\text{ mol H}_2/\text{mol CH}_4$), eficiência exergética e consumo estequiométrico/operacional de água (usando `vibe-math`, `sympy` e `cantera` quando aplicável).
4. **`cientista-territorial-caatinga`** (`.agents/roles/cientista-territorial-caatinga.md`):
   - Domínio: ecologia e produtividade sob Manejo Florestal Sustentável (PMFS) na Caatinga, sistemas agroflorestais (SAFs), séries pluviométricas e balanço hídrico INMET/WMO ($\ge 80\%$ completude), sensoriamento MapBiomas/alertas de desmatamento, demografia/vulnerabilidade Censo IBGE (IVS/IPSE) e análise de sensibilidade/otimização multiobjetivo (`pymoo`, `gis`, `ibge-br`, `agrobr`).

#### C. Ala de Engenharia, UI, Pesquisa Técnica, QA e Operação (Existentes em `.agents/roles/`)
- **`github-forum-research-scout`** *(atualizado para também registrar padrões de algoritmos numéricos, arquiteturas de simulação client/server, Web Workers, bibliotecas científicas Python/TS e visualização em `cerebro/03-Engenharia-Simulacao/` além de `.agents/REFERENCES.md`)*.
- **`fullstack-scientific-engineer`** *(consulta notas `3-Pronto-Para-PITS` antes de implementar evoluções em `src/lib/`, `src/pages/`, `scripts/` e `src/test/`)*.
- **`ui-ux-aesthetic-specialist`** *(projeta visualizações claras para curvas cinéticas, bandas de incerteza e mapas seguindo tokens Caatinga e WCAG 2.2 AA)*.
- **`qa-verification-guardian`** *(gate independente: audita código + testes + `python scripts/cerebro_sync.py --check`)*.
- **`prod-ops-security-steward`** *(integridade SHA-256 em `data/MANIFEST.json`, `scripts/verify_data.py` e segurança Vercel/proxy)*.

#### D. Novas Skills e Playbooks em `.agents/`
- **Novas Skills (`.agents/skills/`):**
  - `.agents/skills/pits-super-cerebro-obsidian/SKILL.md`: convenções do cofre `cerebro/`, esquemas obrigatórios de frontmatter YAML, regras de `[[wikilinks]]`, `.base` e `.canvas`, uso de `scripts/cerebro_sync.py` e protocolo do funil de 4 estágios.
  - `.agents/skills/pits-scientific-research-council/SKILL.md`: protocolo rigoroso de pesquisa bibliográfica (seminal + fronteira), extração de faixas (`minimo`, `tipico`, `maximo`), checagem dimensional/estequiométrica, triagem de aplicabilidade ao Semiárido e redação de propostas `EVO-XXX`.
- **Novos Playbooks (`.agents/prompts/`):**
  - `.agents/prompts/ciclo-aprendizado-super-cerebro.md`: roteiro completo de uma sessão autônoma ou guiada de estudo e evolução no cofre.
  - `.agents/prompts/curadoria-literatura-e-modelagem.md`: playbook de fichamento científico + validação matemática pelos cientistas de domínio.
  - `.agents/prompts/homologacao-proposta-para-codigo.md`: playbook de transição segura do estágio `3-Pronto-Para-PITS` no Obsidian para implementação pela Ala de Engenharia e validação pelo QA.

---

### 5.2. Arquitetura do Cofre Obsidian (`cerebro/`)

```text
cerebro/
├── .obsidian/
│   ├── app.json
│   ├── core-plugins.json
│   ├── graph.json
│   └── templates.json
├── 00-Painel-Central/
│   ├── 00-Home-Super-Cerebro.md
│   ├── Mapa-Cognitivo-PITS.canvas
│   ├── Base-Literatura.base
│   ├── Funil-Evolucao-PITS.base
│   └── Catalogo-Parametros.base
├── 01-Literatura/
│   └── LIT-<ANO>-<PrimeiroAutor>-<Slug>.md
├── 02-Dominios-Cientificos/
│   ├── Biogas-e-Biodigestao-Semiarido.md
│   ├── Hidrogenio-e-Termoquimica-Biomassa.md
│   ├── Manejo-Florestal-Caatinga-e-PMFS.md
│   ├── Climatologia-INMET-e-Geoespacial.md
│   └── Vulnerabilidade-Socioeconomica-e-IPSE.md
├── 03-Engenharia-Simulacao/
│   ├── Metodos-Numericos-e-Simulacao-Web-Python.md
│   └── Arquitetura-PITS-React-Vite-Guardrails.md
├── 04-Laboratorio-Evolucao/
│   └── EVO-<NNN>-<Slug>.md
├── 05-Memoria-da-Equipe/
│   ├── Inventario-Sincronizado-PITS.md
│   ├── Curriculo-Continuo-e-Lacunas.md
│   └── Diario-de-Aprendizado/
│       └── 2026-12-29-Ciclo-Inaugural.md
├── 06-Parametros-Candidatos/
│   └── PARAM-<Dominio>-<Slug>.md
└── 99-Templates/
    ├── Template-Artigo-Cientifico.md
    ├── Template-Proposta-Evolucao.md
    ├── Template-Parametro-Candidato.md
    └── Template-Licao-Aprendida.md
```

#### Esquemas Padronizados de Frontmatter YAML (Compatíveis com Obsidian Bases)

1. **Notas de Literatura (`01-Literatura/LIT-*.md`):**
   ```yaml
   ---
   title: "Título do Artigo"
   tipo_nota: literatura
   dominio: biogas | hidrogenio | caatinga_pmfs | clima_gis | socioeconomia_ipse | simulacao_engenharia
   perfil_impacto: seminal | fronteira
   autores: "Sobrenome et al."
   ano: 2024
   periodico: "Nome do Periódico"
   doi_url: "https://doi.org/..."
   tipo_estudo: EXPERIMENTAL | SIMULACAO | REVISAO
   escala: laboratorio | bancada | piloto | industrial | nacional
   aplicabilidade_semiarido: alta | media | contextual
   citacoes_aprox: 150
   data_leitura: 2026-12-29
   agente_responsavel: curador-literatura-cientifica
   tags:
     - literatura
     - dominio/biogas
   ---
   ```

2. **Propostas de Evolução da Plataforma (`04-Laboratorio-Evolucao/EVO-*.md`):**
   ```yaml
   ---
   title: "EVO-001: Título da Evolução"
   tipo_nota: evolucao
   id_evolucao: EVO-001
   dominio: biogas | hidrogenio | caatinga_pmfs | clima_gis | socioeconomia_ipse | simulacao_engenharia
   estagio: 1-Estudo | 2-Hipotese-Simulacao | 3-Pronto-Para-PITS | 4-Implementado
   prioridade: 1
   impacto_plataforma: alto | medio
   delta_ipse_zero: true
   respeita_guardrails: true
   arquivos_alvo:
     - "src/lib/calcBioenergia.ts"
   data_criacao: 2026-12-29
   agente_proponente: cientista-bioenergia-biogas
   tags:
     - evolucao
   ---
   ```
   *(Nota técnica para `.base`: em `Funil-Evolucao-PITS.base`, a view `kanban` agrupará por `note.estagio` com `groupOrder: ["1-Estudo", "2-Hipotese-Simulacao", "3-Pronto-Para-PITS", "4-Implementado"]`, permitindo arrastar cards diretamente no Obsidian Desktop ou atualizar o frontmatter via agentes).*

3. **Notas de Parâmetros Candidatos e Lacunas (`06-Parametros-Candidatos/PARAM-*.md`):**
   *(Escolha de engenharia após revisão de arquitetura: em vez de espelhar ~80 arquivos gerados automaticamente a partir de `data/literature/*.csv` — o que poluiria o Grafo do Obsidian —, a listagem completa dos parâmetros já em produção fica consolidada em `Inventario-Sincronizado-PITS.md`, enquanto `06-Parametros-Candidatos/` armazena notas atômicas para lacunas `SEM_FONTE` atuais e novos parâmetros cinéticos/termodinâmicos extraídos da literatura em maturação, indexados nativamente por `Catalogo-Parametros.base`.)*
   ```yaml
   ---
   title: "PARAM: Nome do Parâmetro"
   tipo_nota: parametro_candidato
   parametro_chave: "k_gompertz_codigestao_palma"
   dominio: biogas | hidrogenio | caatinga_pmfs | clima_gis | socioeconomia_ipse
   status_pits: LACUNA_SEM_FONTE | CANDIDATO_EM_ESTUDO | VALIDADO_PRONTO_CSV | HOMOLOGADO_EM_PRODUCAO
   minimo: 0.04
   tipico: 0.07
   maximo: 0.11
   unidade: "d^-1"
   condicoes: "Co-digestão mesofílica (30-35 °C) esterco + Opuntia ficus-indica"
   tipo_estudo: EXPERIMENTAL | SIMULACAO | REVISAO
   escala: laboratorio | bancada | piloto | industrial | nacional
   doi_url: "https://doi.org/..."
   nota_literatura: "[[LIT-2024-...]]"
   agente_responsavel: cientista-bioenergia-biogas
   tags:
     - parametro
   ---
   ```

4. **Notas de Domínio, Engenharia e Memória (`02-*`, `03-*`, `05-*`):**
   ```yaml
   ---
   title: "Título da Nota"
   tipo_nota: dominio | engenharia | memoria | painel
   dominio: ...
   ultima_atualizacao: 2026-12-29
   agente_responsavel: super-cerebro-orchestrator
   tags:
     - cerebro
   ---
   ```

---

### 5.3. Script de Sincronização e Auditoria (`scripts/cerebro_sync.py`)

Utilitário CLI em Python 3 puro (`argparse`, `json`, `csv`, `re`, `pathlib`, `hashlib`, `datetime`):

- **`python scripts/cerebro_sync.py --sync`**:
  - Lê `data/MANIFEST.json`, `data/literature/bioenergia_parametros.csv`, `data/literature/h2_parametros.csv` e `data/processed/municipios_processed.json`.
  - Gera/atualiza deterministicamente `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md` contendo: resumo das fontes oficiais e hashes SHA-256, tabela dos 10 municípios-piloto e cobertura de indicadores, contagem de parâmetros `CONFIRMADO` vs `SEM_FONTE` (destacando automaticamente parâmetros `SEM_FONTE` como alvos prioritários de pesquisa bibliográfica para a Ala Científica) e contagem atual de notas do cofre por pasta e estágio do funil.
- **`python scripts/cerebro_sync.py --check`**:
  - Verifica existência das pastas estruturais de `cerebro/`.
  - Valida que todas as notas `.md` (exceto `99-Templates/`) possuem bloco frontmatter YAML fechado (`--- ... ---`) com `title`, `tipo_nota` e `tags`.
  - Nas notas `tipo_nota: literatura`, exige `doi_url` iniciado por `https://`, `ano` inteiro válido, `tipo_estudo` em `{EXPERIMENTAL, SIMULACAO, REVISAO}` e `perfil_impacto` em `{seminal, fronteira}`.
  - Nas notas `tipo_nota: evolucao`, exige `estagio` válido nos 4 estágios do funil e `respeita_guardrails: true`.
  - Nas notas `tipo_nota: parametro_candidato`, exige `status_pits` válido; quando `status_pits != LACUNA_SEM_FONTE`, exige `doi_url` iniciado por `https://`, `unidade` preenchida e monotonicidade `minimo <= tipico <= maximo` sempre que os três valores numéricos estiverem presentes.
  - Resolve todos os `[[wikilinks]]` em `cerebro/` (ignorando blocos de código cercados e pasta `99-Templates/`), falhando se houver link para nota/arquivo inexistente no cofre.
  - Valida JSON e integridade referencial (`id` único, `fromNode`/`toNode` existentes) de todos os arquivos `.canvas`.
  - Valida estrutura básica dos arquivos `.base` (chaves `views:` presentes e ausência de tabulações YAML inválidas).
  - Varre `cerebro/` e `.agents/` contra os termos institucionais proibidos por `src/test/guardrailsInstitucional.test.ts`.
  - Retorna código `0` se aprovado e `1` com relatório detalhado linha a linha se houver qualquer inconsistência.

---

### 5.4. Ciclo Inaugural Real e Motor de Evolução Constante

1. **Ciclo Inaugural Real na Implantação:**
   - O cofre não será entregue vazio ou apenas com exemplos fictícios: durante a construção, o Conselho Científico executará uma **primeira rodada real de pesquisa bibliográfica** consultando bases acadêmicas reais (OpenAlex / PubMed / Europe PMC) para fichar pelo menos **8 artigos reais verificados** (combinando clássicos seminais de alta citação e artigos recentes de fronteira cobrindo: cinética e potencial de biogás/BMP/co-digestão com *Opuntia*, gaseificação/reforma de biogás para H₂, manejo florestal sustentável e biomassa da Caatinga, e modelagem/simulação multicritério socioenergética) e elaborar pelo menos **4 propostas estruturadas de evolução (`EVO-001` a `EVO-004`)** prontas para guiar os próximos ciclos de desenvolvimento da plataforma.
2. **Protocolo de Evolução Contínua em Sessão:**
   - `AGENTS.md` e `.agents/TEAM.md` passam a exigir: (a) leitura prévia das notas de domínio e propostas relevantes em `cerebro/` antes de iniciar modelagens ou features; (b) atualização de `cerebro/05-Memoria-da-Equipe/` e execução de `python scripts/cerebro_sync.py --sync` + `--check` ao concluir evoluções científicas/arquiteturais.
3. **Automação Agendada Recorrente (Background Learning):**
   - Configuração de uma automação agendada nativa (`pits-super-cerebro-aprendizado`, fuso `America/Fortaleza`, cadência padrão diária às `08:00` com `--reuse-conversation` ou nova conversa autocontida executando o playbook `.agents/prompts/ciclo-aprendizado-super-cerebro.md`).
   - Em conformidade estrita com as regras da plataforma Antigravity, a automação nasce **DISABLED** e será apresentada com seu `<automation-card>` para que o usuário revise permissões, rode teste se desejar e ative com um clique quando quiser.

---

## 6. O Que Fica a Critério do Implementador (Left to the Builder)

- Layout geométrico exato (`x`, `y`, `width`, `height`) e paleta de cores dos grupos/arestas em `cerebro/00-Painel-Central/Mapa-Cognitivo-PITS.canvas`, desde que passe na validação JSON Canvas 1.0.
- Escolha específica dos >= 8 artigos científicos reais do ciclo inaugural e detalhamento matemático das >= 4 propostas `EVO-001..004`, desde que 100% dos DOIs/metadados sejam verificados em APIs acadêmicas reais durante a execução (zero citações de memória) e cubram os quatro eixos científicos da PITS + engenharia de simulação.
- Adição de um teste automatizado leve em `src/test/guardrailsSuperCerebro.test.ts` (ou integração equivalente) para garantir no `npm test` que `cerebro/` e `.agents/` mantenham integridade referencial e conformidade com os guardrails institucionais da PITS.
