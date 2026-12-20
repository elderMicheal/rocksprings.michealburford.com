import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir:'./tests/e2e',
  timeout:65000,
  workers:1,
  use:{baseURL:'http://127.0.0.1:8787',screenshot:'only-on-failure',trace:'retain-on-failure'},
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:900}}},
    {name:'mobile',use:{...devices['Pixel 7']}}
  ],
  webServer:{command:'npx wrangler dev --local --ip 127.0.0.1 --port 8787',url:'http://127.0.0.1:8787/api/health',timeout:60000,reuseExistingServer:false},
  reporter:'list'
});
