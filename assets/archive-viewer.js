/* Local-only archive image viewer. Originals are never modified.
 * Preview files are display derivatives; the original remains the evidence file.
 */
function archiveImageURL(path, base = document.baseURI) {
  return new URL(path.split('/').map(encodeURIComponent).join('/'), base).href;
}
const ARCHIVE_ENTRIES = {
  birth319: {left: 1260, top: 1810},
  marriage293: {left: 1260, top: 910}
};
function createArchiveViewer(doc = document, ImageClass = Image, clock = window) {
  const $ = id => doc.getElementById(id);
  const dialog = $('archiveModal'), body = $('archiveModalBody');
  const status = $('archiveStatus'), retry = $('archiveRetry');
  const entry = $('archiveEntry'), fit = $('archiveFit'), zoom = $('archiveZoom');
  let active = null, shown = null, shownPath = null, serial = 0, timer = null;
  let failed = null, mode = 'fit', pending = null;

  function cancelPending() {
    serial++;
    if (timer !== null) clock.clearTimeout(timer);
    timer = null;
    if (pending) {
      pending.onload = pending.onerror = null;
      pending.removeAttribute('src');
      pending = null;
    }
  }
  function displayStatus(message, canRetry = false, problem = false) {
    status.textContent = message;
    status.classList.toggle('archive-error', problem);
    retry.hidden = !canRetry;
  }
  function layout(view, token) {
    mode = view;
    body.classList.toggle('zoomed', view !== 'fit');
    if (shown) shown.style.width = view === 'entry' ? '2400px' : '';
    fit.setAttribute('aria-pressed', String(view === 'fit'));
    zoom.setAttribute('aria-pressed', String(view === 'zoom'));
    entry.setAttribute('aria-pressed', String(view === 'entry'));
    body.scrollTop = body.scrollLeft = 0;
    if (view === 'entry' && shown && ARCHIVE_ENTRIES[active.id]) {
      const position = ARCHIVE_ENTRIES[active.id];
      clock.requestAnimationFrame(() => {
        if (serial !== token || !dialog.open || mode !== 'entry') return;
        body.scrollLeft = Math.max(0, position.left - Math.max(0, body.clientWidth - 750) / 2);
        body.scrollTop = position.top;
      });
    }
  }
  function load(view, path, fallback = null, force = false) {
    cancelPending();
    const token = serial, requested = active;
    failed = null;
    const preview = path === requested.preview;
    const valid = () => serial === token && active === requested && dialog.open;
    if (!force && shown && shownPath === path) {
      layout(view, token);
      displayStatus(preview ? 'Preview ready. Full resolution opens the original scan.' : 'Original image ready.');
      return;
    }
    // Keep a previously loaded preview visible while the full-size image loads.
    // Do not apply zoom until the requested image really exists.
    displayStatus(preview ? 'Loading image preview…' : 'Loading original image…');
    const img = new ImageClass();
    pending = img;
    img.id = 'archiveModalImage';
    img.alt = requested.title + ' — ' + requested.kind;
    img.decoding = 'async';
    img.loading = 'eager';
    let settled = false;
    function finish() {
      if (settled || !valid() || !img.naturalWidth) return;
      settled = true;
      pending = null;
      failed = null;
      if (timer !== null) clock.clearTimeout(timer);
      timer = null;
      shown = img;
      shownPath = path;
      body.replaceChildren(img);
      layout(view, token);
      displayStatus(preview ? 'Preview ready. Full resolution opens the original scan.' : 'Original image ready.');
    }
    function error() {
      if (settled || !valid()) return;
      settled = true;
      pending = null;
      failed = null;
      if (timer !== null) clock.clearTimeout(timer);
      timer = null;
      if (fallback && fallback !== path) {
        load(view, fallback);
        return;
      }
      failed = {view, path, fallback};
      displayStatus(shown ? 'The original could not load. The preview is still available. Retry or open the original file directly.' : 'This image could not load. Retry or open the original file directly.', true, true);
    }
    img.onload = finish;
    img.onerror = error;
    timer = clock.setTimeout(() => {
      if (!valid() || settled) return;
      failed = {view, path, fallback};
      displayStatus('Still loading — this scan may be large or the connection slow. You can retry or open the original directly.', true);
    }, 8000);
    const url = new URL(archiveImageURL(path, doc.baseURI));
    if (force && /^(https?):$/.test(url.protocol)) url.searchParams.set('_retry', Date.now()+'-'+token);
    img.src = url.href;
    if (img.complete) {
      if (img.naturalWidth) finish();
      else error();
    }
  }
  function open(record) {
    cancelPending();
    active = record;
    shown = shownPath = failed = null;
    body.replaceChildren();
    body.classList.remove('zoomed');
    $('archiveModalTitle').textContent = record.title;
    entry.hidden = !Object.hasOwn(ARCHIVE_ENTRIES, record.id);
    $('archiveOpenOriginal').href = archiveImageURL(record.image, doc.baseURI);
    $('archiveDownload').href = archiveImageURL(record.image, doc.baseURI);
    $('archiveDownload').download = record.image.split('/').pop();
    fit.setAttribute('aria-pressed', 'true');
    zoom.setAttribute('aria-pressed', 'false');
    entry.setAttribute('aria-pressed', 'false');
    if (!dialog.open) dialog.showModal();
    body.scrollTop = body.scrollLeft = 0;
    load('fit', record.preview || record.image, record.preview ? record.image : null);
  }
  fit.onclick = () => {
    if (active) load('fit', shownPath === active.image ? active.image : (active.preview || active.image), active.preview ? active.image : null);
  };
  zoom.onclick = () => { if (active) load('zoom', active.image); };
  entry.onclick = () => { if (active && Object.hasOwn(ARCHIVE_ENTRIES, active.id)) load('entry', active.image); };
  retry.onclick = () => { if (active && failed) load(failed.view, failed.path, failed.fallback, true); };
  $('archiveClose').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    if (dialog.open) return; // A delayed close event must not clear a reopened viewer.
    cancelPending();
    active = shown = shownPath = failed = null;
    body.replaceChildren();
  });
  return {open};
}
// Export the same controller for offline regression tests.
if (typeof module !== 'undefined' && module.exports) module.exports = {createArchiveViewer, archiveImageURL};
