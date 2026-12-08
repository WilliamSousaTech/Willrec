> 🇺🇸 English version: [README.md](../README.md)

# Will Rec 🎬 — Site Mobile de Orçamento Inteligente

> Landing page mobile-first para videomaker freelancer, com quiz de orçamento
> calculado pelas regras reais de precificação do negócio; a IA (Gemini) só
> escreve o resumo em texto.

![Deploy](https://img.shields.io/badge/deploy-Vercel-black?logo=vercel)
![IA](https://img.shields.io/badge/IA-Gemini-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Sobre o projeto

Site institucional + portfólio para **Will Rec (William Sousa)**, com uma seção
central de **Orçamento Inteligente**: o visitante responde 5-7 perguntas
objetivas sobre o job (perfil, tipo de evento, duração, local, prazo,
entregável) e a IA devolve uma **faixa de preço** calculada com base nas regras
reais de custo e piso de mercado do negócio — sempre terminando num botão de
WhatsApp com a mensagem já pronta pra fechar o lead.

Segue a mesma arquitetura do projeto [VELOX Seminovos](https://github.com/WilliamSousaTech/Velox):
frontend em HTML/CSS/JS puro e IA via Vercel Serverless Functions. O preço sai
sempre das regras; se o Gemini falhar, o resumo padrão é usado.

---

## 🧠 Como o orçamento funciona (v16)

```
Navegador (script.js)  ──►  js/pricing.js   preço e textos por REGRA: instantâneo, igual em qualquer aparelho
        │
        └─ em paralelo ──►  api/quote.js    Gemini só reescreve o RESUMO (timeout 4 s).
                                            Se falhar, demorar ou citar outro valor em R$, o resumo padrão fica.
```

- **O preço nunca vem da IA.** Fica em `js/pricing.js`, o mesmo arquivo no navegador e no servidor.
- **Comercial/Empresa e Político/Institucional** não têm preço no site: o quiz pergunta o perfil e o nome e leva para o WhatsApp.
  (Freelancer com parceria recorrente também é "sob consulta".)
- **Casamento e aniversário com cobertura completa** (Reels + Stories em tempo real, ou pacote completo) em **dia inteiro**:
  faixa a partir de **R$500**. Só um vídeo (bruto ou Reels editados) segue a tabela normal por horas (a partir de ~R$150–200).
- O servidor só aceita respostas que existam nas opções do quiz (nada de texto livre indo para a IA).

## 📁 Estrutura do projeto

```
willrec/
├── index.html, 404.html   ← páginas (HTML semântico + SEO)
├── styles.css             ← design system (claro/escuro, mobile-first)
├── script.js              ← quiz de orçamento, WhatsApp, lead
├── js/                    ← módulos: pricing.js (preço), feed, lightbox, parallax, tema…
├── api/quote.js           ← função serverless: resumo com Gemini (o preço vem de js/pricing.js)
├── admin/                 ← painel privado (agenda, pedidos, dinheiro do mês)
├── data/videos.json       ← portfólio (ordem do site)
├── media/, images/        ← vídeos e fotos otimizados
├── tests/                 ← testes (node --test)
├── tools/                 ← otimizar vídeos (ffmpeg) e revisão automática do site
└── docs/                  ← painel, checklist de QA, notas do redesign
```

## 🎨 Redesign da Home

A Home recebeu uma direção visual inspirada na referência fornecida, com linguagem
premium/cinematográfica, foco em tipografia, composição e hierarquia.

### Visual (v20)

Site claro, com cara de perfil do Instagram: abertura com **uma foto só** (`images/hero/camarim-*.webp` +
recorte `camarim-cut-*.webp`, que deixa o WILLREC atrás do Will) que aproxima e desce ao rolar; depois, o perfil
(foto com anel, números, bio, destaques por categoria e abas Reels/Grade). Fotos reais ampliadas 2x e em tamanhos
responsivos (1200/1800/2400). Foto do perfil: `images/site/avatar.webp`.

**Abertura em 2 passos (v24):** a foto fica presa na tela enquanto a pessoa rola (`position: sticky`).
Passo 1: WILLREC grande + "Visão · Ritmo · Histórias". Na primeira rolada (passo 2), o WILLREC grande diminui e some,
e entram o nome menor, "Histórias reais. Imagem que permanece.", o texto e os botões. O `js/parallax.js` só mede a
rolagem e escreve variáveis CSS (0 → 1); os tempos de cada parte ficam na lista `TRACKS` do mesmo arquivo, e quanto a
página rola com a foto presa fica em `--pin` no `styles.css`. Com "reduzir movimento" (ou celular deitado) a abertura
não prende a rolagem e já mostra o passo 2.
No Safari 26+ e no Chrome, a animação é feita pelo próprio CSS (`animation-timeline: scroll()`, seção 5b do
`styles.css`), presa à rolagem quadro a quadro — sem atraso. Os trechos de `animation-range` são os mesmos da lista
`TRACKS`.

**Navegação interna (v25):** `js/nav.js` cuida dos links `#secao` (menu de baixo, logo, botões): rola até a seção,
para logo abaixo da barra e não enche o histórico. Não use `scroll-snap` na página: no iPhone ele fazia o menu
voltar para o início.

**Revisão antes de publicar:** siga o `docs/QA_CHECKLIST.md` e rode `python3 tools/qa/revisar-site.py` (clica em todos
os botões e links; com uma URL no fim, testa o site no ar).

**Tema claro/escuro:** botão sol/lua na barra (js/theme.js). O padrão é o claro; a escolha de cada visitante fica
salva no aparelho. As cores dos dois temas ficam no começo do `styles.css` (`:root` e `:root[data-theme="dark"]`).

---

## 🚀 Deploy no Vercel

### 1. Rode os testes

```bash
npm test          # tabela de preços e função de orçamento
npm run check     # sintaxe de todos os arquivos JS
```

### 2. Importe no Vercel

Acesse [vercel.com/new](https://vercel.com/new), conecte o repositório e
clique em **Deploy**. Não precisa configurar build command nem output
directory — é um projeto estático + funções serverless, a Vercel detecta
sozinha.

### 3. Configure as variáveis de ambiente

No painel do Vercel → **Settings → Environment Variables**, adicione:

| Variável | Onde conseguir | Obrigatória? |
|---|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) — grátis | Sim (motor principal) |
| `GEMINI_MODEL` | opcional — troque o modelo se o padrão (`gemini-2.0-flash`) for aposentado | Não |

> Sem a chave, o site continua funcionando igual: o preço e o resumo padrão vêm de `js/pricing.js`.

Depois de salvar, vá em **Deployments → Redeploy**.

### 4. Edite os dados do negócio antes de publicar

Abra `script.js` e troque no topo do arquivo:

```js
const CONFIG = {
    WHATSAPP_NUMBER: '5586900000000', // ⚠️ seu número real, só dígitos, com 55 + DDD
    DRIVE_LINK: 'https://drive.google.com/...', // ⚠️ link real da pasta de portfólio
    ...
};
```

E em `index.html`, troque `@willrec_oficial` pelo seu Instagram se for
diferente.

### 5. (Opcional) Configure o Firebase pra salvar os leads numa lista

O WhatsApp já garante que você recebe o pedido — o Firebase é só um "banco de
leads" extra, pra você ver tudo numa lista sem depender do WhatsApp.

1. Crie um projeto em [console.firebase.google.com](https://console.firebase.google.com)
2. Ative o **Firestore Database** (modo produção)
3. Em Configurações do projeto → Seus apps → Web, copie as chaves para
   `firebase-config.js`
4. Cole o conteúdo de `firestore.rules` em Firestore Database → Regras
5. Os leads aparecerão na coleção `leads` conforme forem enviados

Se pular esse passo, tudo bem — o site funciona 100% normal sem Firebase.

---

## 🛠️ Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES Modules, sem framework)
- **Backend:** Vercel Serverless Functions (Node.js)
- **Preço:** regras determinísticas em `js/pricing.js` (sempre responde, igual no navegador e no servidor)
- **IA:** Google Gemini (`GEMINI_MODEL`, padrão `gemini-2.0-flash`), só para o texto do resumo
- **Leads:** Firestore (opcional) + WhatsApp (sempre ativo)
- **Deploy:** Vercel

---

## 💰 Editando a precificação

Tudo em **um** lugar: o bloco `PRECOS` de `js/pricing.js` (tabelas por duração, transporte, urgência, entregável,
taxa de equipamento, piso e a regra de "evento grande" de R$500). Não existe mais cópia da tabela em outros arquivos.

- `equipamentoAlugado: true` soma 10–20% sobre o subtotal. Se o equipamento já é seu, troque para `false`.
- `eventoGrande.horas` define em quais durações o piso de R$500 vale (hoje: só "Dia inteiro").
- `PERFIS_SOB_CONSULTA` lista quem não tem preço no site.

## 🎬 Portfólio (`data/videos.json`)

O feed de Reels, a aba Grade, os destaques (círculos por categoria) e os links do Drive saem de `data/videos.json`.
**A ordem do arquivo é a ordem do site: os melhores vídeos primeiro.** Os `feedMax` primeiros com `destaque: true`
formam o feed; todos aparecem na Grade; cada destaque usa como capa o primeiro vídeo da categoria.

- `hd: true` → existe `media/reel/SLUG-hd.mp4` (vídeo completo 1080p com som): toca no feed e no tela cheia.
- `preview: true` → versão antiga e mais leve (`SLUG-preview.mp4`), usada quando não há HD.
- `clip: true` → clipe curto sem som (`SLUG-card.mp4`), último recurso.
- `poster: true` → capas `SLUG.webp` (grande) e `SLUG-sm.webp` (grade e destaques).
- `yt` (ID do YouTube não listado) faz o tela cheia tocar pelo YouTube; `drive` mostra o botão Drive no vídeo.

Gerar os arquivos a partir dos ORIGINAIS: `bash tools/otimizar-videos.sh PASTA_DOS_ORIGINAIS` (precisa do ffmpeg).
Quanto melhor o original (exportado em 1080p ou 4K, sem passar pelo WhatsApp), melhor fica no site.

## 🗓️ Painel privado (`/admin`)

Agenda de trabalhos, pedidos do orçamento, dinheiro do mês e lembretes. Configuração passo a passo em **docs/LEIA-ME_PAINEL.md**.

## 🔒 Segurança

- API Keys armazenadas exclusivamente em variáveis de ambiente Vercel
- Rate limiting por IP nas funções serverless (20 req/min · janela de 60s)
- Timeout de 4s com `AbortController` na chamada de IA; a IA não pode citar outro valor em reais
- Regras do Firestore permitem só **criar** leads pelo site — leitura e
  edição são bloqueadas publicamente

---

## 📝 Antes de publicar, não esqueça de

- [ ] Trocar `WHATSAPP_NUMBER` em `script.js`
- [ ] Trocar `DRIVE_LINK` em `script.js` pelo link real do portfólio
- [ ] Substituir os depoimentos de exemplo em `index.html` (seção
      `#depoimentos`) por avaliações reais de clientes
- [ ] Configurar `GEMINI_API_KEY` na Vercel (opcional: sem ela o resumo padrão é usado)
- [ ] Configurar o painel `/admin` (docs/LEIA-ME_PAINEL.md) e preencher os links do Drive/YouTube em `data/videos.json`
- [ ] (Opcional) Configurar Firebase em `firebase-config.js`

---

## 👤 Autor

**William Sousa (Will Rec)** — Videomaker Mobile · Teresina-PI

---

## 📄 Licença

Código: MIT © 2026 William Sousa. Fotos, vídeos e a marca Will Rec: todos os direitos reservados.



## ♻️ Cache (ao trocar arquivos com o MESMO nome)

O `vercel.json` guarda imagens/vídeos por 7 dias e CSS/JS por 1 hora no navegador. Se você substituir um arquivo
mantendo o nome (ex.: `images/site/avatar.webp`, `styles.css`), aumente o número `?v=` onde ele é citado
(`index.html` e, para módulos, `js/main.js`). Capas e vídeos de `media/reel/`: aumente `mediaVersion` no `data/videos.json`.
Arquivos com nome novo não precisam disso.
