import unittest
import io
from unittest.mock import patch, Mock
import requests
from reportlab.pdfgen.canvas import Canvas
import app

notes = "Plants absorb sunlight through chlorophyll. Roots take up nutrients and water. Leaves release oxygen during photosynthesis."
headers = {"X-StudySpark": "1"}


class Tests(unittest.TestCase):
    def setUp(self):
        app.calls.clear()
        app.quota_until = 0
        self.client = app.app.test_client()
        key = patch.object(app, "KEY", "")
        key.start()
        self.addCleanup(key.stop)

    def post(self, task, **kw):
        return self.client.post(
            "/study/" + task, json={"notes": notes, **kw}, headers=headers
        )

    def test_guard(self):
        self.assertEqual(self.client.post("/pdf").status_code, 403)
        for kw in [
            dict(notes=" "),
            dict(count=20),
            dict(count=True),
            dict(level=[]),
            dict(notes="x" * 30001),
        ]:
            self.assertEqual(self.post("quiz", **kw).status_code, 400)
        with self.client.get("/") as response:
            self.assertIn(
                "frame-ancestors", response.headers["Content-Security-Policy"]
            )
        for i in range(21):
            r = self.post("summary")
        self.assertEqual(r.status_code, 429)

    def test_demo(self):
        for level in ("Easy", "Medium", "Hard"):
            data = self.post("quiz", count=2, level=level).json
            self.assertTrue(app.valid(data, "quiz", 2))
        self.assertIn(
            "No matching", self.post("chat", history=[" dinosaurs "]).json["answer"]
        )
        self.assertIn(
            "Roots", self.post("chat", history=["roots?", "more"]).json["answer"]
        )
        self.assertTrue(self.post("summary").json["revision"])

    def test_pdf(self):
        def upload(data):
            return self.client.post(
                "/pdf", data={"file": (io.BytesIO(data), "notes.pdf")}, headers=headers
            )

        for data in [b"html", b"%PDF-fake", b"x" * 5300000]:
            self.assertGreaterEqual(upload(data).status_code, 400)
        for line in ["", notes]:
            stream = io.BytesIO()
            pdf = Canvas(stream)
            pdf.drawString(10, 500, line)
            pdf.save()
            r = upload(stream.getvalue())
            if line:
                self.assertEqual(r.json["notes"], notes)
            else:
                self.assertEqual(r.status_code, 422)

    def test_boundaries_and_scripts(self):
        for text in ("", "short", " " * 32, "a" * 30001):
            self.assertEqual(self.post("summary", notes=text).status_code, 400)
        self.assertEqual(self.post("summary", notes="a" * 30000).status_code, 200)
        hindi = "जलवाष्प ठंडी होने पर पानी की बूंदों में बदल जाती है। सूर्य की गर्मी से वाष्पीकरण होता है।"
        self.assertIn(
            "जलवाष्प", self.post("summary", notes=hindi, lang="Hindi").json["summary"]
        )
        self.assertIn(
            "सूर्य",
            self.post("chat", notes=hindi, lang="Hindi", history=["सूर्य"]).json[
                "answer"
            ],
        )

    def test_image_and_wrong_file(self):
        from PIL import Image

        stream = io.BytesIO()
        pdf = Canvas(stream)
        pdf.drawInlineImage(Image.new("RGB", (16, 16), "blue"), 1, 1)
        pdf.save()
        for name, status in (("scan.pdf", 422), ("wrong.txt", 400)):
            response = self.client.post(
                "/pdf",
                data={"file": (io.BytesIO(stream.getvalue()), name)},
                headers=headers,
            )
            self.assertEqual(response.status_code, status)

    def test_duplicate_choices_and_questions(self):
        data = self.post("quiz", count=2).json
        a, b = data["questions"]
        b["options"][1] = " " + b["options"][0].upper() + " "
        self.assertFalse(app.valid(data, "quiz", 2))
        b["options"] = a["options"]
        b["question"] = a["question"].upper() + "?"
        self.assertFalse(app.valid(data, "quiz", 2))

    def test_source_validation(self):
        data = self.post("quiz", count=2).json
        topics = [q["topic"] for q in data["questions"]]
        self.assertTrue(app.grounded(data, "quiz", notes, topics))
        self.assertFalse(app.grounded(data, "quiz", notes, ["unrelated"]))
        data["questions"][0]["source"] = "An invented supporting quotation."
        self.assertFalse(app.grounded(data, "quiz", notes, topics))
        data["questions"][0]["correct"] = 4
        self.assertFalse(app.valid(data, "quiz", 2))
        self.assertTrue(
            app.grounded({"source": "Plants absorb\nsunlight"}, "summary", notes, [])
        )
        self.assertFalse(app.grounded({"source": "     "}, "summary", notes, []))

    @patch.object(app, "KEY", "dummy-secret")
    @patch("app.requests.post")
    def test_gemini(self, post):
        r = post.return_value
        r.status_code = 200
        for raw, expected in [
            ('{"answer":"प्रकाश","source":"Plants absorb sunlight"}', 200),
            ('{"answer":null,"source":null}', 200),
            ('{"answer":"No supporting information","source":null}', 200),
            ('{"answer":"made up","source":"not in the document"}', 502),
            ("{}", 502),
            ("oops", 502),
        ]:
            r.json.return_value = {
                "candidates": [{"content": {"parts": [{"text": raw}]}}]
            }
            res = self.post("chat", history=["क्या"], lang="Hindi")
            self.assertEqual(res.status_code, expected)
            if '"source":null' in raw:
                self.assertEqual(res.json, {"answer": "नोट्स में उत्तर नहीं मिला।"})
            self.assertNotIn(b"dummy-secret", res.data)
            self.assertIn("Hindi", str(post.call_args.kwargs["json"]))
        r.status_code = 429
        self.assertEqual(self.post("summary").status_code, 429)
        app.quota_until = 0
        post.side_effect = requests.Timeout()
        self.assertEqual(self.post("quiz").status_code, 504)

    @patch("app.time.monotonic")
    def test_global_and_ip_windows(self, clock):
        clock.return_value = 100

        def send(ip):
            return self.client.post(
                "/study/summary",
                json={"notes": notes},
                headers=headers,
                environ_base={"REMOTE_ADDR": ip},
            )

        for ip in ("192.0.2.1", "192.0.2.2", "192.0.2.3"):
            for _ in range(20):
                self.assertEqual(send(ip).status_code, 200)
            self.assertEqual(send(ip).status_code, 429)
        self.assertEqual(send("192.0.2.4").status_code, 429)
        clock.return_value += 61
        self.assertEqual(send("192.0.2.1").status_code, 200)

    def test_hindi_translated_unit(self):
        def check(source, text):
            item = dict(source=source, text=text)
            raw = dict(overview=item, concepts=[item], revision=[item])
            return app.checked_guide(raw, source, "Hindi")

        source = "Each tank held 250 litres."
        result = check(source, "प्रत्येक टैंक में 250 litres पानी आता था।")
        self.assertIsNotNone(result)
        self.assertEqual(result["summary"], "प्रत्येक टैंक में 250 लीटर पानी आता था।")
        self.assertEqual(result["source"], source)
        self.assertIsNone(check(source, "टैंक में 250 millilitres थे।"))
        self.assertIsNone(check(source, "टैंक में 25 liters थे।"))
        self.assertIsNone(check(source, "Each tank held 250 litres."))
        self.assertEqual(
            check("It held 250 milliliters.", "इसमें 250 milliliters थे।")["summary"],
            "इसमें 250 मिलीलीटर थे।",
        )

    def test_evidence_and_measurements(self):
        quote = "Students measured water levels every Friday."
        source = quote + " Each tank held 250 litres."

        def guide(x):
            return dict(overview=x, concepts=[x], revision=[x])

        bad = dict(source=quote, text="Students measured water usage.")
        self.assertEqual(
            app.checked_guide(guide(bad), source, "English")["summary"], quote
        )
        for text in ("पानी की खपत मापी गई।", "हर शुक्रवार 22 बार जल स्तर मापा।"):
            self.assertIsNone(
                app.checked_guide(guide(dict(source=quote, text=text)), source, "Hindi")
            )
        for text in ("टैंक में 25 लीटर थे।", "टैंक में 250 मिलीलीटर थे।"):
            self.assertIsNone(
                app.checked_guide(
                    guide(dict(source="Each tank held 250 litres.", text=text)),
                    source,
                    "Hindi",
                )
            )
        bad["source"] = "An invented sentence."
        self.assertIsNone(app.checked_guide(guide(bad), source, "English"))

    @patch.object(app, "KEY", "fixture")
    @patch("app.generate")
    def test_regenerate_once(self, generate):
        fact = dict(
            source="Plants absorb sunlight through chlorophyll.",
            text="Plants absorb sunlight through chlorophyll.",
        )
        generate.side_effect = [
            {},
            dict(overview=fact, concepts=[fact], revision=[fact]),
        ]
        self.assertEqual(self.post("summary").status_code, 200)
        self.assertEqual(generate.call_count, 2)

    @patch.object(app, "KEY", "fixture")
    @patch("app.time.sleep")
    @patch("app.requests.post")
    @patch.object(app, "MODEL", "gemini-3.1-flash-lite")
    def test_transient_and_quota(self, post, sleep):
        for status in (500, 502, 503, 504):
            post.reset_mock()
            sleep.reset_mock()
            post.return_value = Mock(status_code=status, headers={})
            self.assertEqual(self.post("summary").status_code, status)
            self.assertEqual(post.call_count, 3)
            self.assertEqual(
                "3.5-flash-lite" in post.call_args_list[1].args[0], status == 503
            )
            self.assertEqual(sleep.call_count, 2)
            self.assertGreater(
                sleep.call_args_list[1].args[0], sleep.call_args_list[0].args[0]
            )
        for status in (503, 429):
            post.reset_mock()
            post.return_value = Mock(status_code=status, headers={"Retry-After": "90"})
            res = self.post("summary")
            self.assertEqual(res.status_code, status)
            self.assertEqual(res.headers["Retry-After"], "90")
            self.assertEqual(post.call_count, 1)
        self.assertEqual(self.post("summary").status_code, 429)
        self.assertEqual(post.call_count, 1)

    def test_private_responses(self):
        with patch.object(app, "KEY", "private-example"):
            for path in ("/", "/health"):
                res = self.client.get(path)
                self.assertNotIn(b"private-example", res.data)
                self.assertEqual(res.headers["Cache-Control"], "no-store")
                self.assertIn("frame-ancestors", res.headers["Content-Security-Policy"])
        with self.client.get("/static/style.css?v=1") as res:
            self.assertIn("max-age", res.headers["Cache-Control"])

    def test_calendar_choices(self):
        from quiz_choices import valid_choices

        for bad in [
            "37 April 2025",
            "३१ अप्रैल २०२५",
            "अप्रैल ३७, २०२५",
            "29 Feb 1900",
            "February 30th, 2024",
            "31 September",
            "2025-02-29",
            "31/04/2025",
            "13/13/2025",
            "0 January 2024",
        ]:
            self.assertFalse(valid_choices(["A", "B", "C", bad]), bad)
        self.assertTrue(
            valid_choices(["29 Feb 2000", "July 31, 2025", "31/12/2025", "2024-02-29"])
        )
        self.assertTrue(
            valid_choices(["37 trees", "14 lemon trees", "250 litres", "April 2025"])
        )
        self.assertFalse(valid_choices(["12 April 2025", "१२ अप्रैल २०२५", "a", "b"]))
        self.assertFalse(valid_choices(["2025-04-12", "April 12, 2025", "a", "b"]))

    @patch.object(app, "KEY", "test")
    @patch("app.generate")
    def test_bad_distractor_retry(self, generate):
        source = "The Kesar garden project began on 12 April 2025."

        def quiz(distractor):
            return dict(
                questions=[
                    dict(
                        question="When did it start?",
                        topic="Start date",
                        explanation=source,
                        source=source,
                        correct=0,
                        options=[
                            "12 April 2025",
                            "14 April 2025",
                            distractor,
                            "12 March 2025",
                        ],
                    )
                ]
            )

        bad = quiz("37 April 2025")
        good = quiz("17 April 2025")
        generate.side_effect = [bad, good, bad, bad]
        self.assertEqual(self.post("quiz", notes=source, count=1).json, good)
        self.assertEqual(self.post("quiz", notes=source, count=1).status_code, 502)
        self.assertEqual(generate.call_count, 4)

    def test_mixed_pdf_pages(self):
        stream = io.BytesIO()
        pdf = Canvas(stream)
        pdf.drawString(20, 500, notes)
        pdf.showPage()
        pdf.showPage()
        pdf.drawString(20, 500, "Final page")
        pdf.save()
        stream.seek(0)
        r = self.client.post(
            "/pdf", data={"file": (stream, "mixed.pdf")}, headers=headers
        )
        self.assertEqual(r.json["emptyPages"], [2])
        self.assertEqual(r.json["pages"][2], "Final page")
