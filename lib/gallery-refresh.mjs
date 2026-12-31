// The server ranks cards per five-minute period. Poll on minute boundaries so
// the new order arrives promptly, even on pages opened just before a change.
const PERIOD = 60_000;
const TIMEOUT = 15_000;

export function watchGallery(win, { home, initial, renderedAt, onData, onError }) {
  const doc = win.document;
  let pending, timer, stopped = false;
  function cancel() {
    if (!pending) return;
    win.clearTimeout(pending.timeout);
    pending.controller.abort();
    pending = undefined;
  }
  async function refresh() {
    if (stopped || pending || doc.visibilityState !== 'visible') return;
    const controller = new AbortController();
    const timeout = win.setTimeout(() => {
      cancel();
      onError();
    }, TIMEOUT);
    pending = { controller, timeout };
    try {
      const result = await win.fetch(home ? '/api/gallery?view=home' : '/api/gallery', {
        signal: controller.signal, cache: 'no-store'
      });
      if (!result.ok) throw new Error('Gallery unavailable');
      const next = await result.json();
      if (!next?.settings || !Array.isArray(next.profiles) ||
          next.profiles.some(card => typeof card?._id !== 'string' || typeof card.title !== 'string')) {
        throw new Error('Invalid gallery');
      }
      if (!controller.signal.aborted) onData(next);
    } catch {
      if (!controller.signal.aborted) onError();
    } finally {
      win.clearTimeout(timeout);
      if (pending?.controller === controller) pending = undefined;
    }
  }
  function schedule() {
    win.clearTimeout(timer);
    if (stopped || doc.visibilityState !== 'visible') return;
    timer = win.setTimeout(() => {
      void refresh();
      schedule();
    }, PERIOD - (win.Date.now() % PERIOD));
  }
  function visibility() {
    if (doc.visibilityState === 'visible') void refresh();
    else cancel();
    schedule();
  }
  function restore(event) {
    if (event.persisted) visibility();
  }
  if (!initial || Math.floor(renderedAt / PERIOD) < Math.floor(win.Date.now() / PERIOD)) void refresh();
  schedule();
  doc.addEventListener('visibilitychange', visibility);
  win.addEventListener('pageshow', restore);
  win.addEventListener('online', refresh);
  return () => {
    stopped = true;
    cancel();
    win.clearTimeout(timer);
    doc.removeEventListener('visibilitychange', visibility);
    win.removeEventListener('pageshow', restore);
    win.removeEventListener('online', refresh);
  };
}
