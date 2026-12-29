// fala com o site do mesmo jeito que o plugin
const { ipcRenderer } = require('electron');
const envia = dados => window.postMessage({ sweetPlugin: 'estado', dados }, location.origin);
window.addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.sweetSite === 'oi') ipcRenderer.invoke('estado').then(envia);
  if (e.data.sweetSite === 'gravar') ipcRenderer.send('gravar', e.data.dados);
});
ipcRenderer.on('estado', (_, dados) => envia(dados));
window.addEventListener('DOMContentLoaded', () => ipcRenderer.invoke('estado').then(d => {
  document.documentElement.dataset.app = '1';
  if (d.app.leve) document.documentElement.dataset.leve = '1';
  envia(d);
}));
