import {test,expect} from '@playwright/test';
test('cinematic opens the ledger, library and invitation gate',async({page,request},testInfo)=>{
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
  await portal.click();
  await expect(page.getByText('153,811',{exact:true})).toBeVisible({timeout:10000});
  await expect(page.locator('.ledger-bars i')).toHaveCount(1);
  await expect(page.locator('.collection button')).toHaveCount(10);
  await page.waitForTimeout(1800);
  const dimensions=await page.locator('#reader-body').evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight}));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.height+2);
  await page.screenshot({path:testInfo.outputPath('ledger.png')});
  await page.locator('#reader-next').click();
  await expect(page.locator('#reader-title')).toHaveText('The Library');
  await page.locator('.collection button').nth(4).click();
  await expect(page.locator('.collection button').nth(4)).toHaveAttribute('aria-pressed','true');
  await page.screenshot({path:testInfo.outputPath('library.png')});
  await page.locator('#reader-next').click();
  await expect(page.getByRole('link',{name:'Enter the Inner Circle'})).toHaveAttribute('href','/inner-circle');
  const gated=await request.get('/inner-circle');
  expect(gated.status()).toBe(503);
  expect(await gated.text()).toContain('Reader admission is not configured yet');
  expect(errors).toEqual([]);
});
