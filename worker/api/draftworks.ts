const BASE='https://www.michealburford.com/api/v1/';
type Rec=Record<string,unknown>;
const object=(v:unknown):Rec=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Rec:{};
const number=(v:unknown):number|null=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
const date=(v:unknown):string|null=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
function days(rows:unknown){
  if(!Array.isArray(rows))return [];
  return rows.flatMap(row=>{const d=object(row),day=date(d.date??d.day),words=number(d.writtenWords??d.wordsAdded??d.addedWords??d.words);return day&&words!==null?[{date:day,words}]:[];}).sort((a,b)=>a.date.localeCompare(b.date)).slice(-42);
}
export async function publication(fetcher:typeof fetch=fetch){
  async function read(key:string){
    try{const r=await fetcher(BASE+key+'.json',{headers:{accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(8000)});
      if(!r.ok){console.warn('Draftworks resource HTTP failure',key,r.status);return null;}
      const d=object(await r.json());if(d.schemaVersion!==1){console.warn('Draftworks unsupported schema',key);return null;}return d;
    }catch(error){console.warn('Draftworks resource request failure',key,error instanceof Error?error.message:'Unknown error');return null;}
  }
  const [m,a,w]=await Promise.all(['metrics','activity','works'].map(read));
  const t=object(m?.totals);
  const activity=days(a?.days??a?.activity??m?.history);
  return {schemaVersion:1,
    metrics:m?{totals:{words:number(t.words??t.wordCount),pages:number(t.pages),documents:number(t.documents)},updatedAt:typeof m.updatedAt==='string'?m.updatedAt:null}:null,
    activity:a||m?{days:activity}:null,
    works:w?{works:(Array.isArray(w.works)?w.works:[]).flatMap(x=>{const title=object(x).title;return typeof title==='string'?[{title:title.slice(0,200)}]:[];}).slice(0,30)}:null
  };
}
