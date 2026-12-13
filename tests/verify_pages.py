"""Verify the published cooperative selector against the live master."""
import json
import sys
from urllib.request import urlopen
from playwright.sync_api import expect,sync_playwright
MASTER="https://raw.githubusercontent.com/CarlosVargasM/DeltaX-MRV/main/engine/DeltaX-Master-Cooperatives.json"
def verify(url):
    with urlopen(MASTER,timeout=30) as response:
        master=json.load(response)
    with urlopen(MASTER.replace("DeltaX-Master-Cooperatives.json","DeltaX-Master-Geometries.json"),timeout=30) as response:
        geometry=json.load(response)["cooperatives"]
    master=[{**r,"reference":geometry[r["id"]]["reference"]} for r in master]
    expected={r["id"]:r["name"] for r in master}
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel="chrome")
        page=browser.new_page(viewport={"width":390,"height":844})
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        response=page.goto(url.rstrip("/")+"/demo.html")
        assert response and response.status==200
        expect(page.locator("#territory option")).to_have_count(26,timeout=30000)
        actual=page.locator("#territory option").evaluate_all("(opts)=>Object.fromEntries(opts.filter(o=>o.value).map(o=>[JSON.parse(o.value)[0],o.textContent]))")
        assert actual==expected,actual
        expect(page.locator("#territory-map circle")).to_have_count(sum(bool(r.get("reference") and isinstance(r["reference"].get("lat"),(int,float)) and isinstance(r["reference"].get("lon"),(int,float))) for r in master))
        page.locator("#territory").select_option(label=expected["SV-05"])
        expect(page.locator("#territory-meta")).to_contain_text(expected["SV-05"])
        page.locator("#territory").select_option(label=expected["SV-06"])
        expect(page.locator("#territory-meta")).to_contain_text(expected["SV-06"])
        expect(page.locator("#rows tr")).to_have_count(0)
        expect(page.locator("#download")).to_be_disabled()
        assert not errors,errors
        print("HTTP 200; 25 canonical cooperatives; no fabricated observations.")
        browser.close()
if __name__=="__main__":
    verify(sys.argv[1])
