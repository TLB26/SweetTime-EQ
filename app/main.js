const { app, BrowserWindow, Tray, Menu, shell, ipcMain, nativeImage } = require('electron');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const N = require('./nucleo');
const SITE = 'https://sweettime.site';
let estado = { ligado: true, eq: null, protege: false, fora: [] }, conf = { inicio: false, abrirEm: 'app' };
let janela = null, bandeja = null, apo = 'ausente', saindo = false, giro = null, arquivo;

function pastaAPO() {
  try {
    const s = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\EqualizerAPO', '/v', 'ConfigPath'], { encoding: 'utf8' });
    return s.match(/ConfigPath\s+REG_SZ\s+(.+)/)[1].trim();
  } catch (e) { return process.env.SWEETTIME_APO || 'C:\\Program Files\\EqualizerAPO\\config'; }
}
const publico = () => ({ ...estado, app: { ...conf, apo } });
function salva() { try { fs.writeFileSync(arquivo, JSON.stringify({ estado, conf })); } catch (e) {} }
function aplica() {
  apo = N.aplicaAPO(pastaAPO(), estado);
  icone();
  if (janela) janela.webContents.send('estado', publico());
}
function grava(d) {
  if (!d || typeof d !== 'object') return;
  if ('eq' in d) estado.eq = N.limpaEq(d.eq);
  for (const k of ['ligado', 'protege']) if (k in d) estado[k] = !!d[k];
  if (Array.isArray(d.fora)) estado.fora = d.fora.map(String).slice(0, 200);
  if (d.appConf) {
    if ('inicio' in d.appConf) {
      conf.inicio = !!d.appConf.inicio;
      app.setLoginItemSettings({ openAtLogin: conf.inicio, args: ['--oculto'] });
    }
    if (['app', 'navegador'].includes(d.appConf.abrirEm)) conf.abrirEm = d.appConf.abrirEm;
  }
  salva(); aplica();
}
function abre() {
  if (conf.abrirEm === 'navegador') return shell.openExternal(SITE + '/?app=1');
  if (!janela) {
    janela = new BrowserWindow({ width: 1400, height: 900, autoHideMenuBar: true, icon: path.join(__dirname, 'icons/on.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js') } });
    janela.on('close', e => { if (!saindo) { e.preventDefault(); janela.hide(); } });
    // a janela interna só navega no próprio site; o resto abre no navegador
    janela.webContents.on('will-navigate', (e, url) => { if (new URL(url).origin !== SITE) { e.preventDefault(); shell.openExternal(url); } });
    janela.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https:')) shell.openExternal(url); return { action: 'deny' }; });
    janela.loadURL(SITE);
  }
  janela.show(); janela.focus();
}
const alterna = () => grava({ ligado: !estado.ligado });
let pintado = null;
function icone() {
  if (!bandeja || pintado === estado.ligado) return;
  pintado = estado.ligado;
  clearInterval(giro);
  const img = n => nativeImage.createFromPath(path.join(__dirname, 'icons', n + '.png')).resize({ width: 16, quality: 'best' });
  if (estado.ligado) {
    const quadros = Array.from({ length: 30 }, (_, i) => img('giro' + i)); let q = 0;
    giro = setInterval(() => bandeja.setImage(quadros[q = (q + 1) % 30]), 200);
  } else bandeja.setImage(img('off'));
  bandeja.setToolTip('Sweet Time: ' + (estado.ligado ? 'ligado' : 'desligado'));
  bandeja.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir', click: abre },
    { label: estado.ligado ? 'Desligar equalização' : 'Ligar equalização', click: alterna },
    { type: 'separator' }, { label: 'Sair', click: () => app.quit() }]));
}
if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  arquivo = path.join(app.getPath('userData'), 'sweettime.json');
  try { const s = JSON.parse(fs.readFileSync(arquivo, 'utf8')); Object.assign(estado, s.estado); Object.assign(conf, s.conf); } catch (e) {}
  bandeja = new Tray(path.join(__dirname, 'icons/on.png'));
  // 1 clique liga/desliga, 2 cliques abrem
  let espera = null;
  bandeja.on('click', () => { if (espera) return; espera = setTimeout(() => { espera = null; alterna(); }, 300); });
  bandeja.on('double-click', () => { clearTimeout(espera); espera = null; abre(); });
  ipcMain.handle('estado', () => publico());
  ipcMain.on('gravar', (e, d) => { if (e.senderFrame.url.startsWith(SITE)) grava(d); });
  N.servidor(publico, grava).on('error', () => {});
  aplica();
  if (!process.argv.includes('--oculto')) abre();
});
app.on('second-instance', abre);
app.on('window-all-closed', () => {});
app.on('before-quit', () => { saindo = true; if (arquivo) N.aplicaAPO(pastaAPO(), { ...estado, ligado: false }); });
