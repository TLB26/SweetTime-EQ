// estado, arquivo do Equalizer APO e servidor local (sem nada do Electron)
const fs = require('fs'), path = require('path'), http = require('http');
const PORTA = 47813;
const ORIGENS = /^(https:\/\/(www\.)?sweettime\.site|chrome-extension:\/\/[a-p]{32}|moz-extension:\/\/[0-9a-f-]{36})$/;

const numero = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));
function limpaEq(eq) {
  if (!eq || !Array.isArray(eq.filtros)) return null;
  const texto = v => String(v || '').replace(/[\r\n]/g, ' ').slice(0, 80);
  return {
    nome: texto(eq.nome), fone: texto(eq.fone), bypass: !!eq.bypass, preamp: numero(eq.preamp, -40, 0),
    filtros: eq.filtros.slice(0, 15).filter(f => ['PK', 'LSC', 'HSC'].includes(f.type)).map(f => ({
      type: f.type, fc: numero(f.fc, 20, 20000), gain: numero(f.gain, -30, 15), q: numero(f.q, 0.1, 10) }))
  };
}
function textoAPO({ eq, ligado }) {
  const linhas = ['# gerado pelo Sweet Time: não edite'];
  if (ligado && eq && !eq.bypass) {
    linhas.push(`Preamp: ${eq.preamp.toFixed(1)} dB`);
    eq.filtros.forEach((f, i) => linhas.push(
      `Filter ${i + 1}: ON ${f.type} Fc ${f.fc.toFixed(0)} Hz Gain ${f.gain.toFixed(2)} dB Q ${f.q.toFixed(2)}`));
  }
  return linhas.join('\r\n') + '\r\n';
}
// acrescenta uma linha no topo do config.txt e mantém o resto (balanço, outros filtros)
const LINHA = 'Include: sweettime.txt';
function aplicaAPO(pasta, estado) {
  if (!pasta || !fs.existsSync(pasta)) return 'ausente';
  try {
    const alvo = path.join(pasta, 'sweettime.txt'), texto = textoAPO(estado);
    // regravar o mesmo texto faria o APO recarregar à toa
    if (!fs.existsSync(alvo) || fs.readFileSync(alvo, 'utf8') !== texto) fs.writeFileSync(alvo, texto);
    const cfg = path.join(pasta, 'config.txt'), copia = path.join(pasta, 'config.antes-do-sweettime.txt');
    // latin1 lê e grava byte a byte: não estraga acentos do arquivo original
    const ler = f => (fs.existsSync(f) ? fs.readFileSync(f, 'latin1') : '');
    const atual = ler(cfg);
    let base = atual;
    if (atual.trim() === LINHA && ler(copia).trim()) base = ler(copia);   // desfaz a versão 0.1.0
    if (base !== atual || !/^\s*Include:\s*sweettime\.txt\s*$/mi.test(base)) {
      if (!fs.existsSync(copia)) fs.writeFileSync(copia, atual, 'latin1');
      const bom = base.startsWith('\xEF\xBB\xBF') ? '\xEF\xBB\xBF' : '';
      // o exemplo que vem na instalação do APO somaria um EQ por cima
      const resto = base.slice(bom.length).replace(/^(\s*Include:\s*example\.txt)/gmi, '# $1');
      // no topo, antes de qualquer "Channel:" ou "Device:", para valer nos dois canais
      fs.writeFileSync(cfg, bom + LINHA + '\r\n' + resto, 'latin1');
    }
    return 'ok';
  } catch (e) { return 'sem permissao'; }
}
function servidor(pegar, gravar, porta = PORTA) {
  return http.createServer((req, res) => {
    const origem = req.headers.origin || '';
    // só o site e o plugin conversam com o app
    if (req.headers.host !== `127.0.0.1:${porta}` || (origem && !ORIGENS.test(origem)) || (req.method === 'POST' && !origem)) {
      res.writeHead(403); return res.end();
    }
    const cab = { 'Access-Control-Allow-Origin': origem || 'null', 'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Private-Network': 'true', 'Content-Type': 'application/json', Vary: 'Origin' };
    const responde = () => { res.writeHead(200, cab); res.end(JSON.stringify(pegar())); };
    if (req.method === 'OPTIONS') { res.writeHead(204, cab); return res.end(); }
    if (req.url !== '/estado') { res.writeHead(404); return res.end(); }
    if (req.method !== 'POST') return responde();
    let corpo = '';
    req.on('data', d => { corpo += d; if (corpo.length > 1000000) req.destroy(); });
    req.on('end', () => { try { gravar(JSON.parse(corpo)); } catch (e) {} responde(); });
  }).listen(porta, '127.0.0.1');
}
module.exports = { PORTA, limpaEq, textoAPO, aplicaAPO, servidor };
