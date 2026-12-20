import { publication } from './api/draftworks.ts';
import { authorized, type AccessEnv } from './api/access.ts';
interface Env extends AccessEnv { ASSETS:{fetch(request:Request):Promise<Response>} }
function json(data:unknown,status=200){return Response.json(data,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});}
const secureHeaders={'content-type':'text/html; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"};
const page=(title:string,body:string,status=200)=>new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#141713;color:#e1d3b4;font:clamp(16px,2.5vw,22px) Georgia}main{padding:2rem;max-width:34rem;border:1px solid #827657}a{color:#e1d3b4}</style><main><h1>'+title+'</h1>'+body+'<p><a href="/">Return to Rock Springs</a></p></main></html>',{status,headers:secureHeaders});
export default {async fetch(request:Request,env:Env):Promise<Response>{
  const path=new URL(request.url).pathname;
  if(path==='/api/health')return json({ok:true,service:'rocksprings'});
  if(path==='/api/publication'){
    if(request.method!=='GET')return json({error:'Method not allowed'},405);
    const data=await publication();return json(data,data.metrics||data.activity||data.works?200:503);
  }
  if(path==='/inner-circle'||path.startsWith('/inner-circle/')){
    if(request.method!=='GET')return page('Method not allowed','',405);
    if(!env.ACCESS_TEAM_DOMAIN||!env.ACCESS_AUD)return page('The Inner Circle','<p>Reader admission is not configured yet.</p>',503);
    if(!await authorized(request,env))return page('The Inner Circle','<p>An invitation and verified email PIN are required.</p>',403);
    return page('Welcome to the Inner Circle','<p>Your invitation has been verified. The reading room is being prepared; no manuscript has been released yet.</p>');
  }
  if(path==='/api'||path.startsWith('/api/'))return json({error:'Not found'},404);
  return env.ASSETS.fetch(request);
}};
