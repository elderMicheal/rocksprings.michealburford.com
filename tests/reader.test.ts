import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readerLibrary} from '../worker/api/reader.ts';
import {loadProgress,saveProgress,type Progress} from '../src/reader/progress.ts';

test('private reader JSON uses a server credential and never follows redirects',async()=>{
  assert.equal((await readerLibrary({})).status,503);
  const response=await readerLibrary({READER_GITHUB_TOKEN:'test'},async(url,options)=>{
    assert.ok(String(url).includes('ref=reader-library'));
    assert.equal(options?.redirect,'error');
    assert.equal((options?.headers as Record<string,string>).Authorization,'Bearer test');
    return Response.json({schemaVersion:1,works:[],documents:[]});
  });
  assert.equal(response.status,200);
  assert.equal(response.headers.get('cache-control'),'private, no-store');
  assert.equal((await readerLibrary({READER_GITHUB_TOKEN:'test'},async()=>Response.json({bad:true}))).status,503);
});
test('browser progress preserves the actual completed text and handles storage failure',()=>{
  let stored='';
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>stored,setItem:(_k:string,v:string)=>{stored=v;}}});
  const p:Progress={last:'one',chapters:{one:{revision:'new',text:'New prose',position:20,completed:{revision:'old',text:'Old prose'}}}};
  assert.equal(saveProgress(p),true);
  assert.deepEqual(loadProgress(),p);
  stored='broken';assert.deepEqual(loadProgress(),{chapters:{}});
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem:()=>{throw Error('full');}}});
  assert.equal(saveProgress(p),false);
});
