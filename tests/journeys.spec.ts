import { expect, test, type Page } from "@playwright/test";

const NUMBER = "94760796819";

async function addFromProductPage(page: Page, slug: string) {
  await page.goto(`/product/${slug}`);
  await page.getByRole("button", { name: /^Add to my list$/ }).click();
  await expect(page.getByText(/Added .* to your list/).first()).toBeVisible();
}

test("browse, filter, add two items, send on WhatsApp", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByTestId("result-count")).toHaveText("11 items");

  await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByRole("button", { name: "Shoes", exact: true }).click();
  await page.getByRole("button", { name: /^Show \d+ items?$/ }).click();
  await expect(page).toHaveURL(/cat=shoes/);
  await expect(page.getByTestId("result-count")).toHaveText("3 items");

  await page.getByRole("link", { name: /Supernova Comfortglide/ }).first().click();
  await expect(page).toHaveURL(/\/product\/supernova-comfortglide/);
  await expect(page.getByTestId("price")).toHaveText("Rs 25,000");
  await expect(page.getByTestId("original-links")).toBeVisible();
  await expect(page.getByRole("link", { name: /Check the original/ }).first()).toBeVisible();
  await expect(page.getByTestId("fb-listing")).toBeVisible();
  await expect(page.getByTestId("sl-comparisons")).toBeVisible();

  await page.getByRole("button", { name: /^Add to my list$/ }).click();

  await addFromProductPage(page, "tiro-league-duffel");

  await page.goto("/list");
  await expect(page.getByTestId("list-line")).toHaveCount(2);
  await expect(page.getByTestId("list-total")).toHaveText("Rs 37,500");
  await page.getByLabel("Your name (optional)").fill("Nimal");
  await page.getByLabel("Delivery town (optional)").fill("Kandy");

  const link = page.getByTestId("send-whatsapp");
  const href = (await link.getAttribute("href"))!;
  expect(href.startsWith(`https://wa.me/${NUMBER}?text=`)).toBe(true);
  expect(await link.getAttribute("target")).toBe("_blank");
  expect(await link.getAttribute("rel")).toContain("noopener");
  const message = decodeURIComponent(href.split("?text=")[1]);
  expect(message).toContain("Supernova Comfortglide");
  expect(message).toContain("Tiro League Duffel");
  expect(message).toContain("Total: Rs 37,500");
  expect(message).toContain("Name: Nimal");
  expect(message).toContain("Delivery town: Kandy");
  expect(message).toContain("/product/supernova-comfortglide");

  await page.reload();
  await expect(page.getByTestId("list-line")).toHaveCount(2);

  await link.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
  await link.click();
  await expect(page.getByRole("dialog", { name: /message is ready/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("list-line")).toHaveCount(2);
});

test("gaps in the data are shown honestly", async ({ page }) => {
  await page.goto("/product/ultrabounce-grey");
  await expect(page.getByTestId("price")).toHaveText("Rs 13,000");
  await expect(page.getByTestId("original-price")).toHaveCount(0);
  await expect(page.getByText("-58%")).toHaveCount(0);
  await expect(page.getByTestId("original-links").getByRole("link")).toHaveAttribute(
    "href",
    "https://www.azadea.com/lb/en/buy-adidas-outlet-ultrabounce-shoes-grey/A9_HP5773_ONE.html",
  );
  await expect(page.getByTestId("product-facts")).toContainText("HP5773");
  await expect(page.locator("img").first()).toBeVisible();

  await page.goto("/product/adizero-evo-sl");
  await expect(page.getByTestId("price")).toHaveText("Rs 37,000");
  await expect(page.getByTestId("negotiable")).toHaveText(/Negotiable/i);
  await expect(page.getByTestId("original-price")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Adizero Evo SL/i })).toBeVisible();
  await expect(page.getByRole("radio", { name: /UK 7 \/ US 7\.5/ })).toBeVisible();
  await expect(page.getByRole("radio", { name: /UK 10\.5 \/ US 11/ })).toBeVisible();
  await expect(page.getByTestId("original-links")).toBeVisible();
  await expect(page.locator("img").first()).toBeVisible();

  await page.goto("/product/stadium-3-stripes-tee");
  await expect(page.getByTestId("price")).toHaveText("Rs 7,000");
  await expect(page.getByTestId("bundle-price")).toHaveCount(0);
  await expect(page.getByTestId("product-facts")).toContainText("2");

  await page.goto("/product/run-it-tee-white-in0075");
  await expect(page.getByRole("heading", { name: /Run It Tee/i })).toBeVisible();
  await expect(page.getByTestId("price")).toHaveText("Rs 8,500");
  await expect(page.getByTestId("product-facts")).toContainText("IN0075");

  await page.goto("/product/aeroready-designed-to-move-sport-tee-white-gm5509");
  await expect(page.getByRole("heading", { name: /Designed to Move Sport Tee/i })).toBeVisible();
  await expect(page.getByTestId("price")).toHaveText("Rs 6,500");
  await expect(page.getByTestId("product-facts")).toContainText("GM5509");
});

test("compare three items and keep them after a reload", async ({ page }) => {
  await page.goto("/shop");
  for (const name of ["Supernova Comfortglide", "Tiro League Duffel", "Train Essentials Woven"]) {
    await page.getByRole("checkbox", { name: new RegExp(`Compare .*${name}`) }).check();
  }
  await page.reload();
  await expect(page.getByRole("link", { name: /^Compare \(3\)$/ })).toBeVisible();
  await page.getByRole("link", { name: /^Compare \(3\)$/ }).click();
  await expect(page).toHaveURL(/\/compare/);
  await expect(page.getByRole("columnheader")).toHaveCount(4);
  await page.getByLabel("Show differences only").check();
  await expect(page.getByRole("rowheader", { name: "Our price" })).toBeVisible();
});

test("a shared filtered URL opens the same view", async ({ page }) => {
  await page.goto("/shop?cat=clothing&sort=price-asc");
  await expect(page.getByTestId("result-count")).toHaveText("7 items");
  const first = page.locator("article :is(h2,h3)").first();
  await expect(first).toContainText(/AEROREADY|Stadium 3-Stripes|Tiro 23 League Shorts|Train Essentials/);
});

test("search finds by colour and shows a helpful empty state", async ({ page }) => {
  await page.goto("/shop?q=navy");
  await expect(page.getByTestId("result-count")).toHaveText("3 items");
  await page.goto("/shop?q=zzzz");
  await expect(page.getByTestId("empty-state")).toBeVisible();
  await expect(page.getByRole("link", { name: /Tell me what you're looking for/ })).toHaveAttribute("href", /wa\.me\/94760796819/);
});

test("disclaimer and eleven products on the home and shop grids", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("disclaimer")).toContainText("Independent reseller. Not affiliated with");
  await expect(page.getByText(/Comfort Flip Flop/i)).toHaveCount(0);
  await expect(page.getByText(/City Escape Shorts/i)).toHaveCount(0);
  await expect(page.locator("article").filter({ hasText: /Ultrabounce/ }).getByText("Rs 13,000")).toBeVisible();
  await expect(page.locator("article").filter({ hasText: /Ultrabounce/ }).getByText("-58%")).toHaveCount(0);
  await page.goto("/shop");
  await expect(page.locator("article :is(h2,h3)")).toHaveCount(11);
  await expect(page.getByText(/Comfort Flip Flop/i)).toHaveCount(0);
  await expect(page.getByText(/City Escape Shorts/i)).toHaveCount(0);
  await expect(page.locator("article").filter({ hasText: /Ultrabounce/ }).getByText("Rs 13,000")).toBeVisible();
  await expect(page.locator("article").filter({ hasText: /Adizero Evo SL/ }).getByText("Rs 37,000")).toBeVisible();
});

test("removed sold product slugs 404", async ({ page, request }) => {
  for (const slug of [
    "comfort-flip-flop",
    "city-escape-shorts-white-jf3348",
    "city-escape-shorts-black",
  ]) {
    const res = await request.get(`/product/${slug}`);
    expect(res.status(), slug).toBe(404);
    await page.goto(`/product/${slug}`);
    await expect(page.getByRole("heading", { name: /isn't here/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /back to the shop/i })).toBeVisible();
  }
});

test("home presents as a marketplace, not an adidas store", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("heading", { level: 1 });
  await expect(hero).toContainText(/good stuff/i);
  await expect(hero).toContainText(/low prices/i);
  await expect(hero).not.toContainText(/adidas/i);
  await expect(page).toHaveTitle(/The Marketplace/i);
  await expect(page).not.toHaveTitle(/adidas/i);
  await expect(page.getByRole("heading", { name: /three steps to buy/i })).toBeVisible();
  await expect(page.getByText(/why is it cheaper than adidas/i)).toHaveCount(0);
});

test("sales are final and no returns copy", async ({ page }) => {
  for (const url of ["/product/adizero-evo-sl", "/delivery-and-payment", "/faq", "/about", "/how-it-works"]) {
    await page.goto(url);
    await expect(page.getByText(/returns and exchanges/i)).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /^Returns$/ })).toHaveCount(0);
  }
  await page.goto("/delivery-and-payment");
  await expect(page.getByText("All sales final.")).toBeVisible();
});

test("retired production hosts return a plain 404, not a redirect", async ({ request }) => {
  const blocked = [
    "adidas-cyan-alpha.vercel.app",
    "kavina-marketplace.vercel.app",
    "adidas-kavinas-projects-3c07b95b.vercel.app",
    "adidas-git-main-kavinas-projects-3c07b95b.vercel.app",
  ];
  for (const host of blocked) {
    for (const path of ["/", "/shop", "/icons/icon-192.png"]) {
      const res = await request.get(path, { headers: { host }, maxRedirects: 0 });
      expect(res.status(), `${host} ${path}`).toBe(404);
      expect(res.headers()["location"]).toBeFalsy();
      expect(await res.text()).toMatch(/not found/i);
    }
  }
  expect((await request.get("/", { headers: { host: "localhost:3100" } })).status()).toBe(200);
  expect((await request.get("/", { headers: { host: "marketplace-lk.vercel.app" } })).status()).toBe(200);
  expect(
    (
      await request.get("/", {
        headers: { host: "adidas-git-cursor-block-old-hosts-88b5-kavinas-projects-3c07b95b.vercel.app" },
      })
    ).status(),
  ).toBe(200);
});

test("no horizontal scroll on any main page", async ({ page }) => {
  for (const url of ["/", "/shop", "/product/supernova-comfortglide", "/categories", "/list", "/faq", "/delivery-and-payment"]) {
    await page.goto(url);
    const offenders = await page.evaluate(() => {
      const w = window.innerWidth;
      return [...document.querySelectorAll<HTMLElement>("main *, header *, footer *")]
        .filter((el) => {
          if (el.closest(".overflow-x-auto, .hide-scrollbar")) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > w + 1;
        })
        .slice(0, 3)
        .map((el) => `${el.tagName}.${String(el.className).slice(0, 50)}`);
    });
    expect(offenders, `${url} has elements past the right edge`).toEqual([]);
  }
});
