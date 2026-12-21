"""Capture the public Kesar demonstration with Chrome. Run only with free quota."""

import sys, json, subprocess, textwrap
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

dest = Path(".venv/take")
dest.mkdir(exist_ok=True)
script = [
    (
        "The problem",
        "I built StudySpark AI for my first solo hackathon. After a quiz, I want to know exactly what to study next.",
    ),
    (
        "My notes",
        "I start with a two-page PDF about a garden project. The file contains selectable text.",
    ),
    (
        "The source",
        "Here are the extracted notes. I can check the dates, tree counts and water measurements before saving.",
    ),
    (
        "Study guide",
        "Gemini selects passages from these notes. I can check the original wording as I read.",
    ),
    (
        "Evidence",
        "Each item in the guide has its own source. A unique match also gives me the page number.",
    ),
    (
        "Two languages",
        "I switch to Hindi and generate a separate guide. My original English notes stay intact.",
    ),
    (
        "A quick check",
        "What day did students measure the water levels? I can ask in Hindi.",
    ),
    (
        "Page 2",
        "The answer is Friday. I can check that against the English sentence on page two.",
    ),
    (
        "A missing fact",
        "The document never gives a budget. I ask anyway to see how the assistant handles missing evidence.",
    ),
    (
        "An honest answer",
        "The assistant says the answer is missing. There is no made-up amount or citation.",
    ),
    (
        "Active recall",
        "I choose a five-question quiz. I will deliberately miss one question to show the review process.",
    ),
    (
        "Question one",
        "I choose one incorrect answer. For the remaining four questions, I choose the answers supported by the PDF.",
    ),
    (
        "The quiz",
        "The quiz continues with questions drawn from the same notes. Each choice counts once.",
    ),
    (
        "Feedback",
        "Four out of five gives me 80 percent. I can compare my choice with the answer and its explanation.",
    ),
    (
        "My study plan",
        "Smart Revision puts the one missed concept on my plan. I can review the source before trying again.",
    ),
    (
        "One focused retry",
        "This retry covers just the missed concept. I answer it using the passage I reviewed.",
    ),
    (
        "Correction",
        "I got the retry right. A one-question result tells me about this mistake, not my entire subject.",
    ),
    (
        "After refresh",
        "I reload the page. The missed concept is cleared, and both attempts remain saved in this browser.",
    ),
    (
        "Reading the numbers",
        "Five correct answers out of six gives 83.33 percent accuracy. The average of the two attempt scores is 90 percent.",
    ),
    (
        "What I learned",
        "My biggest lesson was to make every answer easy to check. StudySpark connects one mistake to a source and a next step.",
    ),
]


def export():
    # Caption band sits outside the application viewport.
    out = subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pixel_format",
            "rgb24",
            "-video_size",
            "1440x810",
            "-framerate",
            "10",
            "-i",
            "-",
            "-an",
            "-c:v",
            "libx264",
            "-threads",
            "3",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "veryfast",
            "-crf",
            "16",
            "-movflags",
            "+faststart",
            "StudySpark-Demo.mp4",
        ],
        stdin=subprocess.PIPE,
    )
    font = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 25)
    bold = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 19)
    for i, (title, cap) in enumerate(script):
        files = sorted(dest.glob(f"{i:02}-*.png"))
        assert files, i
        for j, f in enumerate(files):
            frame = Image.new("RGB", (1440, 810), "#191637")
            frame.paste(Image.open(f), (0, 0))
            draw = ImageDraw.Draw(frame)
            draw.text((26, 739), f"{i+1:02} / 20", font=bold, fill="#bcaeff")
            draw.text((26, 764), title, font=bold, fill="white")
            draw.multiline_text(
                (262, 731),
                "\n".join(textwrap.wrap(cap, 86)),
                fill="white",
                font=font,
                spacing=4,
            )
            for k in range(80 - len(files) + 1 if j == len(files) - 1 else 1):
                draw.rectangle(
                    (0, 720, 1440 * (80 * i + j + k + 1) / 1600, 723), fill="#986cff"
                )
                out.stdin.write(frame.tobytes())
    out.stdin.close()
    assert out.wait() == 0


def capture(p):
    def click(act):
        p.locator(f'[data-do="{act}"]').first.click()

    def scene(n, scroll=0):
        print(n, script[n][0], flush=True)
        p.mouse.move(2, 2)
        if scroll:
            p.mouse.move(850, 450)
            p.mouse.wheel(0, scroll)
            p.mouse.move(2, 2)
        for j in range(6):
            p.screenshot(path=dest / f"{n:02}-{j}.png")
            p.wait_for_timeout(60)
        p.wait_for_timeout(300)
        p.screenshot(path=dest / f"{n:02}-6.png")
        if n in (0, 3, 5, 7, 9, 13, 14, 18, 19):
            p.keyboard.press("Control+Home")
            p.wait_for_timeout(400)
            p.screenshot(path=f"screenshots/release-{n:02}.png", full_page=True)
            p.set_viewport_size(dict(width=390, height=844))
            p.wait_for_timeout(400)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            p.screenshot(path=f"screenshots/release-mobile-{n:02}.png", full_page=True)
            p.set_viewport_size(dict(width=1440, height=720))
            p.wait_for_timeout(200)

    def call(act):
        for attempt in range(2):
            p.wait_for_timeout(5500)
            with p.expect_response(
                lambda r: r.request.method == "POST", timeout=65000
            ) as resp:
                click(act)
            result = resp.value
            p.wait_for_selector("body:not(.busy)")
            if result.ok:
                obj = result.json()
                print(act, json.dumps(obj, ensure_ascii=False), flush=True)
                return obj
            print("HTTP", result.status, flush=True)
            if result.status not in (500, 502, 503, 504) or result.headers.get(
                "retry-after"
            ):
                break
        raise RuntimeError(act)

    p.goto("https://studyspark-ai-y5dl.onrender.com/", timeout=150000)
    p.wait_for_selector(".hero", timeout=90000)
    assert p.inner_text(".badge") == "Gemini AI"
    scene(0)
    click("add")
    scene(1)
    with p.expect_response("**/pdf") as uploaded:
        p.set_input_files("#file", "Kesar.pdf")
    pages = uploaded.value.json()["pages"]
    assert len(pages) == 2 and "Friday" in pages[1] and "Mira" in pages[0]
    p.wait_for_selector("body:not(.busy)")
    assert "Friday" in p.input_value("#notes")
    scene(2)
    click("save")
    call("summary")
    scene(3, 290)
    p.locator("section details summary").nth(1).click()
    scene(4, 140)
    click("switch")
    call("summary")
    scene(5, 250)
    click("p4")
    p.fill("#question", "जल स्तर किस दिन मापा गया?")
    scene(6, 220)
    ans = call("ask")
    assert "शुक्रवार" in ans["answer"]
    p.locator(".response summary").click()
    assert "पृष्ठ 2" in p.inner_text(".response")
    scene(7, 440)
    click("switch")
    p.locator("#question").press_sequentially("What was the project budget?", delay=45)
    scene(8, 200)
    assert "source" not in call("ask")
    scene(9, 300)
    click("p3")
    scene(10)
    qs = call("quiz")["questions"]
    assert len(qs) == 5
    scene(11)
    for i, q in enumerate(qs):
        click("answer" + str((q["correct"] + (i == 0)) % 4))
        if i == 1:
            scene(12)
    assert "80%" in p.inner_text("#view")
    scene(13)
    click("p6")
    assert p.locator("details").count() == 1
    p.locator("summary").click()
    scene(14, 85)
    retry = call(p.locator("[data-do^=practice]").get_attribute("data-do"))["questions"]
    assert len(retry) == 1 and retry[0]["topic"] == qs[0]["topic"]
    scene(15)
    click("answer" + str(retry[0]["correct"]))
    scene(16)
    p.reload()
    p.wait_for_selector(".hero")
    click("p6")
    assert "No missed" in p.inner_text("#view")
    scene(17)
    click("p5")
    assert all(v in p.inner_text(".metrics") for v in ("80%", "83.33%", "90%", "5 / 6"))
    scene(18)
    click("theme")
    click("p0")
    scene(19)
    print("Capture passed", flush=True)


if __name__ == "__main__":
    if "--export" not in sys.argv:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chrome")
            capture(browser.new_page(viewport=dict(width=1440, height=720)))
            browser.close()
    export()
