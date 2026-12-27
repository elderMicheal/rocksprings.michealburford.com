export interface Reading { revision:string; text:string; position:number; completed?:{revision:string;text:string}; reviewed?:string }
export interface Progress { last?:string; chapters:Record<string,Reading> }
export const key='rocksprings:reader:v1';
export function loadProgress():Progress {
  try { const p=JSON.parse(localStorage.getItem(key)||'null');
    if(p && p.chapters && typeof p.chapters==='object') return p;
  } catch { /* Storage may be unavailable. Reading still works. */ }
  return {chapters:{}};
}
export function saveProgress(p:Progress):boolean {
  try { localStorage.setItem(key,JSON.stringify(p)); return true; } catch { return false; }
}
