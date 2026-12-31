# Lóregon 2027

PWA mobile-first, sem build: HTML, CSS e módulos JavaScript. Os dados ficam no aparelho (IndexedDB), com backup em JSON.

## Arquitetura
| Pasta | O que tem |
|---|---|
| `js/store.js` | dados, perfil e backup |
| `js/loregon.js` | Lóregon: os desenhos originais animados em canvas |
| `js/rig.js` | criador de avatar (SVG) |
| `js/screens/` | abas: Home, Espiritualidade, Oráculos, Relações, Bem-Estar, Vestibular, e suas telas |
| `js/data/` | numerologia, tarô (78), cigano (36), hábitos |
| `api/analisar-erro.js` | única função serverless |
| `sw.js`, `manifest.webmanifest` | instalação e uso offline |

**Orçamento na Vercel:** 1 função de 12. Todo o resto é estático.

**Por que sem React/Supabase:** não há login nem sincronização, então não há o que um banco resolva hoje. Se precisar sincronizar entre aparelhos, o ponto de troca é `js/store.js`.

## Etapas
1. Feito: base, navegação, mascote, avatar, PWA.
2. Feito: as seis abas.
3. Falta: publicar, testar no celular real (microfone, instalação, sons) e configurar a IA.
4. Ideias: notificações, sincronização entre aparelhos, obras obrigatórias com plano de leitura.

## Publicar na Vercel
1. vercel.com → **Add New → Project** → importar o repositório `planner`.
2. Framework: **Other**. Sem comando de build. **Deploy**.
3. No celular, abrir o endereço e usar "Adicionar à tela inicial".

### Análise de erros com IA (opcional)
Em **Settings → Environment Variables** criar:
- `GEMINI_API_KEY`: chave do Google AI Studio
- `APP_TOKEN`: uma senha longa inventada por você (sem ela a função fica desligada)
- `GEMINI_MODEL` (opcional; padrão `gemini-flash-latest`)

Publicar de novo e digitar a mesma senha no app, em **Perfil e ajustes**. A foto enviada vai para o Google para ser analisada.

## Rodar no computador
`python3 -m http.server` e abrir `http://localhost:8000` (a função de IA só roda na Vercel ou com `vercel dev`).

Ao publicar mudanças, aumentar a versão `V` em `sw.js`.

## Avisos
- A data da 1ª fase (07/11/2027) é estimada; conferir no edital.
- Numerologia e tarô são leituras simbólicas; a numeração segue Marselha (8 Justiça, 11 Força).
