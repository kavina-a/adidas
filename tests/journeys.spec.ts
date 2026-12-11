import { expect, test, type Page } from "@playwright/test";

const NUMBER = "94760796819";

async function addFromProductPage(page: Page, slug: string, size: string) {
  await page.goto(`/product/${slug}`);
  await page.getByRole("radio", { name: size, exact: true }).click();
  await page.getByRole("button", { name: /^Add to my list$/ }).click();
  await expect(page.getByText(/Added .* to your list/).first()).toBeVisible();
}

test("browse, filter, pick a size, add two items, send on WhatsApp", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByTestId("result-count")).toHaveText("14 items");

  // filter by category using the sheet
  await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByRole("button", { name: "Shoes", exact: true }).click();
  await page.getByRole("button", { name: /^Show \d+ items?$/ }).click();
  await expect(page).toHaveURL(/cat=shoes/);
  await expect(page.getByTestId("result-count")).toHaveText("7 items");

  // open a product from the grid
  await page.getByRole("link", { name: "Samba OG" }).first().click();
  await expect(page).toHaveURL(/\/product\/samba-og-cloud-white/);
  await expect(page.getByTestId("price")).toHaveText("Rs 24,500");
  await expect(page.getByTestId("retail-price")).toHaveText("Rs 30,000");

  // can't add without a size
  await expect(page.getByRole("button", { name: /Pick your size/ }).first()).toBeVisible();
  await page.getByRole("radio", { name: "UK 8", exact: true }).click();
  await page.getByRole("button", { name: /^Add to my list$/ }).click();

  await addFromProductPage(page, "superstar-white-black", "UK 7");

  await page.goto("/list");
  await expect(page.getByTestId("list-line")).toHaveCount(2);
  await expect(page.getByTestId("list-total")).toHaveText("Rs 49,400");
  await page.getByLabel("Your name (optional)").fill("Nimal");
  await page.getByLabel("Delivery town (optional)").fill("Kandy");

  const link = page.getByTestId("send-whatsapp");
  const href = (await link.getAttribute("href"))!;
  expect(href.startsWith(`https://wa.me/${NUMBER}?text=`)).toBe(true);
  expect(await link.getAttribute("target")).toBe("_blank");
  expect(await link.getAttribute("rel")).toContain("noopener");
  const message = decodeURIComponent(href.split("?text=")[1]);
  expect(message).toContain("1. Adidas Samba OG, Cloud White / Core Black (UK 8) x1");
  expect(message).toContain("2. Adidas Superstar, Cloud White / Core Black (UK 7) x1");
  expect(message).toContain("Total: Rs 49,400");
  expect(message).toContain("Name: Nimal");
  expect(message).toContain("Delivery town: Kandy");
  expect(message).toContain("/product/samba-og-cloud-white");

  // the list survives a reload (it lives on this device)
  await page.reload();
  await expect(page.getByTestId("list-line")).toHaveCount(2);

  // tapping send shows the "ready" sheet and keeps the list
  await link.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault())); // don't leave the page in the test
  await link.click();
  await expect(page.getByRole("dialog", { name: /message is ready/i })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByTestId("list-line")).toHaveCount(2);
});

test("sold and reserved items are flagged and left out of the message", async ({ page }) => {
  await page.goto("/shop");
  await page.evaluate(() => {
    localStorage.setItem(
      "resale:list:v1",
      JSON.stringify([
        { productId: "samba-og-cloud-white", size: "UK 8", qty: 1 },
        { productId: "handball-spezial-navy", size: "UK 8", qty: 1 },
        { productId: "samba-og-cloud-white", size: "UK 5", qty: 1 },
      ]),
    );
  });
  await page.goto("/list");
  await expect(page.getByTestId("list-line")).toHaveCount(1);
  await expect(page.getByTestId("stale-line")).toHaveCount(2);
  const message = decodeURIComponent((await page.getByTestId("send-whatsapp").getAttribute("href"))!.split("?text=")[1]);
  expect(message).toContain("Samba OG");
  expect(message).not.toContain("Handball");
});

test("compare three items and keep them after a reload", async ({ page }) => {
  await page.goto("/shop");
  for (const name of ["Samba OG", "Gazelle Indoor", "Superstar"]) {
    await page.getByRole("checkbox", { name: `Compare ${name}` }).check();
  }
  await page.reload();
  await expect(page.getByRole("link", { name: /^Compare \(3\)$/ })).toBeVisible();
  await page.getByRole("link", { name: /^Compare \(3\)$/ }).click();
  await expect(page).toHaveURL(/\/compare/);
  await expect(page.getByRole("columnheader")).toHaveCount(4); // label column + 3 products
  await expect(page.getByText("Best value").first()).toBeVisible();
  await page.getByLabel("Show differences only").check();
  await expect(page.getByRole("rowheader", { name: "Our price" })).toBeVisible();
});

test("a shared filtered URL opens the same view, sold items last", async ({ page }) => {
  await page.goto("/shop?cat=clothing&sort=price-asc&hideSold=1");
  await expect(page.getByTestId("result-count")).toHaveText("5 items");
  const first = page.locator("article :is(h2,h3)").first();
  await expect(first).toHaveText("Kids Essentials Tee");

  await page.goto("/shop?cat=shoes&sort=newest");
  const names = await page.locator("article :is(h2,h3)").allTextContents();
  expect(names.at(-1)).toBe("Handball Spezial");
});

test("search finds by colour and shows a helpful empty state", async ({ page }) => {
  await page.goto("/shop?q=navy");
  await expect(page.getByTestId("result-count")).toHaveText("2 items");
  await page.goto("/shop?q=zzzz");
  await expect(page.getByTestId("empty-state")).toBeVisible();
  await expect(page.getByRole("link", { name: /Tell me what you're looking for/ })).toHaveAttribute("href", /wa\.me\/94760796819/);
});

test("disclaimer and sold treatment", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("disclaimer")).toContainText("Independent reseller. Not affiliated with");
  await page.goto("/product/handball-spezial-navy");
  await expect(page.getByText("This one has sold")).toBeVisible();
  await expect(page.getByTestId("disclaimer")).toHaveCount(2); // on the product page and in the footer
  await expect(page.getByTestId("disclaimer").first()).toBeVisible();
});

test("no horizontal scroll on any main page", async ({ page }) => {
  for (const url of ["/", "/shop", "/product/samba-og-cloud-white", "/categories", "/list", "/faq", "/delivery-and-payment"]) {
    await page.goto(url);
    // body clips overflow, so check that no element pokes past the right edge of the screen
    const offenders = await page.evaluate(() => {
      const w = window.innerWidth;
      return [...document.querySelectorAll<HTMLElement>("main *, header *, footer *")]
        .filter((el) => {
          if (el.closest(".overflow-x-auto, .hide-scrollbar")) return false; // intentional horizontal scrollers
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > w + 1;
        })
        .slice(0, 3)
        .map((el) => `${el.tagName}.${String(el.className).slice(0, 50)}`);
    });
    expect(offenders, `${url} has elements past the right edge`).toEqual([]);
  }
});
