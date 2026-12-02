/* Saves everything in this browser: IndexedDB (room for photos), localStorage as a fallback. */
window.Store = (() => {
  const DB = 'wish-grimoire';
  const ST = 'kv';
  let dbp = null;

  function open() {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        if (!('indexedDB' in window)) return rej(new Error('no IndexedDB'));
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(ST);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    }
    return dbp;
  }

  function tx(mode, fn) {
    return open().then((db) => new Promise((res, rej) => {
      const t = db.transaction(ST, mode);
      const req = fn(t.objectStore(ST));
      t.oncomplete = () => res(req.result);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    }));
  }

  return {
    get: (k) => tx('readonly', (s) => s.get(k)).catch(() => {
      const v = localStorage.getItem('wg:' + k);
      return v ? JSON.parse(v) : undefined;
    }),
    set: (k, v) => tx('readwrite', (s) => s.put(v, k)).catch(() => {
      localStorage.setItem('wg:' + k, JSON.stringify(v));
    }),
  };
})();
