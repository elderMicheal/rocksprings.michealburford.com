import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import markup from './generated/teaser.html?raw';
function App(){
  useEffect(()=>{void import('./generated/teaser.css');void import('./generated/engine.js');},[]);
  return <div style={{display:'contents'}} dangerouslySetInnerHTML={{__html:markup}}/>;
}
const root=createRoot(document.getElementById('root')!);
if(location.pathname.startsWith('/inner-circle')) {
  void import('./reader/Reader').then(({Reader})=>root.render(<Reader/>));
} else root.render(<App/>);
