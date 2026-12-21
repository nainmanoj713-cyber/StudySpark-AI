"""Isolated migration, network, race and layout checks. No Gemini traffic."""

import threading, io
from playwright.sync_api import sync_playwright
from werkzeug.serving import make_server
from PIL import Image
import app

app.KEY = ""
server = make_server("127.0.0.1", 0, app.app, threaded=True)
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome")
    p = b.new_page(reduced_motion="reduce")
    p.set_default_timeout(6500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.wait_for_selector(".hero")

    def click(act):
        p.locator('[data-do="' + act + '"]').first.click()

    p.evaluate("""()=>{
 let sets=structuredClone(legacy);
 sets[0].summary={summary:"STALE",mode:"Gemini · Hindi"};
 sets[1].title="My edited sample";
 sets[2].notes+=" edited";
 sets.push({id:33,notes:"I wrote this note about the water cycle.",title:"Water Cycle"});
 localStorage.spark=JSON.stringify({sets,runs:[],lang:'Hindi'})
 }""")
    p.reload()
    p.wait_for_selector(".hero")
    assert p.evaluate("db.sets[0].title") == "प्रकाश संश्लेषण"
    assert p.evaluate("db.sets[1].title") == "My edited sample"
    assert p.evaluate("db.sets[2].notes.endsWith('edited')")
    assert p.evaluate("db.sets[3].title") == "Water Cycle"
    click("p2")
    assert "STALE" not in p.inner_text("#view")
    p.evaluate("localStorage.removeItem('spark')")
    p.reload()
    p.wait_for_selector(".hero")
    assert "Water Cycle" in p.inner_text("#view")
    click("switch")
    for title in ["प्रकाश संश्लेषण", "न्यूटन के गति के नियम", "जल चक्र"]:
        assert title in p.inner_text("#view")
    p.reload()
    p.wait_for_selector(".hero")
    assert p.locator("html").get_attribute("lang") == "hi"
    click("switch")
    click("p2")
    for error, hindi in [
        ("Gemini quota reached. Try again later.", "उपयोग सीमा"),
        ("Too many requests. Please wait a minute.", "एक मिनट"),
    ]:
        p.route(
            "**/study/summary",
            lambda route: route.fulfill(status=429, json={"error": error}),
        )
        for message in (error, hindi):
            click("summary")
            p.locator("#toast").filter(has_text=message).wait_for()
            assert p.locator("[data-do=summary]").is_enabled()
            click("switch")
        p.unroute("**/study/summary")
    print("PASS 429 messages and recovery in both languages", flush=True)
    p.route("**/study/summary", lambda route: route.abort("internetdisconnected"))
    click("summary")
    p.get_by_text("Connection lost.", exact=False).wait_for()
    p.unroute("**/study/summary")
    p.evaluate("""()=>{
 const original=window.fetch;
 window.delayed=[];
 window.fetch=(url,init)=>new Promise(resolve=>delayed.push(()=>resolve(new Response(JSON.stringify({summary:'STALE',concepts:['x'],revision:['x']})))));
 }""")
    for mode in ["material", "switch"]:
        click("summary")
        assert p.locator("[data-do=summary]").is_disabled()
        if mode == "material":
            p.select_option("#material", "1")
        else:
            click("switch")
        p.evaluate("delayed.shift()()")
        p.wait_for_timeout(150)
        assert not p.locator("#view li").count() and "STALE" not in p.inner_text(
            "#view"
        )
        assert p.evaluate("!pending && !cached()")
    print(
        "PASS legacy, personal edits, storage, network, duplicate prevention and both stale-response cases",
        flush=True,
    )
    p.reload()
    p.wait_for_selector(".hero")
    sheet = Image.new("RGB", (1320, 900), "#dedeea")
    for i, width in enumerate([320, 375, 390, 768, 1024, 1440]):
        p.set_viewport_size(dict(width=width, height=900))
        for lang in ["hi", "en"]:
            assert p.locator("html").get_attribute("lang") == lang
            for page in range(8):
                if width <= 1020:
                    click("menu")
                p.locator("aside [data-do=p" + str(page) + "]").click()
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                    width,
                    page,
                    lang,
                )
                if page == 0:
                    if width == 390:
                        p.screenshot(
                            path=f"screenshots/mobile-{lang}.png", full_page=True
                        )
                    if lang == "hi":
                        img = Image.open(io.BytesIO(p.screenshot()))
                        img.thumbnail((440, 448))
                        sheet.paste(img, (i % 3 * 440, i // 3 * 450))
            click("theme")
            click("switch")
        print("PASS", width, "Hindi/light English/dark", flush=True)
    sheet.save("preview.png")
    assert not errors, errors
    assert p.evaluate("""()=>{
      const s={id:123}, label="Project Start Date";
      db.runs=[{id:123,topics:[[label,true],["project  start date ",false],["Mango trees",true],["Lemon trees",true]]},
      {id:124,topics:[[label,false]]}];
      if(weak(s).length!==3 || missesFor(s,"PROJECT START DATE")!==1) return false;
      db.runs.push({id:123,topics:[["project start date ",false],["Mango trees",false]]});
      return weak(s).join()==="Lemon trees" && topicKey("C++")!==topicKey("C") && topicKey("mW")!==topicKey("MW");
    }""")
    print("PASS distinct concepts, variants, note isolation and retry")
    p.evaluate("localStorage.spark='broken-test-value'")
    p.reload()
    p.wait_for_selector(".hero")
    click("switch")
    assert p.evaluate("localStorage.spark") == "broken-test-value"
    print("PASS unreadable local history left untouched")
    b.close()
