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
    p = b.new_page(viewport={"width": 1440, "height": 980}, device_scale_factor=1.5)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(16000)
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    p.wait_for_selector(".hero")
    assert p.locator(".badge").inner_text() == "Demo mode"

    def click(action):
        p.locator('[data-do="' + action + '"]').first.click()

    def snap(name):
        p.mouse.move(1, 1)
        p.wait_for_timeout(400)
        p.screenshot(path="screenshots/" + name + ".png", full_page=True)

    snap("dashboard")
    p.locator(".card").first.click()
    p.locator("summary").first.click()
    assert "Stomata" in p.locator("blockquote").first.inner_text()
    click("summary")
    p.wait_for_selector("li")
    snap("summary")
    p.locator("#view [data-do=p3]").click()
    p.select_option("#difficulty", "Hard")
    click("quiz")
    p.wait_for_selector(".option")
    snap("quiz")
    for i in range(5):
        idx = p.evaluate("quiz[answers.length].correct")
        click("answer" + str((idx + int(i == 0)) % 4))
    assert "80%" in p.inner_text("#view")
    snap("results")
    click("p6")
    p.locator("summary").first.click()
    assert p.locator("blockquote").first.inner_text() in p.evaluate("set.notes")
    snap("revision")
    click("practice0")
    p.wait_for_selector(".option")
    click("answer" + str(p.evaluate("quiz[0].correct")))
    click("p6")
    assert "No missed" in p.inner_text("#view")
    click("p5")
    assert "90%" in p.inner_text("#view")
    click("theme")
    snap("analytics-dark")
    click("theme")
    click("p4")
    p.fill("#question", "What is chlorophyll?")
    click("ask")
    p.locator(".response").filter(has_text="Chlorophyll absorbs").wait_for()
    snap("assistant")
    p.fill("#question", "Dinosaurs?")
    p.press("#question", "Enter")
    p.get_by_text("No matching passage", exact=False).wait_for()
    click("p7")
    p.select_option("#language", "Hindi")
    click("p3")
    p.select_option("#material", "2")
    click("quiz")
    p.wait_for_selector(".option")
    assert "रिक्त" in p.inner_text("#view")
    snap("hindi")
    click("switch")
    click("p0")
    click("add")
    mixed = io.BytesIO()
    pdf = Canvas(mixed)
    pdf.drawString(10, 500, "A readable page before a page with no text.")
    pdf.showPage()
    pdf.showPage()
    pdf.save()
    p.set_input_files(
        "#file",
        dict(name="mixed.pdf", mimeType="application/pdf", buffer=mixed.getvalue()),
    )
    p.locator("#scanNotice").filter(has_text="pages 2").wait_for()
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
    assert p.locator("#scanNotice").is_hidden()
    p.fill("#title", "<img src=x onerror=alert(1)>")
    click("save")
    click("p1")
    assert p.locator(".row").count() == 4
    assert p.evaluate("db.runs.length") == 2
    assert not p.locator("#view img").count()
    p.reload()
    p.wait_for_selector(".hero")
    assert "onerror" in p.inner_text("#view")
    click("pdf")
    p.set_input_files(
        "#file", dict(name="broken.pdf", mimeType="application/pdf", buffer=b"not pdf")
    )
    p.get_by_text("Invalid PDF header.", exact=True).wait_for()
    click("close")
    click("add")
    p.fill("#title", "Biology")
    p.fill(
        "#notes",
        "A leaf contains chlorophyll and exchanges gases with the surrounding air.",
    )
    click("save")
    click("p1")
    p.locator(".row").first.click()
    p.fill("#title", "Edited")
    click("summarize")
    p.wait_for_selector("li")
    click("p1")
    p.locator(".row").first.click()
    p.once("dialog", lambda d: d.accept())
    click("remove")
    assert "Edited" not in p.inner_text("#view")
    click("p7")
    p.once("dialog", lambda d: d.accept())
    click("clear")
    p.wait_for_selector(".hero")
    assert "onerror" not in p.inner_text("#view")
    p.evaluate("localStorage.clear()")
    p.reload()
    p.wait_for_selector(".hero")
    p.set_viewport_size({"width": 390, "height": 844})
    snap("mobile")
    p.locator(".card").nth(1).click()
    p.select_option("#count", "1")
    click("quiz")
    p.wait_for_selector(".option")
    click("answer0")
    p.get_by_text("Quiz results", exact=False).wait_for()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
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
    p.emulate_media(reduced_motion="reduce")
    assert (
        p.locator("#view").evaluate("el=>getComputedStyle(el).animationName") == "none"
    )
    p.set_viewport_size({"width": 1280, "height": 850})
    app.KEY = "mock"

    def mock_generate(instruction, payload):
        source = payload["notes"].split(".")[0]
        if "MCQs" in instruction:
            return {
                "questions": [
                    dict(
                        question="What do plants convert?",
                        options=["Sunlight", "Rain", "Salt", "Soil"],
                        correct=0,
                        topic="Energy",
                        source=source,
                        explanation="Plants convert sunlight.",
                    )
                ]
            }
        if payload["action"] == "summary":
            fact = dict(source=source, text=source)
            return dict(overview=fact, concepts=[fact], revision=[fact])
        return dict(answer="Sunlight", source=source)

    app.generate = mock_generate
    app.calls.clear()
    p.reload()
    p.wait_for_selector(".hero")
    click("p4")
    p.fill("#question", "What do plants convert?")
    click("ask")
    p.locator(".response summary").click()
    assert "Plants use" in p.locator(".response blockquote").inner_text()
    click("p2")
    click("summary")
    p.get_by_text("View source passage").first.click()
    click("p3")
    p.select_option("#count", "1")
    click("quiz")
    click("answer0")
    p.get_by_text("View source passage").first.click()
    assert "100%" in p.inner_text("#view")
    assert not errors, errors
    print("Browser checks passed")
    b.close()
