from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(__file__).resolve().parents[1] / "docs" / "screenshots"
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM_EXECUTABLE"),args=["--no-sandbox","--disable-dev-shm-usage"])
 page=browser.new_page(viewport={"width":1440,"height":1000},device_scale_factor=1)
 errors=[]; failures=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
 page.on("requestfailed",lambda req:failures.append(req.url))
 base=os.getenv("NOVACART_PREVIEW_URL","http://127.0.0.1:4173/")
 page.goto(base); page.get_by_text("Featured products").wait_for(); page.locator(".product").first.wait_for()
 page.screenshot(path=str(out/"01-storefront.png"))
 page.get_by_role("link",name="Explore collection").click()
 page.get_by_text("6 results").wait_for()
 page.screenshot(path=str(out/"02-catalogue.png"))
 page.get_by_label("Category").select_option("c1");page.get_by_text("2 results").wait_for()
 page.get_by_role("button",name="Reset filters").click();page.get_by_text("6 results").wait_for()
 page.get_by_role("link",name="Studio Wireless Headphones").click()
 page.get_by_role("heading",name="Studio Wireless Headphones").wait_for()
 page.get_by_role("button",name="Save to wishlist").click()
 page.get_by_role("button",name="Add to cart",exact=True).click()
 page.get_by_role("link",name="Cart 1").click()
 page.get_by_role("heading",name="Shopping cart").wait_for()
 page.locator(".toast").wait_for(state="hidden")
 page.screenshot(path=str(out/"03-shopping-cart.png"))
 page.get_by_role("link",name="Proceed to checkout").click()
 page.get_by_role("button",name="Enter shopper demo").click()
 page.get_by_role("button",name="Place demo order").wait_for()
 page.wait_for_timeout(250)
 assert page.get_by_role("button",name="Place demo order").is_enabled()
 page.locator(".toast").wait_for(state="hidden")
 page.screenshot(path=str(out/"04-checkout.png"))
 page.get_by_role("button",name="Place demo order").click()
 page.get_by_text("Demo order · No payment processed").wait_for()
 page.reload();page.get_by_text("Demo order · No payment processed").wait_for()
 page.get_by_role("link",name="View admin preview").click()
 page.get_by_role("button",name="Enter admin preview").click()
 page.get_by_role("heading",name="Store overview").wait_for()
 page.get_by_text("Non-cancelled order value",exact=True).wait_for()
 page.screenshot(path=str(out/"05-admin-analytics.png"))
 page.get_by_role("link",name="Products",exact=True).click()
 page.get_by_role("heading",name="Product management").wait_for()
 page.get_by_text("Studio Wireless Headphones").wait_for()
 page.screenshot(path=str(out/"06-admin-products.png"))
 # mobile desktop and tablet check actual page geometry
 for w,h in [(360,800),(390,844),(768,1024),(1024,768),(1440,900)]:
  page.set_viewport_size({"width":w,"height":h});page.goto(base);page.locator(".product").first.wait_for()
  assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),f"overflow at {w}"
  if w==390:page.screenshot(path=str(out/"07-mobile-home.png"),full_page=True)
  page.goto(base+"#/products");page.locator(".product").first.wait_for()
  assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"catalogue overflow at {w}"
 print("Browser flows verified: catalogue/category filtering, wishlist, cart, guest transfer, demo checkout, session reload, admin preview, products; five viewport widths.")
 print("Console/page errors:",errors,"failed requests:",failures)
 assert not errors and not failures
 browser.close()
