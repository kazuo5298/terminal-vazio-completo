const terminal = document.querySelector('#terminal');
const form = document.querySelector('#terminalForm');
const input = document.querySelector('#command');
const terminalWindow = document.querySelector('.terminal-window');
const bootSequence = document.querySelector('#bootSequence');
const bootVideo = document.querySelector('#bootVideo');
const xpStartupSound = document.querySelector('#xpStartupSound');
const xpDesktop = document.querySelector('#xpDesktop');
const noteFiles = document.querySelectorAll('[data-note]');
const noteDocuments = document.querySelectorAll('[data-note-document]');
const notepadTitle = document.querySelector('#notepadTitle');
const notepad = document.querySelector('#notepad');
const closeNotepad = document.querySelector('#closeNotepad');
let audioContext;
let sistemaDesbloqueado = false;
const SENHA_DESBLOQUEIO = 'NA VFREBEF, UN RJO JNUAEO F O IONFN. F PRFDJSO SFR UN ODFBAO PBRB BDOMIFR UN RJO JNUAEO SFN SF TORABR JNPURO. VFEF, FU VOS FASJAO O SUPFR IONFN, F PRFDJSO SFR UN ODFBAO PBRB BDOMIFR UN RJO SFN SF TORABR JNPURO';

function tocarTecla(tipo = 'normal') {
  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  const agora = audioContext.currentTime;
  const duracao = tipo === 'enter' ? 0.055 : 0.028;
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * duracao, audioContext.sampleRate);
  const dados = buffer.getChannelData(0);

  for (let i = 0; i < dados.length; i++) {
    const queda = 1 - i / dados.length;
    dados[i] = (Math.random() * 2 - 1) * queda * queda;
  }

  const fonte = audioContext.createBufferSource();
  const filtro = audioContext.createBiquadFilter();
  const ganho = audioContext.createGain();
  fonte.buffer = buffer;
  filtro.type = 'bandpass';
  filtro.frequency.value = tipo === 'enter' ? 520 : 950 + Math.random() * 350;
  filtro.Q.value = tipo === 'enter' ? 0.8 : 1.4;
  ganho.gain.setValueAtTime(tipo === 'enter' ? 0.15 : 0.085, agora);
  ganho.gain.exponentialRampToValueAtTime(0.001, agora + duracao);
  fonte.connect(filtro).connect(ganho).connect(audioContext.destination);
  fonte.start(agora);
}

function normalizarCodigo(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
}

function codigoCorreto(entrada) {
  return normalizarCodigo(entrada) === normalizarCodigo(SENHA_DESBLOQUEIO);
}

function tocarSucesso() {
  audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
  const inicio = audioContext.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequencia, indice) => {
    const oscilador = audioContext.createOscillator();
    const ganho = audioContext.createGain();
    oscilador.type = 'sine';
    oscilador.frequency.value = frequencia;
    ganho.gain.setValueAtTime(0.001, inicio + indice * 0.11);
    ganho.gain.exponentialRampToValueAtTime(0.13, inicio + indice * 0.11 + 0.018);
    ganho.gain.exponentialRampToValueAtTime(0.001, inicio + indice * 0.11 + 0.22);
    oscilador.connect(ganho).connect(audioContext.destination);
    oscilador.start(inicio + indice * 0.11);
    oscilador.stop(inicio + indice * 0.11 + 0.24);
  });
}

function abrirDesktop() {
  sistemaDesbloqueado = true;
  tocarSucesso();
  terminalWindow.classList.add('unlocking');
  bootSequence.hidden = false;
  bootSequence.classList.add('boot-playing');
  bootVideo.currentTime = 0;
  const reproducao = bootVideo.play();
  if (reproducao) reproducao.catch(() => finalizarInicializacao());
}

function finalizarInicializacao() {
  if (!xpDesktop.hidden) return;
  bootVideo.pause();
  bootSequence.hidden = true;
  terminalWindow.hidden = true;
  xpDesktop.hidden = false;
  xpDesktop.classList.add('desktop-on');
  xpStartupSound.currentTime = 0;
  const somDeEntrada = xpStartupSound.play();
  if (somDeEntrada) somDeEntrada.catch(() => {});
}
function processarMethuselah(frase) {
  const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const partes = frase.toUpperCase().trim().split(/\s+/);

  if (partes.length === 0 || partes[0] === '') return '';

  const chaveOriginal = partes[0];
  const chaveUnica = [...new Set(chaveOriginal)].join('');
  const alfabetoCifrado = chaveUnica +
    [...alfabeto].filter(letra => !chaveUnica.includes(letra)).join('');

  const resultado = [chaveOriginal];

  for (let i = 1; i < partes.length; i++) {
    let palavraProcessada = '';

    for (const caractere of partes[i]) {
      const posicao = alfabeto.indexOf(caractere);
      palavraProcessada += posicao === -1
        ? caractere
        : alfabetoCifrado[posicao];
    }

    resultado.push(palavraProcessada);
  }

  return resultado.join(' ');
}

function line(author, text, className = '') {
  const row = document.createElement('div');
  row.className = `line ${className}`;
  const who = document.createElement('span');
  who.className = 'who';
  who.textContent = `${author}:`;
  row.append(who, document.createTextNode(` ${text}`));
  terminal.append(row);
  terminal.scrollTop = terminal.scrollHeight;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  line('USER', value);
  const resposta = processarMethuselah(value);
  line('VAZIO', resposta);
  input.value = '';
  input.focus();
  if (!sistemaDesbloqueado && codigoCorreto(value)) abrirDesktop();
});

input.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.key === 'Shift') return;
  tocarTecla(event.key === 'Enter' ? 'enter' : 'normal');
});

document.addEventListener('click', event => { if (!event.target.closest('button')) input.focus(); });

noteFiles.forEach(file => {
  file.addEventListener('click', () => {
    noteFiles.forEach(item => item.classList.remove('selected'));
    file.classList.add('selected');
  });
  file.addEventListener('dblclick', () => {
    const documentToOpen = document.querySelector(`[data-note-document="${file.dataset.note}"]`);
    noteDocuments.forEach(item => { item.hidden = true; });
    documentToOpen.hidden = false;
    documentToOpen.scrollTop = 0;
    notepadTitle.textContent = `📝 ${documentToOpen.dataset.title} - Bloco de Notas`;
    notepad.hidden = false;
    notepad.classList.add('window-open');
  });
});
closeNotepad.addEventListener('click', () => { notepad.hidden = true; });
bootVideo.addEventListener('ended', finalizarInicializacao);
bootVideo.addEventListener('error', finalizarInicializacao);
setInterval(() => {
  const clock = document.querySelector('#xpClock');
  if (clock) clock.textContent = new Date().toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
}, 1000);
