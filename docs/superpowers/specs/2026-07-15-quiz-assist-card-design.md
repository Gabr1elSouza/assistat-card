# Quiz Totem — Missão Imprevisto Zero (Abreu + Assist Card)

**Data:** 2026-07-15
**Evento:** Arena Abreu — ativação Assist Card
**Formato:** Quiz interativo em totem touch, tela vertical (1080×1920)

## Objetivo

Substituir o quiz-roleta do evento anterior (Boehringer) por um quiz sequencial de 5 perguntas
sobre os seguros de viagem internacionais Assist Card. Ao final, o participante escaneia um QR
code que leva à página da Assist Card no site da Abreu e retira um brinde na festa.

## Identidade visual

Não existe identidade própria do evento. Protagonismo das cores das duas marcas:

- **Azul Abreu** — extrair o tom exato de `public/assist-card/logos/abreu-oficial.jpg`
- **Vermelho Assist Card** — extrair de `public/assist-card/logos/logo-ac-vermelha.png`
- Fundo: fotos de destinos de viagem com overlay azul-escuro para legibilidade
- Logos brancas (Abreu + Assist Card) lado a lado no topo de todas as telas

## Fluxo

```
home (atração) → pergunta 1 → … → pergunta 5 → resultado final → home
```

### 1. Tela inicial (atração)

- Slideshow de fundo com as fotos de `public/assist-card/*.jpg` (fade suave, ~6s por foto)
  e overlay azul-escuro.
- Logos Abreu branca + Assist Card branca no topo.
- Título: **MISSÃO IMPREVISTO ZERO**
- Subtítulo: "Quando o inesperado acontece, a Assist Card resolve"
- Linha de apoio: "Vamos testar seus conhecimentos sobre os SEGUROS DE VIAGEM INTERNACIONAIS ASSIST CARD"
- Botão grande pulsante **COMEÇAR** em vermelho Assist Card.

### 2. Telas de pergunta (1 a 5)

- Indicador de progresso no topo: 5 bolinhas (respondida = preenchida).
- Card branco com o enunciado e 3 botões de resposta grandes (touch-friendly).
- Fundo: uma foto de destino diferente por pergunta, mesmo overlay.
- **Feedback imediato ao tocar:**
  - Acertou → botão fica verde, som curto de acerto (WebAudio), mini-confete.
  - Errou → botão fica vermelho com animação "shake", som de erro (WebAudio),
    e a opção correta acende em verde.
  - Após ~2,5s avança automaticamente para a próxima pergunta.
- Sem música de fundo. Sons de acerto/erro gerados via WebAudio API (sem arquivos).

### 3. Tela de resultado

- **5/5 acertos:** "PARABÉNS! Você sabe lidar com imprevistos e seus clientes estão
  protegidos com Assist Card. Escaneie o QR code e retire um brinde na festa."
  + chuva de confete (canvas-confetti).
- **Qualquer erro:** "VOCÊ ESTÁ NO CAMINHO! Escaneie o QR code, conheça melhor os
  benefícios da ASSIST CARD e retire um brinde na festa."
- Placar: "Você acertou X de 5".
- QR code fornecido pelo cliente (`public/assist-card/qr-code.png`) em card branco, bem grande.
  Destino: https://www.abreutur.com.br/artigos/assist-card
- Botão "JOGAR NOVAMENTE" → volta à home.
- **Auto-reset:** volta à home após 60s sem interação na tela final.

## Comportamento de totem

- Auto-reset também no meio do quiz: 90s sem interação em qualquer pergunta → volta à home.
- Sem scroll; tudo cabe na tela vertical.
- Seleção de texto desabilitada (`user-select: none`).
- Textos e alvos de toque grandes.

## Perguntas (dados exatos do briefing — aguardando validação final com o fornecedor)

1. **Como contratar a cláusula de cancelamento "Any reason" em seguros internacionais?**
   - Contratando no seguro internacional em até 1 semana após a venda do pacote.
   - ✔ Contratando e pagando o seguro internacional junto com o pacote.
   - Contratando o seguro internacional a qualquer momento após a venda do pacote.
2. **Quais dos planos abaixo dão acesso à SALAs VIP?**
   - Planos Internacionais com coberturas de até USD 150K
   - ✔ Planos Internacionais com coberturas de USD 250K e 1MM
   - Plano Internacional com cobertura de USD 500K
3. **O que consigo resolver no APP da Assist Card?**
   - Acionar atendimento médico ou solicitar a visita de um médico ao seu hotel
   - Solicitar reembolsos
   - ✔ Todas as acima
4. **O que a telemedicina Assist Card oferece?**
   - Atendimento em Português
   - Atendimento 24h, 7 dias por semana
   - ✔ Todas as acima
5. **Qual faixa etária não é coberta pelos planos Assist Card?**
   - Crianças e recém-nascidos
   - Adultos até 85 anos
   - ✔ Idosos com mais de 100 anos

A ordem das opções na tela segue o briefing (posição da correta varia por pergunta, como acima).

## Arquitetura

- `app/questions.ts` — dados das perguntas: `{ text, options: string[], correctIndex }`.
- `app/page.tsx` — reescrito por completo: client component com estágios
  `home | question | result` (índice da pergunta atual + array de acertos em estado).
- `app/layout.tsx` / `app/globals.css` — metadata e ajustes de totem (user-select, overflow).
- Stack existente mantida: Next.js 16, Tailwind CSS 4, framer-motion (transições),
  canvas-confetti (confete). Nenhuma dependência nova.
- Assets antigos do evento Boehringer (`public/assets`, `public/songs`) deixam de ser
  referenciados; remoção dos arquivos fica a critério do usuário antes do push.

## Fora de escopo

- Coleta de dados do participante (nome, e-mail).
- Ranking / placar entre participantes.
- Integração com backend — o quiz é 100% client-side.
- Controle de brinde (feito manualmente na festa via QR).

## Critérios de sucesso

- `npm run build` sem erros.
- Fluxo completo funciona por toque, sem teclado/mouse.
- Textos das mensagens finais idênticos ao briefing.
- Layout sem scroll e legível em 1080×1920.
- Totem se recupera sozinho (auto-reset) se abandonado no meio.
