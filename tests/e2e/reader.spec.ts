import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test('reader retains local completion and compares an updated chapter',async({page})=>{
  let text='First paragraph with *emphasis*.\n\n***\n\nFinal paragraph.';
  let revision='first';
  // Fixture admission only in this test; production Worker remains fail-closed.
  await page.route('**/inner-circle',route=>route.fulfill({contentType:'text/html',body:readFileSync('dist/index.html','utf8')}));
  await page.route('**/inner-circle/library.json',route=>route.fulfill({json:{
    schemaVersion:1,updatedAt:'2026-12-26T12:00:00Z',works:[{id:'w',title:'Test volume',documentIds:['one','two']}],
    documents:[{id:'one',title:'Chapter 1',workId:'w',text,revision,status:'draft'},
      {id:'two',title:'Chapter 2',workId:'w',text:'Next chapter.',revision:'two',status:'draft'}],
  }}));
  await page.goto('/inner-circle');
  await page.getByRole('button',{name:'Test volume',exact:true}).click();
  await page.getByRole('button',{name:'Chapter 1',exact:true}).click();
  await expect(page.locator('.chapter-prose em')).toHaveText('emphasis');
  await expect(page.locator('.chapter-prose hr')).toHaveCount(1);
  await page.getByRole('button',{name:'Mark chapter complete'}).click();
  await page.reload();
  await page.getByRole('button',{name:'Continue reading'}).click();
  await expect(page.getByRole('heading',{name:'Chapter 1',exact:true})).toBeVisible();
  text='First paragraph with *emphasis*.\n\n***\n\nChanged final paragraph.';revision='second';
  await page.reload();
  await page.getByRole('button',{name:'Continue reading'}).click();
  await page.getByRole('button',{name:'Show changes'}).click();
  await expect(page.locator('.comparison ins').filter({hasText:'Changed'})).toBeVisible();
  await page.getByRole('button',{name:'Mark changes reviewed'}).click();
  await page.getByRole('button',{name:'Next chapter'}).click();
  await expect(page.getByRole('heading',{name:'Chapter 2',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
