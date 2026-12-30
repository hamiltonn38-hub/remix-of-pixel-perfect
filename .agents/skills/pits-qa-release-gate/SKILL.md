---
name: pits-qa-release-gate
description: Defines the independent adversarial QA, regression checking, scientific guardrail verification, and release gate workflow for PITS. Use when auditing PRs, verifying code/UI/data edits before release, or running final pass/fail validation checks.
---

# PITS QA & Release Gate Skill

Habilidade do guardião independente (`qa-verification-guardian`) para executar revisão adversarial e validação objetiva antes de qualquer liberação da **Plataforma de Inteligência Territorial Socioenergética (PITS)**.

## 1. Princípio Central (Separação Escritor / Revisor)

- Nunca confie apenas em resumos do autor da mudança ("never grade your own homework", conforme `.agents/REFERENCES.md`).
- Toda entrega que altere `src/`, `server/`, `api/`, `scripts/`, `data/`, `docs/` ou `.agents/` exige reexecução recente dos comandos de verificação **após** a última edição.

## 2. Sequência Obrigatória do Gate Automatizado

Execute os comandos abaixo na raiz do repositório (usando `npm.cmd` / `npx.cmd` no Windows PowerShell caso `.ps1` esteja bloqueado):

1. `npm test` — confirma execução completa da suíte Vitest (`src/test/*.test.*`), incluindo `guardrailsBioenergia.test.ts`, `guardrailsH2.test.ts`, `guardrailsInstitucional.test.ts` e `uiIntegration.test.tsx`.
2. `npx tsc --noEmit` — exige `0` erros estritos de TypeScript.
3. `npm run lint` — exige `0` erros ESLint e nenhum aviso novo além dos 9 preexistentes de `react-refresh/only-export-components`.
4. `npm run build` — valida bundle Vite de produção (`dist/`) e geração do manifesto PWA.
5. `python scripts/verify_data.py` *(quando houver alteração em `scripts/`, `data/` ou conectores)* — valida cruzamento com APIs oficiais e hashes SHA-256 em `data/MANIFEST.json`.

## 3. Auditoria Adversarial de Borda e Conteúdo

Além da saída verde dos comandos, inspecione o diff buscando ativamente:

- **Fuga de guardrails científicos:** substituição de `null` por `0`, omissão de `"Dados indisponíveis"`, alterações em IPSE/IVS/PEL pelo módulo H2 ($\Delta\text{IPSE}$ deve ser `0`), ou mistura de `IB`/`IIE`/`IGL` no IPSE central.
- **Vazamento institucional ou de segredos:** ocorrência de identificadores/códigos institucionais bloqueados por `src/test/guardrailsInstitucional.test.ts`, variáveis `VITE_MAPBIOMAS_*` ou credenciais em claro.
- **Higiene documental e referencial:** ausência de marcadores de pendência em aberto e existência real em disco de todo caminho de arquivo e script `npm run` citados em documentação ou `.agents/`.
- **Regressão visual ou de acessibilidade:** contraste insuficiente no claro/escuro, overflow em `375px`, tooltips ilegíveis ou perda de dados na exportação (`src/lib/generatePDF.ts`, `src/lib/exportBioenergia.ts`).

## 4. Critério de Veredito

- **APROVADO:** Todos os comandos aplicáveis executaram após a última edição com código de saída `0` e zero achados bloqueantes na inspeção adversarial.
- **REPROVADO:** Qualquer comando falhou, apresentou regressão, não foi reexecutado após edição ou revelou violação de guardrail/borda. Liste exatamente o comando, a evidência e o papel responsável pela correção.
