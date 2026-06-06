import type { Product } from '../data/catalog';

const STORE_KEY = 'vectorstore:products:v1';

function textToVector(text: string, dim = 128) {
  const v = new Array<number>(dim).fill(0);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    v[i % dim] += (code % 97) / 97;
  }
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norm);
}

export function buildStore(products: Product[]) {
  try {
    const entries = products.map((p) => ({ id: p.id, vec: textToVector((p.name + ' ' + p.description).toLowerCase()) }));
    localStorage.setItem(STORE_KEY, JSON.stringify(entries));
    return entries;
  } catch (e) {
    return [] as { id: string; vec: number[] }[];
  }
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as { id: string; vec: number[] }[];
  } catch {
    return null;
  }
}

function dot(a: number[], b: number[]) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function query(queryText: string, products: Product[], topK = 8) {
  const store = loadStore() || buildStore(products);
  const qv = textToVector(queryText.toLowerCase(), store[0]?.vec.length || 128);
  const scored = store.map((e) => ({ id: e.id, score: dot(qv, e.vec) }));
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK).map((s) => products.find((p) => p.id === s.id)!).filter(Boolean) as Product[];
  return top;
}
