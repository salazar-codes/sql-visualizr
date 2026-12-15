/**
 * Base de práctica para una vista: crea una copia del set elegido donde se puede insertar,
 * cambiar y borrar sin tocar la base principal. Si el set cambia, crea otra y vuelve a avisar.
 *
 *   const stop = useSandbox(ctx, (sb) => render(sb));   // en el cleanup de la vista: stop()
 */
export function useSandbox({ store, createSandbox }, onReady) {
  let alive = true;
  let current = null;
  let ticket = 0;

  async function load() {
    const mine = ++ticket;
    const sb = await createSandbox(store.get().datasetId);
    if (!alive || mine !== ticket) { sb.close(); return; }
    current?.close();
    current = sb;
    onReady(sb);
  }

  const unsubscribe = store.subscribe((state, prev) => { if (state.datasetId !== prev.datasetId) load(); });
  load();
  return () => {
    alive = false;
    unsubscribe();
    current?.close();
  };
}
