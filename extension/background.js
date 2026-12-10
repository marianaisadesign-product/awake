// Awake — service worker. Owns the power request and the auto-release timer.
// The popup is only a view: it reads this state and sends commands.

const KEY = 'awake';
const DEFAULTS = { on: false, level: 'display', limitMin: 0, startedAt: 0, endsAt: 0 };

async function read() {
  const got = await chrome.storage.local.get(KEY);
  return Object.assign({}, DEFAULTS, got[KEY] || {});
}

async function save(state) {
  await chrome.storage.local.set({ [KEY]: state });
  return state;
}

function badgeText(state) {
  if (!state.on) return '';
  if (!state.endsAt) return 'ON';
  const min = Math.max(0, Math.round((state.endsAt - Date.now()) / 60000));
  return min >= 60 ? Math.round(min / 60) + 'h' : min + 'm';
}

async function paint(state) {
  const n = state.on ? 'on' : 'off';
  try {
    await chrome.action.setIcon({ path: {
      16: `icons/${n}-16.png`, 32: `icons/${n}-32.png`,
      48: `icons/${n}-48.png`, 128: `icons/${n}-128.png`
    }});
  } catch (e) {}
  await chrome.action.setBadgeBackgroundColor({ color: '#b36a00' });
  await chrome.action.setBadgeTextColor({ color: '#ffffff' }).catch(() => {});
  await chrome.action.setBadgeText({ text: badgeText(state) });
}

// Asserting the same level twice is harmless, so this is safe to call often.
function assertPower(state) {
  if (state.on) chrome.power.requestKeepAwake(state.level);
  else chrome.power.releaseKeepAwake();
}

async function schedule(state) {
  await chrome.alarms.clear('deadline');
  await chrome.alarms.clear('heartbeat');
  if (!state.on) return;
  // The worker gets suspended when idle; the heartbeat wakes it to re-assert
  // the request and to keep the badge countdown honest.
  chrome.alarms.create('heartbeat', { periodInMinutes: 1 });
  if (state.endsAt) chrome.alarms.create('deadline', { when: state.endsAt });
}

async function start({ level, limitMin }) {
  const now = Date.now();
  const state = await read();
  state.on = true;
  if (level) state.level = level;
  if (typeof limitMin === 'number') state.limitMin = limitMin;
  state.startedAt = now;
  state.endsAt = state.limitMin > 0 ? now + state.limitMin * 60000 : 0;
  await save(state);
  assertPower(state);
  await schedule(state);
  await paint(state);
  return state;
}

async function stop(finished) {
  const state = await read();
  state.on = false;
  state.startedAt = 0;
  state.endsAt = 0;
  state.finished = !!finished;
  await save(state);
  assertPower(state);
  await schedule(state);
  await paint(state);
  return state;
}

async function patch(fields) {
  const state = Object.assign(await read(), fields);
  // Changing the duration or the level mid-run restarts cleanly.
  if (state.on) return start({ level: state.level, limitMin: state.limitMin });
  state.finished = false;
  await save(state);
  return state;
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const state = await read();
  if (!state.on) return;
  if (state.endsAt && Date.now() >= state.endsAt - 1000) { await stop(true); return; }
  if (alarm.name === 'heartbeat') { assertPower(state); await paint(state); }
});

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    if (msg.type === 'get')   return reply(await read());
    if (msg.type === 'start') return reply(await start(msg));
    if (msg.type === 'stop')  return reply(await stop(false));
    if (msg.type === 'patch') return reply(await patch(msg.fields));
    reply(await read());
  })();
  return true; // keep the channel open for the async reply
});

// Never resurrect a keep-awake request across a browser restart: the user did
// not ask for their machine to stay up after they quit Chrome.
async function reset() {
  const state = await read();
  state.on = false; state.startedAt = 0; state.endsAt = 0; state.finished = false;
  await save(state);
  chrome.power.releaseKeepAwake();
  await schedule(state);
  await paint(state);
}
chrome.runtime.onStartup.addListener(reset);
chrome.runtime.onInstalled.addListener(reset);
