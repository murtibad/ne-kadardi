// Modules only the result screen needs load right after the first screen has painted instead of before it,
// so the menu appears sooner while the download still finishes long before a guess can be submitted.
// Importers read their exports from `R`; anything that renders a result goes through loadResultModules() first.
export const R = {};
let init = null;
let loading = null;

// Called once the modules exist, e.g. to wire their event handlers.
export function setResultInit(fn) {
  init = fn;
}

export function loadResultModules() {
  // Every leaf is listed, not only the entry points: share-ui -> share-model -> tax would be three round trips in a row.
  loading ??= Promise.all([
    import('./tax.js'),
    import('./count-up.js'),
    import('./confetti.js'),
    import('./tendency.js'),
    import('./chart-ui.js'),
    import('./share-model.js'),
    import('./share-ui.js'),
    import('./icon-preload.js'),
  ]).then((mods) => {
    Object.assign(R, ...mods);
    R.ready = true;
    init?.();
  }).catch((err) => {
    loading = null; // a failed fetch (offline blip) can be retried on the next guess
    throw err;
  });
  return loading;
}

// Starts the download right after the next frame (the menu or a linked question), not at idle: an idle callback
// can wait seconds on a slow phone while the player already types a guess.
export function prefetchResultModules() {
  const go = () => loadResultModules().catch(() => {});
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(go, 0));
  else setTimeout(go, 0);
}
