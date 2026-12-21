(function() {
  const MIN_RECONNECT_MS = 500;
  const MAX_RECONNECT_MS = 5000;
  const TOMBSTONE_AFTER_MS = 15000; // show the "paused" overlay after this long disconnected

  function nextReconnectDelay(current, max) {
    return Math.min(current * 2, max);
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { nextReconnectDelay, MIN_RECONNECT_MS, MAX_RECONNECT_MS, TOMBSTONE_AFTER_MS };
  }

  // Everything below is browser-only; bail out when loaded in Node (tests).
  if (typeof window === 'undefined') return;

  let ws = null;
  let eventQueue = [];
  let reconnectDelay = MIN_RECONNECT_MS;
  let reconnectTimer = null;
  let disconnectedSince = null;
  let everConnected = false;
  let tombstoneShown = false;
  let selectionFeedbackTimer = null;

  function websocketUrl() {
    const scheme = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
    return scheme + window.location.host + '/';
  }

  function reloadAfterRecovery() {
    const href = window.location.href;
    window.location.replace(href && href.indexOf('key=') !== -1 ? href : '/');
  }

  // Reflect connection state in the frame's status pill (absent on full-doc screens).
  function setStatus(state) {
    const el = document.querySelector('.status');
    if (!el) return;
    const map = {
      connecting:   ['Connecting…',   'var(--text-tertiary)'],
      connected:    ['Connected',     'var(--success)'],
      reconnecting: ['Reconnecting…', 'var(--warning)'],
      disconnected: ['Disconnected',  'var(--error)']
    };
    const [text, color] = map[state] || map.disconnected;
    el.textContent = text;
    el.style.setProperty('--status-color', color);
  }

  function showSelectionFeedback(delivered) {
    let el = document.getElementById('bs-selection-feedback');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bs-selection-feedback';
      el.setAttribute?.('role', 'status');
      el.setAttribute?.('aria-live', 'polite');
      el.style.cssText = 'position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);' +
        'z-index:9999;max-width:min(90vw,520px);padding:.65rem 1rem;border-radius:999px;' +
        'background:rgba(20,20,22,.94);color:#fff;font:500 .85rem system-ui,sans-serif;' +
        'box-shadow:0 8px 28px rgba(0,0,0,.25);text-align:center';
      if (document.body) document.body.appendChild(el);
    }
    el.style.display = 'block';
    el.textContent = delivered
      ? 'Selection sent. Return to your coding agent to continue.'
      : 'Selection queued while reconnecting. Keep the tab open.';
    if (selectionFeedbackTimer) clearTimeout(selectionFeedbackTimer);
    selectionFeedbackTimer = setTimeout(() => { el.style.display = 'none'; }, 5000);
  }

  // Self-styled so it works on framed and full-document screens alike.
  function showTombstone() {
    if (tombstoneShown) return;
    tombstoneShown = true;
    const el = document.createElement('div');
    el.id = 'bs-tombstone';
    el.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;' +
      'align-items:center;justify-content:center;padding:2rem;text-align:center;' +
      'background:rgba(20,20,22,0.92);color:#f5f5f7;font-family:system-ui,sans-serif';
    const inner = document.createElement('div');
    inner.style.cssText = 'max-width:480px';
    const h2 = document.createElement('h2');
    h2.style.cssText = 'margin:0 0 .5rem;font-weight:600';
    h2.textContent = 'Companion paused';
    inner.appendChild(h2);
    const p = document.createElement('p');
    p.style.cssText = 'margin:0;opacity:.85';
    p.textContent = 'This brainstorm companion has stopped. ' +
      'Ask your coding agent to bring it back — this page reconnects automatically.';
    inner.appendChild(p);
    el.appendChild(inner);
    if (document.body) document.body.appendChild(el);
  }

  function connect() {
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
    setStatus(everConnected ? 'reconnecting' : 'connecting');
    ws = new WebSocket(websocketUrl());

    ws.onopen = () => {
      const recovered = tombstoneShown;
      everConnected = true;
      disconnectedSince = null;
      reconnectDelay = MIN_RECONNECT_MS;
      tombstoneShown = false;
      setStatus('connected');
      eventQueue.forEach(e => ws.send(JSON.stringify(e)));
      eventQueue = [];
      // Recovered from a tombstoned outage (e.g. the server restarted on the same
      // port) — reload through the keyed bootstrap when possible so the cookie is
      // refreshed before the visible URL returns to bare /.
      if (recovered) reloadAfterRecovery();
    };

    ws.onmessage = (msg) => {
      let data;
      try { data = JSON.parse(msg.data); } catch (e) { return; }
      if (data.type === 'reload') window.location.reload();
    };

    ws.onclose = () => {
      ws = null;
      if (disconnectedSince === null) disconnectedSince = Date.now();
      if (Date.now() - disconnectedSince >= TOMBSTONE_AFTER_MS) {
        setStatus('disconnected');
        showTombstone();
      } else {
        setStatus('reconnecting');
      }
      reconnectTimer = setTimeout(connect, reconnectDelay);
      reconnectDelay = nextReconnectDelay(reconnectDelay, MAX_RECONNECT_MS);
    };

    // Let onclose own reconnection so we don't schedule it twice.
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }

  function sendEvent(event) {
    event.timestamp = Date.now();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(event));
      return true;
    } else {
      eventQueue.push(event);
      // Bound the queue so a long disconnect can't grow memory without limit;
      // dropping the oldest events is fine — they're user clicks, not state.
      if (eventQueue.length > 200) eventQueue.shift();
      return false;
    }
  }

  const NATIVE_CONTROLS = 'button, a, input, select, textarea';

  function isNativeControl(el) {
    return el.matches(NATIVE_CONTROLS);
  }

  function syncAriaPressed(el) {
    if (!isNativeControl(el) || el.tagName === 'BUTTON' || el.hasAttribute('aria-pressed')) {
      el.setAttribute('aria-pressed', String(el.classList.contains('selected')));
    }
  }

  document.querySelectorAll('[data-choice]').forEach((el) => {
    if (isNativeControl(el)) return;
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('aria-pressed')) syncAriaPressed(el);
  });

  // Capture clicks on choice elements
  document.addEventListener('click', (e) => {
    if (!e.target || typeof e.target.closest !== 'function') return;
    const target = e.target.closest('[data-choice]');
    if (!target) return;

    if (typeof window.toggleSelect === 'function') window.toggleSelect(target);
    const delivered = sendEvent({
      type: 'click',
      text: target.textContent.trim(),
      choice: target.dataset.choice,
      id: target.id || null
    });
    showSelectionFeedback(delivered);
  });

  // Activate non-native [data-choice] controls via Enter / Space
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const origin = e.target;
    if (!origin || typeof origin.closest !== 'function') return;
    if (origin.isContentEditable || origin.closest(NATIVE_CONTROLS)) return;
    const target = origin.closest('[data-choice]');
    if (!target || isNativeControl(target)) return;

    if (e.key === ' ') e.preventDefault();
    if (!e.repeat) target.click();
  });

  // Frame UI: selection tracking
  window.selectedChoice = null;

  window.toggleSelect = function(el) {
    const container = el.closest('.options') || el.closest('.cards');
    const multi = container && container.dataset.multiselect !== undefined;
    if (container && !multi) {
      container.querySelectorAll('.option, .card, [data-choice]').forEach(o => o.classList.remove('selected'));
    }
    if (multi) {
      el.classList.toggle('selected');
    } else {
      el.classList.add('selected');
    }
    if (container) container.querySelectorAll('[data-choice]').forEach(syncAriaPressed);
    syncAriaPressed(el);
    window.selectedChoice = el.dataset.choice;
  };

  // Expose API for explicit use
  window.brainstorm = {
    send: sendEvent,
    choice: (value, metadata = {}) => sendEvent({ type: 'choice', ...metadata, choice: value })
  };

  connect();
})();
