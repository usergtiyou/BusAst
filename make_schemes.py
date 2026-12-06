import os
import time
from playwright.sync_api import sync_playwright

os.makedirs("schemes", exist_ok=True)


routes = ["10", "12", "32", "15A", "315"]

with sync_playwright() as p:
    browser = p.chromium.launch(
        headless=False,
        args=["--disable-blink-features=AutomationControlled"]
    )
    context = browser.new_context(viewport={"width": 1700, "height": 950})
    page = context.new_page()

    for i, num in enumerate(routes):
        out_path = f"schemes/{num}.webp"
        
        if os.path.exists(out_path) and os.path.getsize(out_path) > 15000:
         print(f"[{i+1}/{len(routes)}] Пропускаю №{num} (уже готов)")
         continue

        url = f"https://2gis.kz/astana/search/Автобус%20{num}"
        print(f"[{i+1}/{len(routes)}] Делаю схему для маршрута №{num}...")
        try:
           
            page.goto(url, wait_until="commit", timeout=45000)
            time.sleep(4)

            museum_btn = page.get_by_text("Перейти на сайт")
            if museum_btn.count() > 0:
                museum_btn.click()
                time.sleep(3.5)

            if page.locator("iframe[src*='recaptcha']").count() > 0 or page.get_by_text("подозрительную активность").count() > 0:
                print("⚠️ Вылезла капча! Пройди её в окне браузера (ждём 15 сек)...")
                time.sleep(15)

            first_result = page.locator("a[href*='/route/']").first
            if first_result.count() > 0:
                first_result.click()
                time.sleep(3.5)

            
            page.mouse.move(1250, 480)
            for _ in range(3):
                page.mouse.wheel(0, 30)
                time.sleep(0.4)
            time.sleep(1.5)

            page.screenshot(
                path=out_path,
                type="webp",
                quality=85,
                clip={"x": 790, "y": 60, "width": 910, "height": 890}
            )
            print(f"✅ Готово: {out_path}")
            time.sleep(1.5)
        except Exception as e:
            print(f"❌ Ошибка на маршруте №{num}: {e}")

    browser.close()
print("Все схемы готовы!")
