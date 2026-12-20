import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import markup from './generated/teaser.html?raw';
import './generated/teaser.css';
function App(){
  useEffect(()=>{void import('./generated/engine.js');},[]);
  return <div style={{display:'contents'}} dangerouslySetInnerHTML={{__html:markup}}/>;
}
createRoot(document.getElementById('root')!).render(<App/>);
