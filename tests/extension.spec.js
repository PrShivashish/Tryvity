const { test, expect, chromium } = require("@playwright/test");
const path = require("node:path");

test("loads unpacked, limits automatic access and never saves the session key", async () => {
  const dir = path.resolve(__dirname,"..");
  const ctx = await chromium.launchPersistentContext("",{
    channel:"chromium",headless:true,
    args:["--disable-extensions-except="+dir,"--load-extension="+dir]
  });
  try {
    const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker",{timeout:10000});
    const id = new URL(worker.url()).hostname;
    await ctx.route(/^https?:/, route => route.abort());
    const page = await ctx.newPage();
    await page.goto("chrome-extension://"+id+"/popup.html");
    const hosts = await page.evaluate(()=>chrome.runtime.getManifest().content_scripts[0].matches);
    expect(hosts).not.toContain("*://*/*");
    const input = page.getByLabel("Your Gemini API key");
    await input.fill("fixture-only-not-a-real-key");
    expect(JSON.stringify(await page.evaluate(()=>chrome.storage.local.get(null)))).not.toContain("fixture-only");
    await page.reload();
    await expect(input).toHaveValue("");
    await page.locator("#photo-input").setInputFiles(path.join(dir,"icons/icon16.png"));
    await expect.poll(()=>page.evaluate(async()=>!!(await chrome.storage.local.get("userPhoto")).userPhoto)).toBe(true);
    page.on("dialog",d=>d.accept());
    await page.locator("#erase-btn").click();
    await expect.poll(()=>page.evaluate(async()=>!!(await chrome.storage.local.get("userPhoto")).userPhoto)).toBe(false);
  } finally { await ctx.close(); }
});
