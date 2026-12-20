import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publication} from '../worker/api/draftworks.ts';
import {authorized} from '../worker/api/access.ts';
import worker from '../worker/index.ts';
import {readFileSync,existsSync} from 'node:fs';
const env={ASSETS:{fetch:async()=>new Response('static')}};
test('health, unknown API, and unconfigured admission are routed safely',async()=>{
  const req=(p:string)=>new Request('https://example.test'+p);
  assert.deepEqual(await (await worker.fetch(req('/api/health'),env)).json(),{ok:true,service:'rocksprings'});
  assert.equal((await worker.fetch(req('/api/private'),env)).status,404);
  assert.equal((await worker.fetch(req('/inner-circle'),env)).status,503);
  assert.equal((await worker.fetch(req('/inner-circle/private'),env)).status,503);
  assert.equal((await worker.fetch(req('/inner-circle'),{...env,ACCESS_TEAM_DOMAIN:'https://example.cloudflareaccess.com',ACCESS_AUD:'test'})).status,403);
});
test('public Draftworks adapter projects approved metadata and written activity',async()=>{
  const responses:Record<string,unknown>={
    'metrics.json':{schemaVersion:1,totals:{words:153811,pages:371,documents:45,private:'no'},secret:'no'},
    'activity.json':{schemaVersion:1,days:[{date:'2026-12-19',writtenWords:2200,netWords:-8,private:'no'}]},
    'works.json':{schemaVersion:1,works:[]}};
  const fake=async(input:RequestInfo|URL,init?:RequestInit)=>{assert.equal(init?.redirect,'manual');return Response.json(responses[String(input).split('/').pop()!]);};
  const result=await publication(fake as typeof fetch);
  assert.deepEqual(result.metrics?.totals,{words:153811,pages:371,documents:45});
  assert.deepEqual(result.activity?.days,[{date:'2026-12-19',words:2200}]);
  assert.deepEqual(result.works,{works:[]});
  const unavailable=await publication(async()=>new Response('',{status:503}));
  assert.equal(unavailable.metrics,null);assert.equal(unavailable.activity,null);
  const redirected=await publication(async()=>new Response('',{status:301,headers:{location:'https://example.test/redirect'}}));
  assert.equal(redirected.metrics,null);assert.equal(redirected.activity,null);assert.equal(redirected.works,null);
});
test('Access verifies signed, scoped, unexpired tokens and rejects forgery',async()=>{
  const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
  const jwk=await crypto.subtle.exportKey('jwk',pair.publicKey);
  const team='https://example.cloudflareaccess.com',aud='test-audience';
  const base={iss:team,aud:[aud],email:'reader@example.test',iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+300};
  const encode=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');
  async function token(claims:unknown){const payload=encode({alg:'RS256',kid:'test-key'})+'.'+encode(claims);return payload+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(payload))).toString('base64url');}
  const request=(value:string)=>new Request('https://example.test/inner-circle',{headers:{'Cf-Access-Jwt-Assertion':value}});
  const fetcher=async(_input:RequestInfo|URL,init?:RequestInit)=>{assert.equal(init?.redirect,'manual');return Response.json({keys:[{...jwk,kid:'test-key'}]});};
  const configuration={ACCESS_TEAM_DOMAIN:team,ACCESS_AUD:aud};
  const good=await token(base);
  assert.equal(await authorized(request(good),configuration,fetcher),true);
  assert.equal(await authorized(request(await token({...base,aud:['other']})),configuration,fetcher),false);
  assert.equal(await authorized(request(await token({...base,exp:1})),configuration,fetcher),false);
  assert.equal(await authorized(request(good.replace(/\.[^.]+$/,'.AAAA')),configuration,fetcher),false);
  assert.equal(await authorized(request(good),{},fetcher),false);
  assert.equal(await authorized(request(good),configuration,async()=>new Response('',{status:302,headers:{location:'https://example.test/redirect'}})),false);
});
test('generated visual package resolves local assets and excludes prototype placeholders',()=>{
  const engine=readFileSync('src/generated/engine.js','utf8'),html=readFileSync('src/generated/teaser.html','utf8'),css=readFileSync('src/generated/teaser.css','utf8');
  for(const match of (engine+html+css).matchAll(/\/cinematic\/[a-f0-9]+\.(png|webp)/g))assert.ok(existsSync('generated-public'+match[0]));
  assert.ok(!engine.includes('79,640'));assert.ok(!engine.includes('https://www.michealburford.com'));
  assert.ok(engine.includes('href="/inner-circle"'));assert.ok(html.includes('id="scene"'));
});
