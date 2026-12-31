const { app, BrowserWindow, Tray, Menu, shell, ipcMain, nativeImage, dialog } = require('electron');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const N = require('./nucleo');
const SITE = 'https://sweettime.site';
const CHAVES_PERFIL = ['alvos', 'meus', 'livre', 'carater', 'ultima', 'fone', 'modo', 'noite'];
let estado = { ligado: true, eq: null, protege: false, fora: [] }, conf = { inicio: false, abrirEm: 'app', leve: true, vk: false, pronto: false }, perfil = {};
let janela = null, bandeja = null, apo = 'ausente', giro = null, pintado = null, espera = null, pasta;

// tudo fica em Documentos\SweetTime\settings
const dir = () => path.join(app.getPath('documents'), 'SweetTime', 'settings');
const le = n => { try { return JSON.parse(fs.readFileSync(path.join(dir(), n), 'utf8')); } catch (e) { return null; } };
function salva(n, d) { try { fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(path.join(dir(), n), JSON.stringify(d, null, 2)); } catch (e) {} }
Object.assign(conf, le('app.json')); Object.assign(estado, le('equalizador.json')); Object.assign(perfil, le('curvas.json'));
if (conf.leve) app.commandLine.appendSwitch('force-prefers-reduced-motion');
// Vulkan com o vsync padrão do Chromium (segue a taxa do monitor)
if (conf.vk) {
  app.commandLine.appendSwitch('use-angle', 'vulkan');
  app.commandLine.appendSwitch('enable-features', 'Vulkan,VulkanFromANGLE,DefaultANGLEVulkan');
}
// se a placa de vídeo não aguentar o Vulkan, volta sozinho ao padrão
app.commandLine.appendSwitch('enable-smooth-scrolling');
app.on('child-process-gone', (e, d) => {
  if (d.type !== 'GPU' || d.reason === 'clean-exit' || !conf.vk) return;
  conf.vk = false; salva('app.json', conf); app.relaunch(); app.exit();
});

function pastaAPO() {
  if (process.env.SWEETTIME_APO) return process.env.SWEETTIME_APO;
  try {
    const s = execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\EqualizerAPO', '/v', 'ConfigPath'], { encoding: 'utf8', windowsHide: true });
    return s.match(/ConfigPath\s+REG_SZ\s+(.+)/)[1].trim();
  } catch (e) { return 'C:\\Program Files\\EqualizerAPO\\config'; }
}
const publico = () => ({ ...estado, perfil, app: { ...conf, apo } });
function aplica() {
  espera = null;
  if (!pasta || !fs.existsSync(pasta)) pasta = pastaAPO();   // consulta o registro só uma vez
  apo = N.aplicaAPO(pasta, estado);
  if (janela) janela.webContents.send('estado', publico());
}
// junta várias mudanças seguidas (arraste) numa gravação só
const agenda = () => { if (!espera) espera = setTimeout(aplica, 200); };
function grava(d) {
  if (!d || typeof d !== 'object') return;
  const antes = JSON.stringify([estado, conf, perfil]);
  if ('eq' in d && d.eq) estado.eq = N.limpaEq(d.eq) || estado.eq;
  for (const k of ['ligado', 'protege']) if (k in d) estado[k] = !!d[k];
  if (Array.isArray(d.fora)) estado.fora = d.fora.map(String).slice(0, 200);
  if (d.perfil && typeof d.perfil === 'object')
    perfil = Object.fromEntries(CHAVES_PERFIL.filter(k => typeof d.perfil[k] === 'string').map(k => [k, d.perfil[k].slice(0, 200000)]));
  const c = d.appConf || {};
  if ('inicio' in c && !!c.inicio !== conf.inicio) { conf.inicio = !!c.inicio; app.setLoginItemSettings({ openAtLogin: conf.inicio, args: ['--oculto'] }); }
  if (['app', 'navegador'].includes(c.abrirEm)) conf.abrirEm = c.abrirEm;
  if (JSON.stringify([estado, conf, perfil]) === antes) return;   // nada mudou: não regrava
  salva('equalizador.json', estado); salva('app.json', conf); salva('curvas.json', perfil);
  icone(); agenda();
}
function abre() {
  if (conf.abrirEm === 'navegador') return shell.openExternal(SITE + '/?app=1');
  if (!janela) {
    janela = new BrowserWindow({ width: 1400, height: 900, autoHideMenuBar: true, icon: path.join(__dirname, 'icons/on.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js') } });
    let folga = null;
    janela.on('closed', () => { clearTimeout(folga); janela = null; });
    janela.on('minimize', () => { folga = setTimeout(() => janela && janela.destroy(), 60000); });
    janela.on('restore', () => clearTimeout(folga));
    if (conf.leve) janela.webContents.on('dom-ready', () =>
      janela.webContents.insertCSS('#lines{display:none!important}.topbar{backdrop-filter:none!important}'));
    janela.webContents.on('will-navigate', (e, url) => { if (new URL(url).origin !== SITE) { e.preventDefault(); shell.openExternal(url); } });
    janela.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https:')) shell.openExternal(url); return { action: 'deny' }; });
    janela.loadURL(SITE);
  }
  janela.show(); janela.focus();
}
const alterna = () => grava({ ligado: !estado.ligado });
function icone() {
  if (!bandeja || pintado === estado.ligado + '' + conf.leve) return;
  pintado = estado.ligado + '' + conf.leve;
  clearInterval(giro);
  const img = n => nativeImage.createFromPath(path.join(__dirname, 'icons', n + '.png')).resize({ width: 16, quality: 'best' });
  if (estado.ligado && !conf.leve) {
    const quadros = Array.from({ length: 30 }, (_, i) => img('giro' + i)); let q = 0;
    giro = setInterval(() => bandeja.setImage(quadros[q = (q + 1) % 30]), 200);
  } else bandeja.setImage(img(estado.ligado ? 'on' : 'off'));
  bandeja.setToolTip(`Sweet Time: ${estado.ligado ? 'ligado' : 'desligado'}\n1 clique liga/desliga, 2 abrem`);
  bandeja.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir o Sweet Time', click: abre },
    { label: 'Equalização ligada', type: 'checkbox', checked: estado.ligado, click: alterna },
    { label: 'Modo leve (sem animações)', type: 'checkbox', checked: conf.leve,
      click: () => { conf.leve = !conf.leve; salva('app.json', conf); app.relaunch(); app.quit(); } },
    { label: 'Usar Vulkan', type: 'checkbox', checked: conf.vk,
      click: () => { conf.vk = !conf.vk; salva('app.json', conf); app.relaunch(); app.quit(); } },
    { label: 'Pasta das configurações', click: () => shell.openPath(dir()) },
    { type: 'separator' }, { label: 'Sair', click: () => app.quit() }]));
}
// primeira vez: duas perguntas e pronto
async function boasVindas() {
  const r = await dialog.showMessageBox({ type: 'question', title: 'Sweet Time', message: 'Onde você quer abrir o Sweet Time?',
    detail: 'Dá para mudar depois na aba plugin do site. O ícone do gato fica na bandeja, perto do relógio.', buttons: ['Janela do app', 'Meu navegador'] });
  conf.abrirEm = r.response ? 'navegador' : 'app'; conf.pronto = true; salva('app.json', conf);
  if (apo === 'ausente') {
    const a = await dialog.showMessageBox({ type: 'warning', title: 'Falta um passo', message: 'Instale o Equalizer APO',
      detail: 'Sem ele o Windows não é equalizado. Depois de instalar, marque o seu fone no Configurator e reinicie o PC.', buttons: ['Baixar agora', 'Depois'] });
    if (a.response === 0) shell.openExternal('https://sourceforge.net/projects/equalizerapo/');
  }
  abre();
}
if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  bandeja = new Tray(path.join(__dirname, 'icons/on.png'));
  let clique = null;
  bandeja.on('click', () => { if (clique) return; clique = setTimeout(() => { clique = null; alterna(); }, 300); });
  bandeja.on('double-click', () => { clearTimeout(clique); clique = null; abre(); });
  ipcMain.handle('estado', () => publico());
  ipcMain.on('gravar', (e, d) => { if (e.senderFrame.url.startsWith(SITE)) grava(d); });
  N.servidor(publico, grava).on('error', () => {});
  aplica(); icone();
  if (!conf.pronto && !process.argv.includes('--oculto')) boasVindas();
  else if (!process.argv.includes('--oculto')) abre();
});
app.on('second-instance', abre);
app.on('window-all-closed', () => {});
app.on('before-quit', () => { clearTimeout(espera); if (pasta) N.aplicaAPO(pasta, { ...estado, ligado: false }); });
