const $ = (id) => document.getElementById(id);
const t = (k) => chrome.i18n.getMessage(k) || k;
const CIRC = 948.8;

let state = null;
let ticker = null;

function translate() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}

function send(msg) {
  return new Promise((res) => chrome.runtime.sendMessage(msg, res));
}

function fmt(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(r)}` : `${m}:${p(r)}`;
}

function isPreset(min) {
  return [0, 30, 60, 120, 240].includes(min);
}

// El arco muestra la fraccion restante; sin limite se dibuja entero.
function arc(fraction) {
  const f = Math.max(0, Math.min(1, fraction));
  $('arc').setAttribute('stroke-dashoffset', String(CIRC * (1 - f)));
}

function renderControls() {
  const custom = !isPreset(state.limitMin);
  document.querySelectorAll('#durs .dur').forEach((b) => {
    const v = Number(b.dataset.min);
    b.setAttribute('aria-checked', (custom ? v === -1 : v === state.limitMin) ? 'true' : 'false');
  });
  $('customWrap').classList.toggle('show', custom);
  if (custom && document.activeElement !== $('customMin')) $('customMin').value = state.limitMin;

  document.querySelectorAll('#levels .lvl').forEach((b) => {
    b.setAttribute('aria-checked', b.dataset.level === state.level ? 'true' : 'false');
  });
  $('levelDesc').textContent =
    t(state.level === 'system' ? 'levelSystemDesc' : 'levelDisplayDesc');
}

function renderStatus() {
  $('go').textContent = t(state.on ? 'btnStop' : 'btnStart');
  $('sub').textContent = state.on ? '' : t('hintOff');

  if (state.on) {
    if (state.endsAt) {
      const left = state.endsAt - Date.now();
      $('big').textContent = fmt(left);
      $('cap').textContent = t('labelRemaining');
      arc(left / (state.limitMin * 60000));
    } else {
      $('big').textContent = fmt(Date.now() - state.startedAt);
      $('cap').textContent = t('labelActive');
      arc(1);
    }
  } else if (state.finished) {
    $('big').textContent = '0:00';
    $('cap').textContent = t('done');
    arc(0);
  } else {
    $('big').textContent = state.limitMin ? fmt(state.limitMin * 60000) : '0:00';
    $('cap').textContent = t('stateOff');
    arc(0);
  }
}

function render() {
  renderControls();
  renderStatus();
  clearInterval(ticker);
  if (state.on) ticker = setInterval(renderStatus, 500);
}

async function refresh(next) {
  state = next || (await send({ type: 'get' }));
  render();
}

$('go').addEventListener('click', async () => {
  if (state.on) return refresh(await send({ type: 'stop' }));
  refresh(await send({ type: 'start', level: state.level, limitMin: state.limitMin }));
});

$('durs').addEventListener('click', async (e) => {
  const b = e.target.closest('.dur');
  if (!b) return;
  const v = Number(b.dataset.min);
  const limitMin = v === -1 ? Math.max(1, Number($('customMin').value) || 90) : v;
  await refresh(await send({ type: 'patch', fields: { limitMin } }));
  if (v === -1) $('customMin').focus();
});

$('customMin').addEventListener('input', async () => {
  const input = $('customMin');
  const v = Math.min(1440, Math.max(1, Math.round(Number(input.value) || 0)));
  refresh(await send({ type: 'patch', fields: { limitMin: v } }));
});

$('levels').addEventListener('click', async (e) => {
  const b = e.target.closest('.lvl');
  if (!b) return;
  refresh(await send({ type: 'patch', fields: { level: b.dataset.level } }));
});

translate();
refresh();
