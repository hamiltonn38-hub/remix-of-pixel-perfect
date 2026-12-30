---
name: pits-ops-security-data-steward
description: Governs production operations, MapBiomas proxy health, Vercel security headers, secret hygiene, Supabase env checks, and SHA-256 data provenance auditing in PITS. Use when auditing deployment config, proxy/API failures, credentials safety, or data freshness.
---

# PITS Production Operations, Security & Data Stewardship Skill

Habilidade operacional para manter segurança, observabilidade e integridade de dados em produção na **Plataforma de Inteligência Territorial Socioenergética (PITS)**.

## 1. Postura de Segurança e Segredos

1. **Fronteira Estrita Cliente vs Servidor:**
   - Confira `.env.example`: `MAPBIOMAS_EMAIL` e `MAPBIOMAS_PASSWORD` pertencem exclusivamente ao ambiente do servidor (`server/proxy.mjs` e `api/proxy/mapbiomas/query.ts`).
   - Garanta que `VITE_MAPBIOMAS_*` nunca apareça em `src/`, arquivos `.env*` ou no bundle gerado em `dist/` após `npm run build`.
   - Valide que `src/lib/supabase.ts` utiliza somente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (chave pública anônima, nunca `service_role`).
2. **Proxy e Cabeçalhos Vercel (`vercel.json`, `server/proxy.mjs`, `api/proxy/mapbiomas/query.ts`):**
   - Verifique presença dos cabeçalhos de segurança em `vercel.json`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `X-DNS-Prefetch-Control`.
   - Confirme que CORS rejeita requisições sem origem permitida (`ALLOWED_ORIGINS` -> `403`) e aplica rate limiting de 30 req/min por IP (`429`).
   - Nunca registre tokens JWT, senhas ou emails sensíveis em logs de erro ou relatórios.

## 2. Observabilidade de Conectores e Degradação Segura

- **Proxy local (`server/proxy.mjs`):** Verifique disponibilidade via `GET /api/proxy/health` na porta `PROXY_PORT` (padrão `3001`), confirmando `status: "ok"` e `hasCredentials: true` em ambiente configurado.
- **APIs externas (IBGE SIDRA, INMET, MapBiomas Alerta, GBIF):** Diante de indisponibilidade, timeout ou HTTP `>= 400`, confirme que a interface degrada de forma transparente exibindo `"Dados indisponíveis"` sem mascarar falhas como `0`.
- **Service Worker / PWA (`vite.config.ts`):** Verifique políticas `CacheFirst` (IBGE, 30 dias) e `NetworkFirst` (INMET e `/api/proxy/mapbiomas`, 1 dia) para evitar dados obsoletos silenciosos em falhas prolongadas.

## 3. Auditoria de Proveniência e Frescor de Dados

1. Execute `python scripts/verify_data.py` para:
   - Comparar indicadores vivos de IBGE SIDRA (Tabelas `4714`, `289`, `6881`), INMET (`N208`), GBIF e MapBiomas Alerta v2 contra `data/processed/municipios_processed.json`.
   - Validar hashes SHA-256 dos arquivos brutos em `data/raw/` contra `data/MANIFEST.json`.
   - Atualizar e inspecionar `docs/VERIFICACAO.md` verificando se há algum `MISMATCH` ou `DIVERGENTE`.
2. Caso uma fonte oficial permaneça indisponível após 2 rotas distintas de coleta, registre o procedimento manual exato em `docs/PENDENCIAS_MANUAIS.md` seguindo `docs/REGRAS.md` (Regra 3).
