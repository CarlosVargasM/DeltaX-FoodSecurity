"""Exercise synthetic records in the public deployment with an isolated browser."""
import sys

from playwright.sync_api import expect, sync_playwright


def verify(url):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 390, "height": 844})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        response = page.goto(url.rstrip('/') + '/demo.html')
        assert response and response.status == 200, response
        rows = page.locator("#rows tr")
        expect(rows).to_have_count(4)
        page.get_by_role("button", name="Territorio ficticio A", exact=True).click()
        expect(rows).to_have_count(2)
        expect(rows.nth(1).locator("td").nth(2)).to_have_text("1100")
        page.locator("#territory").select_option(label="Territorio ficticio B")
        expect(rows.nth(1).locator("td").nth(2)).to_have_text("750")
        link = page.locator("#share-territory").evaluate("(anchor) => anchor.href")
        assert "demo%3Aterritory-b" in link
        fresh = browser.new_page()
        fresh.goto(link)
        expect(fresh.locator("#rows tr")).to_have_count(2)
        expect(fresh.locator("#rows")).to_contain_text("750")
        fresh.close()
        expect(rows.nth(1).locator("td").nth(6)).to_have_text("—")
        page.locator("#compare-territory").select_option(label="Territorio ficticio A")
        page.locator("#period").select_option("2026-01")
        expect(rows).to_have_count(2)
        page.locator("#territory-search").fill("ficticio A")
        expect(page.locator("#territory-map path")).to_have_count(1)
        page.locator("#territory-search").fill("")
        for name in ("Piloto de verificación A", "Piloto de verificación B"):
            page.locator("#draw-territory").click()
            page.locator("#pilot-name").fill(name)
            for x, y in ((60, 40), (155, 40), (120, 100)):
                page.locator("#territory-map").click(position={"x": x, "y": y})
            page.locator("#pilot-form button[type=submit]").click()
            expect(page.locator("#territory-meta")).to_contain_text(name)
        expect(page.locator("#share-territory")).to_be_hidden()
        page.reload()
        expect(page.locator("#territory-meta")).to_contain_text("Piloto de verificación B")
        page.locator("#territory").select_option(label="Piloto de verificación A")
        expect(page.locator("#territory-meta")).to_contain_text("Piloto de verificación A")
        assert not errors, errors
        print("HTTP 200; registry, map, indicators, comparison and pilot recovery verified.")


if __name__ == "__main__":
    verify(sys.argv[1])
