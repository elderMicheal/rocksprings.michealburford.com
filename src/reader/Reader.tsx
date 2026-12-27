import { useEffect, useRef, useState, type ReactNode } from 'react';
import { diffWordsWithSpace } from 'diff';
import { loadProgress, saveProgress, type Progress } from './progress';
import './reader.css';

type Chapter={id:string;title:string;workId:string;text:string;revision:string;status:string};
type Work={id:string;title:string;documentIds:string[]};
type Library={schemaVersion:number;updatedAt:string;works:Work[];documents:Chapter[]};

// Adapted from the previous PublicationReader's safe inline renderer.
function inline(markdown:string):ReactNode[] {
  return markdown.split(/(\*\*[^*]+\*\*|_[^_\n]+_|\*[^*\n]+\*)/g).filter(Boolean).map((token,i)=>
    token.startsWith('**')&&token.endsWith('**') ? <strong key={i}>{token.slice(2,-2)}</strong> :
    ((token.startsWith('_')&&token.endsWith('_'))||(token.startsWith('*')&&token.endsWith('*'))) ?
      <em key={i}>{token.slice(1,-1)}</em> : token);
}
function Prose({text}:{text:string}) {
  return <>{text.split(/\n\s*\n/).map((block,i)=> {
    if(/^\s*(?:\*{3,}|-{3,}|_{3,})\s*$/.test(block)) return <hr key={i}/>;
    const heading=block.match(/^#{1,6}\s+([^\n]+)$/);
    return heading ? <h3 key={i}>{inline(heading[1])}</h3> : <p key={i}>{inline(block)}</p>;
  })}</>;
}
export function Reader() {
  const [library,setLibrary]=useState<Library>();
  const [error,setError]=useState('');
  const [progress,setProgress]=useState<Progress>(loadProgress);
  const current=useRef(progress);
  const [selected,setSelected]=useState('');
  const [workId,setWorkId]=useState('');
  const [compare,setCompare]=useState(false);
  const [saved,setSaved]=useState(true);
  const [size,setSize]=useState(19);
  useEffect(()=> {
    const controller=new AbortController();
    fetch('/inner-circle/library.json',{cache:'no-store',signal:controller.signal}).then(async response=> {
      if(!response.ok) throw Error('The library is unavailable. Please retry.');
      const data=await response.json() as Library;
      if(data.schemaVersion!==1||!Array.isArray(data.documents)||!Array.isArray(data.works)) throw Error('Invalid reader library');
      setLibrary(data);
    }).catch(e=>{if(!controller.signal.aborted)setError(String(e.message));});
    return ()=>controller.abort();
  },[]);
  function persist(next:Progress) { current.current=next;setProgress(next);setSaved(saveProgress(next)); }
  const chapter=library?.documents.find(d=>d.id===selected);
  const work=library?.works.find(w=>w.id===(chapter?.workId||workId));
  const chapters=work?.documentIds.map(id=>library?.documents.find(d=>d.id===id)).filter((d):d is Chapter=>!!d)||[];
  function open(id:string) { setSelected(id);setCompare(false); }
  useEffect(()=> {
    if(!chapter)return;
    const old=current.current.chapters[chapter.id];
    const position=old?.revision===chapter.revision ? old.position : 0;
    const frame=requestAnimationFrame(()=>window.scrollTo(0,position));
    let timer:ReturnType<typeof setTimeout>;
    function save() {
      const p=current.current;
      persist({...p,last:chapter!.id,chapters:{...p.chapters,[chapter!.id]:{
        ...p.chapters[chapter!.id],revision:chapter!.revision,text:chapter!.text,position:window.scrollY,
      }}});
    }
    const scroll=()=>{clearTimeout(timer);timer=setTimeout(save,400);};
    window.addEventListener('scroll',scroll);window.addEventListener('pagehide',save);
    return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);save();window.removeEventListener('scroll',scroll);window.removeEventListener('pagehide',save);};
  },[chapter]);
  function complete() {
    if(!chapter)return;
    const p=current.current;
    persist({...p,last:chapter.id,chapters:{...p.chapters,[chapter.id]:{
      revision:chapter.revision,text:chapter.text,position:window.scrollY,
      completed:{revision:chapter.revision,text:chapter.text}, reviewed:chapter.revision,
    }}});
  }
  function acknowledge() {
    if(!chapter)return;
    const p=current.current;
    persist({...p,chapters:{...p.chapters,[chapter.id]:{...p.chapters[chapter.id],reviewed:chapter.revision}}});
    setCompare(false);
  }
  const completed=chapter&&progress.chapters[chapter.id]?.completed;
  const index=chapters.findIndex(d=>d.id===selected);
  return <main className="alpha-reader">
    <header><a href="/">Rock Springs</a><h1>The Inner Circle</h1>
      <p>Your reading progress stays in this browser.</p>
      {!saved&&<p role="alert">Progress could not be saved. Browser storage may be full or disabled. Keep this tab open.</p>}
    </header>
    {error&&<p role="alert">{error} <button onClick={()=>location.reload()}>Retry</button></p>}
    {!library&&!error&&<p role="status">Loading the reading library…</p>}
    {library&&<>
      <p>Writing updated {new Date(library.updatedAt).toLocaleString()} · <button onClick={()=>location.reload()}>Refresh library</button></p>
      <nav aria-label="Volumes">{library.works.map(w=><button key={w.id} onClick={()=>{setWorkId(w.id);setSelected('');setCompare(false);}}>{w.title}</button>)}</nav>
      {!library.works.length&&<p>No alpha chapters are available yet.</p>}
      {progress.last&&library.documents.some(d=>d.id===progress.last)&&!chapter&&<button onClick={()=>open(progress.last!)}>Continue reading</button>}
      {work&&<>
        <h2>{work.title}</h2>
        <details open={!chapter}><summary>Chapters</summary><ol className="chapter-list">{chapters.map(d=>{
          const p=progress.chapters[d.id]; const done=p?.completed;
          const updated=done&&done.revision!==d.revision&&p.reviewed!==d.revision;
          return <li key={d.id}><button onClick={()=>open(d.id)}>{d.title}</button> · {d.status||'Draft'} · {updated?'Read — updated since reading':done?'Read':p?'In progress':'Not started'}</li>;
        })}</ol></details>
      </>}
      {chapter&&<article className="chapter-reader">
        <header><h2>{chapter.title}</h2><label>Text size <input aria-label="Text size" type="range" min="16" max="28" value={size} onChange={e=>setSize(Number(e.target.value))}/></label></header>
        {completed&&completed.revision!==chapter.revision&&<aside>
          <p>This chapter changed since you completed it.</p>
          <button onClick={()=>setCompare(!compare)}>{compare?'Read current text':'Show changes'}</button>
          <button onClick={acknowledge}>Mark changes reviewed</button>
        </aside>}
        <div className="chapter-prose" style={{fontSize:size}}>{compare&&completed ? <>
          <p className="change-key">Removed text is struck through; added text is underlined.</p>
          <div className="comparison">{diffWordsWithSpace(completed.text,chapter.text,{maxEditLength:5000,timeout:1000})?.map((part,i)=>part.added?<ins key={i}>{part.value}</ins>:part.removed?<del key={i}>{part.value}</del>:<span key={i}>{part.value}</span>) || <><h3>Previously read</h3><Prose text={completed.text}/><h3>Current text</h3><Prose text={chapter.text}/></>}</div>
        </> : <Prose text={chapter.text}/>}</div>
        {!chapter.text.trim()&&<p>Text not yet available.</p>}
        <nav className="chapter-navigation" aria-label="Chapter navigation">
          <button disabled={index<=0} onClick={()=>open(chapters[index-1].id)}>Previous chapter</button>
          <button disabled={!chapter.text.trim()} onClick={complete}>Mark chapter complete</button>
          <button disabled={index<0||index===chapters.length-1} onClick={()=>open(chapters[index+1].id)}>Next chapter</button>
        </nav>
      </article>}
    </>}
  </main>;
}
