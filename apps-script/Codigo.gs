/* Recebe os treinos finalizados no app "Meus treinos" e grava uma linha por exercício na aba Cargas.
   Também devolve a última carga de cada exercício em cada variação, para o app preencher os campos.

   Onde fica: na planilha "Meus Treinos - Database", em Extensões → Apps Script (o script fica preso
   a essa planilha). Implantação: Implantar → Nova implantação → tipo "App da Web", executar como
   "Eu" e acesso "Qualquer pessoa". O endereço gerado (termina em /exec) vai em PLANILHA_URL no index.html.

   Ao mudar este código, publique em Implantar → Gerenciar implantações → editar (lápis) →
   Versão: "Nova versão". Assim o endereço continua o mesmo.

   O app envia (POST, corpo em JSON):
     {id: "2026-12-01-b-xxxx", d: "2026-12-01", k: "b", linhas: [{cod: "b-banco-abdutor", ex: "Banco abdutor", kg: 50}]}
   e recebe {ok: true, linhas: N} ou {ok: false, erro: "..."}.
   Se o mesmo id chegar de novo (reenvio depois de falha de rede), nada é gravado e a resposta é ok.

   O app lê (GET) e recebe a última carga por variação + código, pela data do treino:
     {ok: true, ultimas: {b: {"b-banco-abdutor": {kg: 50, d: "2026-12-01"}}, d: {...}}, lidas: N, ignoradas: M}
   Corrigir uma carga direto na planilha muda o que o app mostra. */

const ABA = 'Cargas';
const CABECALHO = ['Data', 'Variação', 'Código', 'Exercício', 'Carga (kg)', 'ID do envio', 'Recebido em'];
const COL_ID = 6;

function doGet() {
  const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA);
  const ultimas = {}, quando = {};
  let lidas = 0, ignoradas = 0; // vão na resposta para facilitar diagnóstico
  if (aba && aba.getLastRow() > 1) {
    const fuso = Session.getScriptTimeZone();
    aba.getRange(2, 1, aba.getLastRow() - 1, 5).getValues().forEach(([valorData, variacao, cod, , kg]) => {
      const k = String(variacao).trim().toLowerCase(), c = String(cod).trim(), data = paraData(valorData);
      lidas++;
      if (!/^[abcd]$/.test(k) || !c || kg === '' || !Number.isFinite(Number(kg)) || !data) { ignoradas++; return; }
      const t = data.getTime(), chave = k + '|' + c;
      if (quando[chave] > t) return; // na mesma data, vale a linha mais abaixo
      quando[chave] = t;
      (ultimas[k] = ultimas[k] || {})[c] = { kg: Number(kg), d: Utilities.formatDate(data, fuso, 'yyyy-MM-dd') };
    });
  }
  return resposta({ ok: true, ultimas: ultimas, lidas: lidas, ignoradas: ignoradas });
}

function doPost(e) {
  const trava = LockService.getScriptLock(); // evita dois envios gravando ao mesmo tempo
  trava.waitLock(20000);
  try {
    let t;
    try { t = JSON.parse(e.postData.contents); } catch (err) { return resposta({ ok: false, erro: 'json' }); }
    if (!t || !/^[\w-]{1,80}$/.test(t.id) || !/^\d{4}-\d{2}-\d{2}$/.test(t.d) || !/^[abcd]$/.test(t.k) || !Array.isArray(t.linhas)) {
      return resposta({ ok: false, erro: 'formato' });
    }
    const aba = pegaAba();
    const ultima = aba.getLastRow();
    if (ultima > 1) {
      const ids = aba.getRange(2, COL_ID, ultima - 1, 1).getValues().map(l => String(l[0]));
      if (ids.indexOf(t.id) !== -1) return resposta({ ok: true, linhas: 0, repetido: true });
    }
    const [a, m, d] = t.d.split('-').map(Number);
    const data = new Date(a, m - 1, d, 12); // meio-dia: evita virar o dia por diferença de fuso
    const agora = new Date();
    const linhas = t.linhas
      .filter(l => l && Number.isFinite(Number(l.kg)) && Number(l.kg) >= 0 && Number(l.kg) < 1000)
      .map(l => [data, t.k.toUpperCase(), texto(l.cod), texto(l.ex), Number(l.kg), t.id, agora]);
    if (linhas.length) aba.getRange(ultima + 1, 1, linhas.length, CABECALHO.length).setValues(linhas);
    return resposta({ ok: true, linhas: linhas.length });
  } finally {
    trava.releaseLock();
  }
}

/* Data de uma célula: as datas da planilha chegam como objeto de data, mas "instanceof Date" pode falhar
   no Apps Script, então testa se o valor se comporta como data. Também aceita texto 01/12/2026 ou 2026-12-01. */
function paraData(v) {
  if (v && typeof v.getTime === 'function' && !isNaN(v.getTime())) return v;
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], 12);
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], 12);
  return null;
}

// Cria a aba Cargas com cabeçalho e formatos na primeira vez.
function pegaAba() {
  const pl = SpreadsheetApp.getActiveSpreadsheet();
  let aba = pl.getSheetByName(ABA);
  if (!aba) {
    aba = pl.insertSheet(ABA);
    aba.getRange(1, 1, 1, CABECALHO.length).setValues([CABECALHO]).setFontWeight('bold');
    aba.setFrozenRows(1);
    aba.getRange('A2:A').setNumberFormat('dd/mm/yyyy');
    aba.getRange('E2:E').setNumberFormat('0.##');
    aba.getRange('G2:G').setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return aba;
}

// Texto curto e sem virar fórmula (o endereço do script é público).
function texto(v) {
  const s = String(v == null ? '' : v).slice(0, 120);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function resposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Para testar pelo editor do Apps Script (botão Executar com esta função): grava uma linha de teste.
function testeManual() {
  const r = doPost({ postData: { contents: JSON.stringify({
    id: 'teste-' + Date.now(), d: '2026-12-01', k: 'b', linhas: [{ cod: 'b-teste', ex: 'Teste (pode apagar)', kg: 12.5 }]
  }) } });
  Logger.log(r.getContent());
}
