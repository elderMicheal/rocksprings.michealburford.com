import {test,expect,type Locator} from '@playwright/test';
test('cinematic opens the ledger, library and invitation gate',async({page,request},testInfo)=>{
  // The original cinematic continuously moves its controls. Test a real pointer
  // event at a hit-tested position instead of waiting for a stationary box.
  async function interact(target:Locator){
    await expect(target).toBeVisible();
    await expect(target).toBeEnabled();
    let point:{x:number;y:number}|null=null;
    await expect.poll(async()=>{
      point=await target.evaluate(el=>{
        const r=el.getBoundingClientRect();
        const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
        const hit=document.elementFromPoint(x,y);
        return hit&&el.contains(hit)?{x,y}:null;
      });
      return point!==null;
    },{timeout:8000,message:'Moving control must have a hittable center'}).toBe(true);
    if(!point)throw new Error('Unable to hit moving control');
    const {x,y}=point;
    if(testInfo.project.use.hasTouch)await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
  }
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/publication',r=>r.fulfill({json:{
    schemaVersion:1,metrics:{totals:{words:153811,pages:371,documents:45},updatedAt:'2026-12-19'},
    activity:{days:[{date:'2026-12-19',words:2200}]},works:{works:[]}
  }}));
  await page.goto('/');
  await expect(page.locator('#scene')).toBeVisible();
  const portal=page.locator('.ritual-panel');
  await expect(portal).toBeEnabled({timeout:40000});
  await page.screenshot({path:testInfo.outputPath('open-book.png')});
  await interact(portal);
  await expect(page.getByText('153,811',{exact:true})).toBeVisible({timeout:10000});
  await expect(page.locator('.ledger-bars i')).toHaveCount(1);
  await expect(page.locator('.collection button')).toHaveCount(10);
  await page.waitForTimeout(1800);
  const dimensions=await page.locator('#reader-body').evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight}));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.height+2);
  await page.screenshot({path:testInfo.outputPath('ledger.png')});
  await interact(page.locator('#reader-next'));
  await expect(page.locator('#reader-title')).toHaveText('The Library');
  await interact(page.locator('.collection button').nth(4));
  await expect(page.locator('.collection button').nth(4)).toHaveAttribute('aria-pressed','true');
  await page.screenshot({path:testInfo.outputPath('library.png')});
  await interact(page.locator('#reader-next'));
  await expect(page.getByRole('link',{name:'Enter the Inner Circle'})).toHaveAttribute('href','/inner-circle');
  const gated=await request.get('/inner-circle');
  expect(gated.status()).toBe(503);
  expect(await gated.text()).toContain('Reader admission is not configured yet');
  expect(errors).toEqual([]);
});

test('release acceptance: ledger consumes live public Draftworks through the Worker',async({page,request},testInfo)=>{
  // Release-only upstream check. Regular regression tests remain deterministic.
  test.skip(testInfo.project.name!=='desktop'||process.env.GITHUB_REF_NAME!=='release/teaser-20261219','Live upstream check is specific to this release acceptance.');
  const response=await request.get('/api/publication',{timeout:20000});
  if(response.status()!==200){
    // Distinguish an upstream HTTP redirect or rejection from a Worker-runtime failure.
    for(const host of ['www.michealburford.com','michealburford.com']){
      for(const resource of ['metrics','activity','works']){
        const url='https://'+host+'/api/v1/'+resource+'.json';
        try{
          const probe=await request.get(url,{timeout:10000,maxRedirects:0,headers:{accept:'application/json'}});
          const h=probe.headers();
          let redirect='';
          if(h.location){const target=new URL(h.location,url);redirect=target.origin+target.pathname;}
          console.log('Draftworks upstream probe',JSON.stringify({host,resource,status:probe.status(),type:h['content-type'],redirect}));
        }catch(error){console.log('Draftworks upstream probe failed',host,resource,String(error).split('\n')[0]);}
      }
    }
  }
  expect(response.status()).toBe(200);
  const data=await response.json();
  expect(data.schemaVersion).toBe(1);
  expect(data.metrics).not.toBeNull();
  expect(data.activity).not.toBeNull();
  expect(data.works).not.toBeNull();
  for(const key of ['words','pages','documents']){
    expect(typeof data.metrics.totals[key]).toBe('number');
    expect(data.metrics.totals[key]).toBeGreaterThan(0);
  }
  expect(Array.isArray(data.activity.days)).toBe(true);
  expect(data.activity.days.length).toBeGreaterThan(0);
  expect(Array.isArray(data.works.works)).toBe(true);
  console.log('Live Draftworks aggregate:',JSON.stringify({totals:data.metrics.totals,updatedAt:data.metrics.updatedAt,recordedDays:data.activity.days.length,publicWorks:data.works.works.length}));
  // No response interception: the browser uses the real same-origin Worker API.
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const portal=page.locator('.ritual-panel');
  await expect(portal).toBeEnabled({timeout:40000});
  const publicationResponse=page.waitForResponse(r=>r.url().endsWith('/api/publication')&&r.request().method()==='GET');
  await portal.click();
  const live=await publicationResponse;
  expect(live.status()).toBe(200);
  const shown=await live.json();
  await expect(page.getByText(shown.metrics.totals.words.toLocaleString('en-US'),{exact:true})).toBeVisible({timeout:10000});
  await expect(page.getByText(/Live Draftworks/)).toBeVisible();
  expect(await page.locator('.ledger-bars i').count()).toBe(shown.activity.days.length);
  await page.screenshot({path:testInfo.outputPath('live-ledger.png')});
});
