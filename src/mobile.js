// The first finger can be on a pedal and the second on the steering pad.
// Safari also recognises their changing distance as a page gesture, even
// when the game uses pointer capture. Reserve the gesture without stopping
// pointer delivery or ordinary one-finger taps/scrolling in the menus.
export function reserveGestures(driving) {
  const opts = { capture: true, passive: false };
  function stop(e) {
    if (e.cancelable) e.preventDefault();
  }
  function beforeTouch(e) {
    if (driving() || e.touches.length > 1) stop(e);
  }
  function endTouch(e) {
    if (driving()) stop(e);
  }
  for (const type of ['gesturestart', 'gesturechange', 'gestureend'])
    document.addEventListener(type, stop, opts);
  for (const type of ['touchstart', 'touchmove']) document.addEventListener(type, beforeTouch, opts);
  document.addEventListener('touchend', endTouch, opts);
  document.addEventListener(
    'dblclick',
    (e) => {
      if (driving()) stop(e);
    },
    opts,
  );
}
// Multi-touch does not reliably generate click events on secondary fingers.
// React to touch immediately. Keep click for mouse, keyboard and VoiceOver.
export function raceKey(el, action, driving) {
  let lastTouch = -Infinity;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || !driving()) return;
    lastTouch = performance.now();
    e.preventDefault();
    action();
  });
  el.addEventListener('click', (e) => {
    if (!driving()) return;
    if (
      e.detail &&
      (e.pointerType === 'touch' || (!e.pointerType && performance.now() - lastTouch < 750))
    )
      return;
    action();
  });
}
export function fitScreen(redraw) {
  const html = document.documentElement,
    viewport = window.visualViewport;
  let pending = 0,
    delayed = 0;
  function fit() {
    pending = 0;
    // Track the visible space when Safari shows/hides its bars or the keyboard.
    // A shrinking visual viewport caused by page magnification must not be
    // interpreted as a change in the game size.
    if (viewport && Math.abs(viewport.scale - 1) > 0.02) return;
    const h = Math.round(viewport?.height || window.innerHeight);
    if (h <= 0 || !Number.isFinite(h)) return;
    html.style.setProperty('--vh', h * 0.01 + 'px');
    const editing = document.activeElement?.id === 'name';
    html.classList.toggle('keyboard', editing && h < 300);
    html.style.setProperty('--screenTop', (editing ? Math.max(0, viewport?.offsetTop || 0) : 0) + 'px');
    redraw();
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(fit);
  }
  function settle() {
    schedule();
    clearTimeout(delayed);
    delayed = setTimeout(schedule, 350);
  }
  for (const t of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(t, settle);
  for (const t of [
    'fullscreenchange',
    'webkitfullscreenchange',
    'focusin',
    'focusout',
    'visibilitychange',
  ])
    document.addEventListener(t, settle);
  viewport?.addEventListener('resize', schedule);
  viewport?.addEventListener('scroll', schedule);
  fit();
}
export function setupFullscreen($, notify) {
  const standalone = matchMedia('(display-mode: standalone)');
  const immersive = matchMedia('(display-mode: fullscreen)');
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const homeApp = () => navigator.standalone === true || standalone.matches || immersive.matches;
  const inFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const modal = $('screenHelp'),
    controls = [$('full'), $('pauseFull')];
  let opener = null,
    check = 0;
  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  function guide() {
    if (inFull() || homeApp() || !modal.hidden) return;
    $('iosGuide').hidden = !apple;
    $('genericGuide').hidden = apple;
    $('useSite').hidden = location.protocol !== 'file:';
    modal.hidden = false;
    $('screenClose').focus({ preventScroll: true });
  }
  function update() {
    const active = inFull(),
      installed = homeApp() && !active;
    if (active || installed) {
      clearTimeout(check);
      close();
    }
    const label = active ? '退出全螢幕' : installed ? '全螢幕已開啟' : '全螢幕';
    for (const control of controls) {
      control.setAttribute('aria-label', label);
      control.title = label;
      control.querySelector('span').textContent = label;
      control
        .querySelector('use')
        .setAttribute('href', active ? '#i-exit' : installed ? '#i-check' : '#i-full');
      control.setAttribute('aria-pressed', String(active || installed));
    }
    document.body.classList.toggle('installed', installed);
  }
  async function toggle(e) {
    opener = e.currentTarget;
    clearTimeout(check);
    if (inFull()) {
      try {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        await exit.call(document);
        try {
          screen.orientation?.unlock?.();
        } catch {}
      } catch {
        notify('請用瀏覽器的退出全螢幕功能。');
      }
      update();
      return;
    }
    if (homeApp()) {
      notify('已從主畫面啟動，橫置螢幕即可遊玩。');
      return;
    }
    const el = document.documentElement;
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;
    if (!request || enabled === false) {
      guide();
      return;
    }
    try {
      // Call synchronously while we still have user activation.
      if (request === el.requestFullscreen) await request.call(el, { navigationUI: 'hide' });
      else await request.call(el);
      if (!inFull()) check = setTimeout(guide, 900);
      else {
        try {
          await screen.orientation?.lock?.('landscape');
        } catch {}
      }
      update();
    } catch {
      guide();
    }
  }
  for (const el of controls) el.addEventListener('click', toggle);
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, update);
  for (const t of ['fullscreenerror', 'webkitfullscreenerror']) document.addEventListener(t, guide);
  for (const mq of [standalone, immersive]) mq.addEventListener?.('change', update);
  window.addEventListener('pageshow', update);
  $('screenClose').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  window.addEventListener(
    'keydown',
    (e) => {
      if (modal.hidden) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        $('screenClose').focus();
      }
    },
    true,
  );
  update();
}
