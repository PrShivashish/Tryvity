const {test, expect} = require("@playwright/test");
const path = require("node:path");
const {pathToFileURL} = require("node:url");

test.beforeEach(async ({page}) => {
  await page.route(/^https?:/, route => route.abort());
  await page.addInitScript(() => {
    const local = {
      get(keys, cb) {
        const data = JSON.parse(localStorage.getItem("storage") || "{}");
        if (cb) cb(data);
        return Promise.resolve(data);
      },
      set(change, cb) {
        localStorage.setItem("storage", JSON.stringify({...JSON.parse(localStorage.getItem("storage")||"{}"), ...change}));
        cb?.();
      },
      async remove(keys, cb) {
        const data = await this.get();
        for (const key of keys) delete data[key];
        localStorage.setItem("storage", JSON.stringify(data));
        cb?.();
      }
    };
    window.chrome = window.chrome || {};
    Object.assign(window.chrome,{runtime:{},storage:{local},action:{setBadgeText(){}}});
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,"../popup.html")).href);
});

test("rejects renamed non-images before storage", async ({page}) => {
  let notice="";
  page.on("dialog", async dialog => { notice=dialog.message(); await dialog.accept(); });
  await page.locator("#photo-input").setInputFiles({name:"bad.png",mimeType:"image/png",buffer:Buffer.from("invalid")});
  await expect.poll(()=>notice).toContain("valid image");
  expect(await page.evaluate(()=>localStorage.getItem("storage"))).toBeNull();
});

test("save photo and erase all try-on data without touching other preferences", async ({page}) => {
  await page.locator("#photo-input").setInputFiles(path.join(__dirname,"../icons/icon16.png"));
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("storage"))).toContain("userPhoto");
  await page.evaluate(()=>chrome.storage.local.set({tryOnHistory:["sample"],lastResult:"sample",other:true}));
  page.once("dialog",dialog=>dialog.accept());
  await page.locator("#erase-btn").click();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("storage"))).toBe('{"other":true}');
});
