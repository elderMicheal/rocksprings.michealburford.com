export interface Publication {
  metrics: {totals:{words:number|null;pages:number|null;documents:number|null};updatedAt:string|null}|null;
  activity: {days:{date:string;words:number}[]}|null;
  works: {works:{title:string}[]}|null;
}
export async function loadPublication():Promise<Publication>{
  const response=await fetch('/api/publication',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error('Publication unavailable');
  const data=await response.json();
  if(data.schemaVersion!==1)throw new Error('Unsupported publication schema');
  return data;
}
