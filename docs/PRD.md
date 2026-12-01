# Meus treinos — web app v1

> Cópia do PRD mantido no Notion (status: Pronto; fatias 1 a 5.1 concluídas e v1 validada na academia em 01/12/2026). O Notion é a fonte da verdade; atualize esta cópia quando o PRD mudar.

## Problema

A ficha de treino hoje é um artefato do Claude, usado no celular durante o treino. Ele tem três problemas:

- **Perde o progresso no meio do treino.** Depois de cerca de 1 hora de uso, o artefato recarregou e apagou as marcações de exercícios feitos.
- **Registrar carga é trabalhoso.** As cargas são mandadas por mensagem ao Claude para entrarem numa planilha separada, fora do fluxo do treino.
- **Não mostra a última carga na hora do exercício.** Para saber quanto usou da última vez, é preciso abrir a planilha.

Por que agora: a Fase 3 da ficha vai até 22/01/2027, e o registro de cargas só tem valor se for feito em todo treino.

## Visão geral

Um web app instalado na tela inicial do iPhone, publicado a partir do artefato atual. Mantém a ficha A–D, as marcações e o cronômetro de descanso. Acrescenta três coisas:

- um campo de carga em cada exercício principal;
- um treino em andamento que nunca se perde;
- um botão "Finalizar treino" que grava as cargas numa planilha do Google Sheets.

Ao abrir uma variação, o app já traz as cargas do último treino daquela variação.

## No escopo

### Ficha e navegação

- Treinos A, B, C e D com os mesmos exercícios, etapas (Preparação, Principal, Condicionamento), séries, repetições, descanso e equipamento do artefato atual. Por enquanto a ficha fica escrita no código.
- Abas A–D, marcar e desmarcar exercício com um toque, barra de progresso e botão de cronometrar a prancha. Tudo como hoje.
- O link "Registrar carga na planilha" é removido.
- No lugar do subtítulo fixo "Hipertrofia · Fase 3 · 23/11/2026 a 22/01/2027", cada variação mostra a data do treino e a do último treino daquela variação, com há quantos dias foi. Exemplo: "Hoje 01/12/2026 · Último B 24/11/2026 · há 7 dias".
  - Data do treino: a de hoje. Se houver um treino daquela variação em andamento começado em outro dia, mostra a data dele, que é a que vai para a planilha.
  - Último treino: a data mais recente entre as últimas cargas daquela variação, as mesmas que preenchem os campos. Funciona sem sinal. Um treino finalizado sem nenhuma carga não grava linha, então não conta.
  - Variação nunca registrada: "Último B: nenhum ainda".

### Campo de carga

- Só exercícios da etapa **Principal** têm campo de carga, e ele é sempre opcional.
- Unidade em kg, aceitando decimal com vírgula ou ponto (12,5). Ao tocar no campo, o iPhone abre o teclado numérico.
- Ao abrir uma variação, cada campo vem preenchido com a carga do **último treino finalizado daquela variação**. A busca é feita por variação + exercício: o Banco Adutor do B mostra a última carga registrada no B, nunca a do D. Se o exercício nunca foi registrado naquela variação, o campo fica vazio.
- O valor pode ser editado livremente. Apagar o campo tira aquele exercício do treino: ele não gera linha ao finalizar.
- Sem sinal, o campo usa a cópia das últimas cargas guardada no aparelho, que também é atualizada na hora ao finalizar, mesmo com o envio pendente.

### Treino em andamento

- Cada marcação e cada carga digitada é salva no aparelho na hora. Fechar o app, recarregar a página ou deixar o celular bloqueado não apaga nada.
- O treino em andamento só some quando você aperta **Finalizar treino** ou **Descartar treino**. Descartar pede confirmação.
- A data do treino é o dia em que ele começou, ou seja, o primeiro toque.
- Se você abrir o app com um treino de outro dia ainda aberto, ele pergunta se quer finalizar ou descartar antes de seguir.
- Só existe um treino em andamento por vez. Trocar de aba não descarta nada. A aba do treino aberto tem uma bolinha vermelha; marcar ou digitar em outra aba pergunta antes: finalizar o treino aberto e começar o novo, ir para o treino aberto ou voltar.

### Finalizar treino

- Grava uma linha na planilha para cada exercício com carga preenchida, mesmo que seja igual à anterior. Carga repetida significa que naquele treino a carga não evoluiu. Uma carga que veio preenchida do último treino e não foi editada conta como preenchida.
- Exercício sem carga não gera linha. Se nenhuma carga foi preenchida, finalizar só encerra o treino.
- As linhas vão para a aba **Cargas**, com as colunas Data, Variação, Código, Exercício, Carga (kg), ID do envio e Recebido em.
- **Sem internet:** o treino fica marcado como "pendente de envio" no aparelho e é enviado automaticamente quando a conexão voltar. Um aviso mostra quando há envio pendente. O app tenta de novo ao abrir, ao voltar para a tela, quando a conexão volta e a cada 30 s.
- Ao terminar, o app confirma o salvamento e limpa as marcações.

### Cronômetro de descanso

- Fica fixo na parte de baixo da tela, com 45 s e os botões Iniciar, Reiniciar e Parar, como hoje.
- Toca um bipe por segundo nos **últimos 5 segundos** e um sinal diferente ao zerar. Sem vibração.

## Fora de escopo

- **Importar o histórico da planilha antiga.** O histórico começa do zero.
- **Gráficos e telas de evolução.** O histórico fica consultável na própria planilha.
- **Editar a ficha pelo app.** Quando a Fase 3 terminar, a nova ficha é trocada no código pelo Claude Code.
- **Campo de observações.** Não entra na v1.
- **Carga por série.** É um valor por exercício por treino, como na planilha atual.
- **Vibração.** Não é desejada.
- **Login e multiusuário.** O app é de um usuário só.
- **Supabase ou outro banco.** Substituído pelo Google Sheets, e dá para migrar depois sem perder o histórico.

## Fatias de entrega

1. **App no ar e instalado no iPhone.**
   - O que é: criar o repositório `meus-treinos` a partir do HTML do artefato, publicar no GitHub Pages e transformar em PWA, ou seja, um site que pode ser instalado na tela inicial e funciona sem internet. Também remove o link da planilha antiga e adiciona `docs/PRD.md` e o `CLAUDE.md`.
   - Pronto quando: abro o link no iPhone, adiciono à Tela de Início, o app abre em tela cheia com os treinos A–D e continua abrindo em modo avião.
   - **Concluída.**
2. **Contagem dos últimos 5 segundos.**
   - Pronto quando: com o app aberto, ouço 5 bipes e o sinal final ao fim dos 45 s.
   - Também registro aqui o que acontece com a tela apagada.
   - Também corrige o botão "Parar" do cronômetro, que aparece mesmo com o cronômetro parado (bug que veio do artefato).
   - **Concluída em 30/11/2026.** Com a tela bloqueada, o som não toca (aceito).
3. **Treino em andamento que não some.**
   - O que é: os campos de carga nos exercícios principais, o salvamento a cada toque, o botão Descartar e o aviso de treino de outro dia.
   - Pronto quando: marco 3 exercícios, digito 2 cargas, fecho o app, reabro e está tudo lá. Reabrindo no dia seguinte, o app pergunta o que fazer.
   - **Concluída em 01/12/2026.** Antes da fatia 4 existir, Finalizar guardava as cargas numa fila no aparelho; essa fila virou o "pendente de envio" da fatia 4.
4. **Finalizar grava no Google Sheets.**
   - O que é: a planilha já existe ("Meus Treinos - Database"; o link está no PRD do Notion). O Claude Code define o nome da aba e o cabeçalho e entrega o script; a aba atual ("Página2", com um texto de teste) pode ser renomeada ou limpa nessa hora. Você implanta o script, e o botão "Finalizar treino" passa a funcionar, incluindo o envio pendente quando não há internet.
   - Pronto quando: finalizo um treino e as linhas aparecem na planilha com a data, a variação, o exercício e a carga. Em modo avião o treino fica pendente e sobe sozinho quando a internet volta.
   - **Concluída em 01/12/2026.** Aba `Cargas`, criada pelo script; código em `apps-script/Codigo.gs`.
5. **Última carga da variação.**
   - O que é: ao abrir uma variação, os campos vêm preenchidos pela planilha. O app guarda a última resposta no aparelho para funcionar sem sinal.
   - Pronto quando: finalizo um B com Banco Adutor 50 kg, abro o D e o Banco Adutor mostra a última carga do D, não 50.
   - **Concluída em 01/12/2026.** Validada no iPhone com as cargas de A e C já na planilha.

5.1. **Datas no subtítulo da variação.**
   - O que é: troca o subtítulo fixo da fase pela data do treino e pela data do último treino daquela variação, com há quantos dias foi.
   - Pronto quando: abro uma variação já registrada e vejo a data de hoje e a do último treino dela com "há N dias"; abro uma variação nunca registrada e vejo "nenhum ainda".
   - **Concluída em 01/12/2026.**

## Pronto quando (v1)

Faço um treino inteiro na academia só pelo app: as cargas vêm preenchidas, eu ajusto, finalizo, nada se perde no caminho e as linhas estão na planilha.

**Validado em 01/12/2026** com um treino B completo na academia: tudo funcionou como esperado. v1 pronta.

## Decisões técnicas

- **Site estático no GitHub Pages, como PWA.** É gratuito, não tem servidor para manter e instala no iPhone.
- **Histórico de cargas no Google Sheets via Apps Script.** Os dados ficam visíveis e corrigíveis numa planilha, sem conta nova nem login.
- **Treino em andamento salvo no aparelho** (localStorage). Sobrevive a recarregar a página.
- **O endereço do script fica visível no código público.** O pior caso é alguém gravar linhas falsas na planilha ou ver as cargas, sem acesso a nada mais da conta Google. Aceito ao escolher o Sheets. A planilha em si está com acesso Restrito.
- **Cada exercício tem um código fixo** (ex.: `a-pulley-frente`), gravado na planilha junto com o nome. Assim, se o nome de um exercício mudar na próxima fase, o histórico não se perde.
- **Cada treino finalizado tem um ID do envio.** Se a conexão cair depois de a planilha gravar, mas antes de o app receber a resposta, o reenvio é reconhecido e não duplica linhas.
- **A última carga é lida da planilha pela coluna Data** (na mesma data, vale a linha mais abaixo). Corrigir uma carga direto na planilha muda o que o app mostra.
- **Mudanças no script são publicadas como "Nova versão" na implantação existente** (Implantar → Gerenciar implantações), para o endereço usado pelo app não mudar.

## Perguntas em aberto

- ~~**O alerta toca com a tela apagada?**~~ Respondida na fatia 2 (30/11/2026): com a tela bloqueada, o iPhone não toca o som. Foi considerado aceitável, sem ação. O comportamento com o botão de silencioso ligado não foi registrado.
