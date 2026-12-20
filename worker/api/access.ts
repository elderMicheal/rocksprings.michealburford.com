export interface AccessEnv { ACCESS_TEAM_DOMAIN?:string; ACCESS_AUD?:string }
const decode=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const json=(s:string)=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function authorized(request:Request,env:AccessEnv,fetcher:typeof fetch=fetch):Promise<boolean>{
  const team=env.ACCESS_TEAM_DOMAIN,aud=env.ACCESS_AUD;
  if(!team||!aud||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(team))return false;
  const token=request.headers.get('Cf-Access-Jwt-Assertion');
  if(!token||token.length>16384)return false;
  try{
    const parts=token.split('.');if(parts.length!==3)return false;
    const [head,body,sig]=parts,h=json(head),c=json(body),now=Date.now()/1000;
    if(h.alg!=='RS256'||typeof h.kid!=='string'||c.iss!==team||!Array.isArray(c.aud)||!c.aud.includes(aud)||
      typeof c.exp!=='number'||c.exp<=now||typeof c.iat!=='number'||c.iat>now+60||
      (c.nbf!==undefined&&(typeof c.nbf!=='number'||c.nbf>now))||typeof c.email!=='string'||!c.email.includes('@'))return false;
    const response=await fetcher(team+'/cdn-cgi/access/certs',{redirect:'manual',signal:AbortSignal.timeout(5000)});
    if(!response.ok)return false;
    const jwks=await response.json() as {keys?:Array<JsonWebKey & {kid?:string}>};
    const jwk=jwks.keys?.find(k=>k.kid===h.kid&&k.kty==='RSA');if(!jwk)return false;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,new Uint8Array(decode(sig)),new TextEncoder().encode(head+'.'+body));
  }catch{return false;}
}
