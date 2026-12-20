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
