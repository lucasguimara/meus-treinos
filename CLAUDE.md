# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sobre quem usa e o produto

- Quem mantém o projeto é PM, não dev, e quer aprender com o processo. Explique termos técnicos quando usá-los, de forma curta, e diga o que está fazendo e por quê.
- O app é a ficha de treino pessoal, usada no celular (iPhone, instalado na Tela de Início) durante o treino na academia. Priorize leitura rápida, alvos de toque grandes e funcionamento offline.
- Ele deve continuar sendo um **site estático, sem servidor**, publicado pelo GitHub Pages. O histórico de cargas vai para o Google Sheets via Apps Script (fatia 4 do PRD), não para um backend próprio.
- O escopo e as fatias de entrega estão em [docs/PRD.md](docs/PRD.md). Trabalhe uma fatia por vez e confira o critério "Pronto quando" de cada uma.

## O que é

Ficha de treino de academia (treinos A–D) em uma única página: `index.html`, com HTML, CSS e JavaScript juntos e sem dependências além das fontes do Google Fonts (Barlow e Barlow Condensed). Não tem build, testes, lint nem `package.json`. Para ver o app, abra o `index.html` no navegador. A publicação planejada é pelo GitHub Pages, a partir da branch `main`.

Nasceu como um artefato do claude.ai e foi trazido para cá sem mudanças no primeiro commit.

## Arquitetura do `index.html`

- **Dados dos treinos**: o objeto `T` no `<script>`. Cada chave (`a`–`d`) tem `t` (título) e `x` (lista de exercícios). Cada exercício é um array posicional: `[seção, nome, séries, reps, descanso, equipamento, segundosDeIsometria?]`. A seção é uma das constantes `P`/`M`/`C` (Preparação, Principal, Condicionamento); só os da seção Principal são numerados. O 7º campo, opcional, cria o botão "Cronometrar N s" (usado na prancha). Mudar a ficha = editar esse objeto.
- **Renderização**: `render(k)` monta os cartões por string de HTML e substitui `#body` inteiro; `progress()` atualiza o contador e a barra. Os cliques são tratados por delegação em `#tabs` e `#body`.
- **Estado (localStorage)**: `treino-feito-<k>` guarda `{d: dataISO, i: [índices feitos]}`. As marcações valem só para o dia atual (comparação com `today`) e somem sozinhas no dia seguinte. `treino-ultimo` lembra a última aba aberta. Todo acesso passa pelo wrapper `store`, com try/catch.
- **Navegação**: a aba atual fica na URL como `#treino-a`…`#treino-d` (`fromHash` e o listener de `hashchange`).
- **Cronômetro de descanso**: a barra fixa no rodapé conta pelo relógio (`tEnd - Date.now()`), não por número de ticks, para continuar certo quando a tela apaga. O padrão é 45 s. Toca um bipe curto por segundo nos últimos 5 s e um sinal final mais agudo e longo ao zerar (Web Audio, com o `AudioContext` criado no clique por causa das regras de autoplay). Não vibra, por decisão do PRD. A regra CSS `[hidden]{display:none!important}` existe porque `.btn` define `display` e, sem ela, o atributo `hidden` (usado no botão Parar) não esconderia nada.
- **Registro de cargas**: ainda não existe no app. O link para a planilha antiga foi removido; o registro chega nas fatias 3–5 do PRD.
- **PWA**: `manifest.json` (nome, ícones, tela cheia) + as meta tags da Apple no `<head>` + `sw.js` (service worker). O `sw.js` guarda uma cópia dos arquivos em `ARQUIVOS` para uso offline; a página em si vem da rede primeiro (com limite de 3 s) e cai na cópia sem sinal. **Ao mudar qualquer arquivo listado em `ARQUIVOS` ou adicionar um arquivo novo, aumente `VERSAO` no `sw.js`**, senão os aparelhos podem ficar com a cópia antiga. Use caminhos relativos (`./`), porque no GitHub Pages o app fica em `/meus-treinos/`, não na raiz.
- **Testar localmente**: `powershell -ExecutionPolicy Bypass -File tools\serve.ps1` serve o app em http://localhost:8080/. O service worker não roda abrindo o arquivo direto do disco, e o navegador interno do Claude desktop também não registra service workers; o teste offline real é no iPhone.
- **Visual**: as cores são variáveis CSS em `:root` com `light-dark()` (tema claro/escuro automático). A cor de destaque é `--acc` (vermelho). O comentário no topo do `<style>` descreve a intenção visual (uso na academia, leitura rápida, alvos de toque grandes).
