"""Run locally with isolated fixtures. --live targets the existing Render app."""

import io, sys, re, time, json, threading, subprocess
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from playwright.sync_api import sync_playwright
from werkzeug.serving import make_server
import app

LIVE = "--live" in sys.argv
ANDROID = "--android" in sys.argv
if ANDROID:
    if not LIVE:
        raise SystemExit(
            "--android requires --live and a dedicated running Spark35 emulator"
        )

    def adb(*args):
        return subprocess.check_output(
            [
                str(Path(".venv/android/platform-tools/adb.exe").resolve()),
                "-s",
                "emulator-5576",
                *args,
            ],
            timeout=30,
        )

    if adb(
        "shell", "getprop", "ro.kernel.qemu"
    ).strip() != b"1" or b"Spark35" not in adb("emu", "avd", "name"):
        raise SystemExit("Expected Spark35 emulator on port 5576")
    print(
        "Android",
        adb("shell", "getprop", "ro.build.version.release").decode().strip(),
        flush=True,
    )
    print(adb("shell", "wm", "size").decode().strip(), flush=True)
    port = (
        adb("forward", "tcp:0", "localabstract:chrome_devtools_remote").decode().strip()
    )
    import atexit

    atexit.register(adb, "forward", "--remove", "tcp:" + port)

pages = [
    [
        "The Kesar garden project began on 12 April 2025.",
        "The team planted 37 mango trees and 14 lemon trees.",
        "The project leader was Mira.",
    ],
    [
        "The team used six blue water tanks.",
        "Each tank held 250 litres.",
        "Students measured water levels every Friday.",
    ],
]
facts = [
    (
        "How many mango trees were planted? Use digits.",
        "आम के कितने पेड़ लगाए गए? अंकों में लिखें।",
        "37",
        "37",
        0,
        1,
    ),
    (
        "How many lemon trees were planted? Use digits.",
        "नींबू के कितने पेड़ लगाए गए? अंकों में लिखें।",
        "14",
        "14",
        0,
        1,
    ),
    ("Who led the project?", "परियोजना की प्रमुख कौन थीं?", "Mira", "मीरा", 0, 2),
    (
        "On which weekday were water levels measured?",
        "जल स्तर किस दिन मापा गया?",
        "Friday",
        "शुक्रवार",
        1,
        2,
    ),
    (
        "How many water tanks were used? Use digits.",
        "पानी की कितनी टंकियाँ थीं? अंकों में लिखें।",
        "6",
        "6",
        1,
        0,
    ),
    (
        "How much did each tank hold in litres? Use digits.",
        "हर टंकी की क्षमता कितने लीटर थी? अंकों में लिखें।",
        "250",
        "250",
        1,
        1,
    ),
    (
        "What was the project budget?",
        "परियोजना का बजट कितना था?",
        None,
        None,
        None,
        None,
    ),
]
pdf = io.BytesIO()
c = Canvas(pdf, invariant=1)
for lines in pages:
    for i, line in enumerate(lines):
        c.drawString(42, 750 - i * 32, line)
    c.showPage()
c.save()
Path("Kesar.pdf").write_bytes(pdf.getvalue())


def fixture(instruction, payload):
    hi = int("Respond in Hindi" in instruction)
    if payload["action"] == "summary":

        def item(source, translation):
            return dict(source=source, text=translation if hi else source)

        return dict(
            overview=item(pages[0][2], "परियोजना की प्रमुख मीरा थीं।"),
            concepts=[item(pages[0][1], "टीम ने 37 आम और 14 नींबू के पेड़ लगाए।")],
            revision=[item(pages[1][2], "छात्रों ने हर शुक्रवार जल स्तर मापा।")],
        )
    if payload["action"] == "chat":
        for f in facts:
            if payload["questions"][-1] == f[hi] and f[2]:
                return dict(answer=f[2 + hi], source=pages[f[4]][f[5]])
        return dict(answer=None, source=None)
    qs = []
    if payload["focus"]:
        assert payload["questions"] == [facts[0][0]]
    for f in facts[:5]:
        topic = f[0].split("?")[0]
        if payload["focus"] and topic not in payload["focus"]:
            continue
        quote = pages[f[4]][f[5]]
        qs.append(
            dict(
                question="What was the mango tree count?" if payload["focus"] else f[0],
                options=[f[2], "X", "Y", "Z"],
                topic=topic,
                source=quote,
                explanation=quote,
                correct=0,
            )
        )
    return dict(questions=qs)


url = "https://studyspark-ai-y5dl.onrender.com/"
if not LIVE:
    if "--gemini" in sys.argv:
        assert app.KEY
    else:
        app.KEY = "fixture"
        app.generate = fixture
    server = make_server("127.0.0.1", 0, app.app, threaded=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"

with sync_playwright() as pw:
    real = LIVE or "--gemini" in sys.argv
    if ANDROID:
        b = pw.chromium.connect_over_cdp(
            "http://127.0.0.1:" + port, no_defaults=True, timeout=30000
        )
        p = next(
            page
            for page in b.contexts[0].pages
            if page.url.startswith(url)
            and page.evaluate("document.visibilityState === 'visible'")
        )
        if "--reset-emulator-test" in sys.argv:
            p.evaluate("localStorage.removeItem('spark')")
            p.reload(timeout=120000)
        print("Chrome", b.version, p.evaluate("navigator.userAgent"), flush=True)
        assert (
            "Android" in p.evaluate("navigator.userAgent")
            and p.evaluate("navigator.maxTouchPoints") > 0
        )
        widths = [p.evaluate("innerWidth")]
        android_cdp = p.context.new_cdp_session(p)
    else:
        b = pw.chromium.launch(channel="chrome")
        widths = [int(v) for v in sys.argv if v.isdigit()] or [1440, 320, 390, 768]
    for width in widths:
        if not LIVE:
            app.calls.clear()
        print("Width", width, flush=True)
        touch = "--touch" in sys.argv
        if not ANDROID:
            p = b.new_page(
                viewport=dict(width=width, height=844 if touch else 1000),
                device_scale_factor=2 if touch else 1.5,
                has_touch=touch,
                is_mobile=touch,
            )
        if "--slow" in sys.argv:
            cdp = p.context.new_cdp_session(p)
            cdp.send("Network.enable")
            cdp.send(
                "Network.emulateNetworkConditions",
                dict(
                    offline=False,
                    latency=350,
                    downloadThroughput=95000,
                    uploadThroughput=40000,
                ),
            )
        p.set_default_timeout(40000 if ANDROID else 15000)

        def press(control):
            if ANDROID:
                control.scroll_into_view_if_needed()
                p.wait_for_timeout(400)
                box = control.bounding_box()
                point = dict(
                    x=box["x"] + box["width"] / 2, y=box["y"] + box["height"] / 2
                )
                for event, points in [("touchStart", [point]), ("touchEnd", [])]:
                    android_cdp.send(
                        "Input.dispatchTouchEvent",
                        {"type": event, "touchPoints": points},
                    )
                p.wait_for_timeout(500)
            elif touch:
                control.tap()
            else:
                control.click()

        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))

        def click(act):
            if re.fullmatch("p[0-7]", act):
                if width <= 1020:
                    click("menu")
                control = p.locator(f"aside [data-do={act}]")
            else:
                control = p.locator(f'[data-do="{act}"]').first
            press(control)

        def shot(name):
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                width,
                name,
            )
            if ANDROID:
                if name in (
                    "English",
                    "Hindi",
                    "source",
                    "source-hi",
                    "unknown",
                    "unknown-hi",
                ):
                    p.evaluate("window.scrollTo(0,document.body.scrollHeight)")
                p.wait_for_timeout(700)
                Path("screenshots/android-" + name + ".png").write_bytes(
                    adb("exec-out", "screencap", "-p")
                )
            elif LIVE:
                p.mouse.move(1, 1)
                p.evaluate("window.scrollTo(0,0)")
                p.wait_for_timeout(350)
                prefix = "touch" if touch else "final"
                p.screenshot(
                    path=f"screenshots/{prefix}-{width}-" + name + ".png",
                    full_page=True,
                )

        def perform(action, retry_timeout=True):
            if real and action != "add":
                time.sleep(6)
            with p.expect_response(
                lambda r: r.request.method == "POST", timeout=65000
            ) as resp:
                if action == "add":
                    if ANDROID:
                        p.set_input_files(
                            "#file",
                            dict(
                                name="Kesar.pdf",
                                mimeType="application/pdf",
                                buffer=Path("Kesar.pdf").read_bytes(),
                            ),
                        )
                    else:
                        p.set_input_files("#file", "Kesar.pdf")
                else:
                    click(action)
            r = resp.value
            data = r.json()
            if (
                real
                and r.status in (500, 502, 503, 504)
                and retry_timeout
                and not r.headers.get("retry-after")
            ):
                print(r.status, "retry", action, data.get("error"), flush=True)
                p.wait_for_selector("body:not(.busy)")
                return perform(action, False)
            if r.status != 200:
                raise AssertionError((action, r.status, data.get("error")))
            p.wait_for_selector("body:not(.busy)")
            return data

        if not ANDROID:
            p.goto(url, timeout=120000)
        p.wait_for_selector(".hero")
        assert p.inner_text(".badge") == "Gemini AI"
        assert "Water Cycle" in p.inner_text("#view")
        click("switch")
        assert "जल चक्र" in p.inner_text("#view") and "Water Cycle" not in p.inner_text(
            "#view"
        )
        click("switch")
        assert "Water Cycle" in p.inner_text("#view") and "जल चक्र" not in p.inner_text(
            "#view"
        )
        shot("dashboard")
        if ANDROID:
            click("theme")
            assert p.locator("body.dark").count()
            shot("dark")
            click("theme")
            for screen in [1, 7, 0]:
                click("p" + str(screen))
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            print("PASS Android navigation and dark mode", flush=True)
        click("add")
        result = perform("add")
        assert result["pages"] == ["\n".join(lines) for lines in pages]
        click("save")
        print("PDF verified", flush=True)
        summaries = []
        for lang in ["English", "Hindi"]:
            assert not p.locator("#view li").count()
            a = perform("summary")
            summaries.append(a["summary"])
            print(lang, a, flush=True)
            assert (
                ("आ" in a["summary"] or re.search("[ऀ-ॿ]", a["summary"]))
                if lang == "Hindi"
                else re.search("[A-Za-z]", a["summary"])
            )
            for line in [a["summary"], *a["concepts"], *a["revision"]]:
                assert not re.search(r"irrigat|सिंचाई|सिंचन|संचयन", line, re.I), line
            shot(lang)
            click("switch")
        for s in summaries:
            assert s in p.inner_text("#view")
            click("switch")
        print("Cache switching passed", flush=True)
        if "--summaries-only" in sys.argv:
            print("PASS summaries", width, flush=True)
            p.close()
            continue
        click("p3")
        qs = perform("quiz")["questions"]
        assert len(qs) == 5
        for i, q in enumerate(qs):
            print(q["question"], q["options"][q["correct"]], q["source"], flush=True)
            click("answer" + str((q["correct"] + int(i == 0)) % 4))
        assert "80%" in p.inner_text("#view")
        shot("results")
        click("p6")
        assert p.locator("details").count() == 1
        assert qs[0]["topic"] in p.inner_text("#view")
        press(p.locator("summary"))
        shot("plan")
        retry = perform(p.locator("[data-do^=practice]").get_attribute("data-do"))[
            "questions"
        ]
        assert len(retry) == 1 and retry[0]["topic"] == qs[0]["topic"]
        print(
            "Retry",
            retry[0]["question"],
            retry[0]["options"][retry[0]["correct"]],
            flush=True,
        )
        click("answer" + str(retry[0]["correct"]))
        p.reload()
        p.wait_for_selector(".hero")
        click("p6")
        assert "No missed" in p.inner_text("#view")
        click("p5")
        assert all(
            n in p.inner_text("#view")
            for n in ["90%", "80%", "100%", "20 percentage points"]
        )
        metrics = p.locator(".metrics span").all_inner_texts()
        assert [x.splitlines() for x in metrics] == [
            ["First-attempt score", "80%"],
            ["Overall accuracy", "83.33%", "5 / 6"],
            ["Average attempt score", "90%"],
        ], metrics
        shot("progress")
        click("switch")
        assert "कुल सटीकता" in p.inner_text(".metrics")
        shot("progress-hi")
        click("switch")
        print("Score, plan, retry and refresh passed", flush=True)
        click("p4")
        for idx in ([0, 6, 3] if real else [0, 6, 3, 1, 2, 4, 5]):
            f = facts[idx]
            for hi in [0, 1]:
                p.fill("#question", f[hi])
                data = perform("ask")
                a = data["answer"].translate(str.maketrans("०१२३४५६७८९", "0123456789"))
                print(idx, hi, a, data.get("source"), flush=True)
                if f[2]:
                    assert (
                        any(k.lower() in a.lower() for k in (f[2], f[3]))
                        or idx == 4
                        and re.search("six|छह|छः", a, re.I)
                    )
                    assert pages[f[4]][f[5]] in data["source"] and (
                        f"पृष्ठ {f[4]+1}" if hi else f"Page {f[4]+1}"
                    ) in p.inner_text(".response")
                    press(p.locator(".response summary"))
                    if idx == 3:
                        shot("source-hi" if hi else "source")
                else:
                    assert "source" not in data and ("नहीं" if hi else "couldn't") in a
                    shot("unknown-hi" if hi else "unknown")
                click("switch")
        assert not errors, errors
        print("PASS", "Live Gemini" if real else "Local fixtures", flush=True)
        if not ANDROID:
            p.close()
    if not ANDROID:
        b.close()
