const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const N = require('./nucleo');
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'apo-'));
fs.writeFileSync(path.join(pasta, 'config.txt'), 'Channel: L\r\nPreamp: -3 dB\r\n');
const eq = N.limpaEq({ preamp: -2.6, filtros: [{ type: 'PK', fc: 82, gain: 1.4, q: .96 }, { type: 'x' }] });
assert.equal(N.aplicaAPO(pasta, { eq, ligado: true }), 'ok');
assert.match(fs.readFileSync(path.join(pasta, 'sweettime.txt'), 'utf8'), /Preamp: -2.6 dB\r\nFilter 1: ON PK Fc 82 Hz Gain 1.40 dB Q 0.96/);
const cfg = () => fs.readFileSync(path.join(pasta, 'config.txt'), 'utf8');
assert.equal(cfg(), 'Include: sweettime.txt\r\nChannel: L\r\nPreamp: -3 dB\r\n');
N.aplicaAPO(pasta, { eq, ligado: false });
assert.equal(cfg(), 'Include: sweettime.txt\r\nChannel: L\r\nPreamp: -3 dB\r\n');
// recupera o panner de quem rodou a versão anterior
fs.writeFileSync(path.join(pasta, 'config.txt'), 'Include: sweettime.txt\r\n');
N.aplicaAPO(pasta, { eq, ligado: true });
assert(cfg().includes('Channel: L'));
assert(!N.textoAPO({ eq, ligado: false }).includes('Filter'));
let st = { n: 0 };
const s = N.servidor(() => st, d => (st = d), 47899);
const pede = (headers, method = 'GET', body) => new Promise(ok => {
  const r = http.request({ port: 47899, host: '127.0.0.1', path: '/estado', method, headers }, x => { x.resume(); x.on('end', () => ok(x.statusCode)); });
  r.end(body);
});
s.on('listening', async () => {
  assert.equal(await pede({ origin: 'https://sweettime.site' }, 'POST', '{"n":1}'), 200);
  assert.equal(st.n, 1);
  assert.equal(await pede({ origin: 'https://outro.com' }, 'POST', '{"n":2}'), 403);
  assert.equal(await pede({}, 'POST', '{"n":3}'), 403);
  assert.equal(await pede({ host: 'mau.com' }), 403);
  assert.equal(st.n, 1); s.close(); console.log('ok');
});
