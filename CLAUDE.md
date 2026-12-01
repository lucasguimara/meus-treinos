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

- **Dados dos treinos**: o objeto `T` no `<script>`. Cada chave (`a`–`d`) tem `t` (título) e `x` (lista de exercícios). Cada exercício é um array posicional: `[seção, nome, séries, reps, descanso, equipamento, código?, segundosDeIsometria?]`. A seção é uma das constantes `P`/`M`/`C` (Preparação, Principal, Condicionamento); só os da seção Principal são numerados. O `código` (ex.: `a-pulley-frente`) existe só nos exercícios principais: ele cria o campo de carga e identifica o exercício no histórico. **Ao renomear um exercício, mantenha o código**; exercício novo ganha código novo. O 8º campo, opcional, cria o botão "Cronometrar N s" (usado na prancha). Mudar a ficha = editar esse objeto.
- **Renderização**: `render(k)` monta os cartões por string de HTML e substitui `#body` inteiro; `chrome()` atualiza o que fica em volta (progresso, bolinha na aba do treino em andamento, aviso, botões Finalizar/Descartar, contagem de pendentes). Os eventos são tratados por delegação em `#tabs`, `#body` e `#foot`. As perguntas usam o `<dialog id="dlg">` via `ask()`, que devolve uma Promise com o botão escolhido.
- **Estado (localStorage)**: `treino-atual` é o único treino em andamento: `{k: variação, d: data do primeiro toque, feito: [índices], cargas: {código: "12,5"}}`. É salvo a cada toque e a cada dígito, e só some com Finalizar ou Descartar (que pede confirmação). Mexer numa aba que não é a do treino aberto pergunta antes (`liberar()`). Ao abrir o app ou voltar a ele, se `d` não for hoje, `checaDia()` obriga a finalizar ou descartar. `treino-pendentes` é a fila de treinos finalizados `{d, k, linhas: [{cod, ex, kg}]}` à espera de envio para a planilha; só entram exercícios com carga, e um treino sem nenhuma carga não entra na fila. `treino-ultimo` lembra a última aba aberta. As chaves antigas `treino-feito-<k>` são apagadas ao abrir. Todo acesso passa pelo wrapper `store`, com try/catch.
- **Navegação**: a aba atual fica na URL como `#treino-a`…`#treino-d` (`fromHash` e o listener de `hashchange`).
- **Cronômetro de descanso**: a barra fixa no rodapé conta pelo relógio (`tEnd - Date.now()`), não por número de ticks, para continuar certo quando a tela apaga. O padrão é 45 s. Toca um bipe curto por segundo nos últimos 5 s e um sinal final mais agudo e longo ao zerar (Web Audio, com o `AudioContext` criado no clique por causa das regras de autoplay). Não vibra, por decisão do PRD. A regra CSS `[hidden]{display:none!important}` existe porque `.btn` define `display` e, sem ela, o atributo `hidden` (usado no botão Parar) não esconderia nada.
- **Registro de cargas**: o campo aceita só dígitos e um separador (vírgula ou ponto, até 2 casas) e abre o teclado decimal (`inputmode="decimal"`). Por enquanto, Finalizar só põe o treino em `treino-pendentes`: o envio ao Google Sheets é a fatia 4 e o preenchimento com a última carga é a fatia 5.
- **PWA**: `manifest.json` (nome, ícones, tela cheia) + as meta tags da Apple no `<head>` + `sw.js` (service worker). O `sw.js` guarda uma cópia dos arquivos em `ARQUIVOS` para uso offline; a página em si vem da rede primeiro (com limite de 3 s) e cai na cópia sem sinal. **Ao mudar qualquer arquivo listado em `ARQUIVOS` ou adicionar um arquivo novo, aumente `VERSAO` no `sw.js`**, senão os aparelhos podem ficar com a cópia antiga. Use caminhos relativos (`./`), porque no GitHub Pages o app fica em `/meus-treinos/`, não na raiz.
- **Testar localmente**: `powershell -ExecutionPolicy Bypass -File tools\serve.ps1` serve o app em http://localhost:8080/. O service worker não roda abrindo o arquivo direto do disco, e o navegador interno do Claude desktop também não registra service workers; o teste offline real é no iPhone.
- **Visual**: as cores são variáveis CSS em `:root` com `light-dark()` (tema claro/escuro automático). A cor de destaque é `--acc` (vermelho). O comentário no topo do `<style>` descreve a intenção visual (uso na academia, leitura rápida, alvos de toque grandes).
