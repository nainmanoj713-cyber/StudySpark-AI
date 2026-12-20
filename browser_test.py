from playwright.sync_api import sync_playwright
import io
from reportlab.pdfgen.canvas import Canvas
from threading import Thread
from werkzeug.serving import make_server
import app

app.KEY = ""
server = make_server("127.0.0.1", 0, app.app, threaded=True)
Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", headless=True)
    p = b.new_page(viewport={"width": 1440, "height": 980})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(4500)
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.wait_for_selector(".hero")
    assert p.locator(".badge").inner_text() == "Demo mode"

    def click(action):
        p.locator('[data-do="' + action + '"]').first.click()

    def snap(name):
        p.wait_for_timeout(400)
        p.screenshot(path="screenshots/" + name + ".png", full_page=True)

    snap("dashboard")
    click("p2")
    click("summary")
    p.wait_for_selector("li")
    click("p3")
    click("quiz")
    p.wait_for_selector(".option")
    snap("quiz")
    for i in range(5):
        idx = p.evaluate("quiz[answers.length].correct")
        click("answer" + str((idx + int(i == 0)) % 4))
    assert "80%" in p.inner_text("#view")
    snap("results")
    click("p6")
    click("practice0")
    p.wait_for_selector(".option")
    click("answer" + str(p.evaluate("quiz[0].correct")))
    click("p6")
    assert "No missed" in p.inner_text("#view")
    click("p4")
    p.fill("#question", "What is chlorophyll?")
    click("ask")
    p.get_by_text("Chlorophyll absorbs", exact=False).first.wait_for()
    click("p7")
    p.select_option("#language", "Hindi")
    click("p3")
    p.select_option("#material", "2")
    click("quiz")
    p.wait_for_selector(".option")
    assert "रिक्त" in p.inner_text("#view")
    click("p0")
    click("add")
    stream = io.BytesIO()
    c = Canvas(stream)
    c.drawString(10, 500, "This document contains a test sentence for StudySpark.")
    c.save()
    p.set_input_files(
        "#file",
        dict(name="sample.pdf", mimeType="application/pdf", buffer=stream.getvalue()),
    )
    p.wait_for_selector("body:not(.busy) #notes")
    assert "document" in p.input_value("#notes")
    p.fill("#title", "<img src=x onerror=alert(1)>")
    click("save")
    click("p1")
    assert p.locator(".row").count() == 4
    assert p.evaluate("db.runs.length") == 2
    assert not p.locator("#view img").count()
    p.reload()
    p.wait_for_selector(".hero")
    assert "onerror" in p.inner_text("#view")
    p.evaluate("localStorage.clear()")
    p.reload()
    p.wait_for_selector(".hero")
    p.set_viewport_size({"width": 390, "height": 844})
    snap("mobile")
    for width in [320, 390, 768]:
        p.set_viewport_size({"width": width, "height": 844})
        for i in range(8):
            click("menu")
            p.locator("aside [data-do=p" + str(i) + "]").click()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                width,
                i,
            )
    click("theme")
    assert p.locator("body.dark").count()
    assert not errors, errors
    print("Browser checks passed")
    b.close()
