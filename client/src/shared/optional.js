export async function tryImport(id) {
  try {
    return await import(/* @vite-ignore */ id);
  } catch {
    return null;
  }
}

export function tryRequire(id) {
  try { return require(id); } catch { return null; }
}

export default { tryImport, tryRequire };