"""Opt-in live smoke test. Uses eight Gemini calls and no personal data."""

import io, time
import re
import sys

from reportlab.pdfgen.canvas import Canvas

import app

if not app.KEY:
    sys.exit("Skipped. Configure GEMINI_API_KEY privately in .env first.")

client = app.app.test_client()
provider_post = app.requests.post


def logged_post(*args, **kwargs):
    result = provider_post(*args, **kwargs)
    print("Provider HTTP", result.status_code, flush=True)
    return result


app.requests.post = logged_post
headers = {"X-StudySpark": "1"}
pdf = io.BytesIO()
canvas = Canvas(pdf)
for i, line in enumerate(
    [
        "In the fictional Cedar experiment, tray A contains 17 bean seeds.",
        "Tray B contains 29 pea seeds. Both trays receive 40 milliliters of water daily.",
        "Only tray A is kept in darkness. Tray B receives six hours of light each day.",
    ]
):
    canvas.drawString(30, 700 - 25 * i, line)
canvas.save()
pdf.seek(0)
upload = client.post("/pdf", data={"file": (pdf, "cedar.pdf")}, headers=headers)
assert upload.status_code == 200
notes = upload.json["notes"]

for lang, question, unknown in [
    (
        "English",
        "How many seeds are in tray A? Use digits.",
        "Who funded this experiment?",
    ),
    (
        "Hindi",
        "ट्रे A में कितने बीज हैं? अंक लिखें।",
        "इस प्रयोग के लिए किसने पैसे दिए?",
    ),
]:

    def ask(task, **extra):
        time.sleep(4)
        response = client.post(
            "/study/" + task,
            headers=headers,
            json=dict(notes=notes, lang=lang, **extra),
        )
        if response.status_code != 200:
            sys.exit(f"{lang} {task}: {response.json['error']}")
        return response.json

    summary = ask("summary")
    print(lang, summary, flush=True)
    if "--guides" in sys.argv:
        continue
    answer = ask("chat", history=[question])
    assert re.search("17|१७", answer["answer"]) and "17" in answer["source"]
    assert "source" not in ask("chat", history=[unknown])
    questions = ask("quiz", count=2)["questions"]
    for field in [summary["summary"], *(q["question"] for q in questions)]:
        assert re.search(r"[ऀ-ॿ]" if lang == "Hindi" else r"[A-Za-z]", field)
    print(lang, summary["summary"], answer["answer"])
    for q in questions:
        print(q["question"], q["options"][q["correct"]], q["explanation"], q["source"])
print(
    "Review the printed answers against their quotes before reporting semantic accuracy."
)
