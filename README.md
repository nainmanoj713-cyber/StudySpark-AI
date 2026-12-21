# StudySpark AI

[Open the public app](https://studyspark-ai-y5dl.onrender.com/) · Free Render instance. Allow time for a cold start. Use non-sensitive notes and expect occasional free-tier quota limits.

Turn your notes into summaries, quizzes, and smarter revision with AI. Built for SLAY HACKS as a solo project.

![Study dashboard in demo mode](screenshots/dashboard.png)

## Run locally

Use Python 3.13. On Windows PowerShell run

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python app.py
```

Open http://127.0.0.1:5050 and try the photosynthesis sample. On macOS or Linux use .venv/bin/python instead. The dashboard doubles as the landing page.

## Enable Gemini

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey). Use a dedicated project with restricted quota and no billing if you want to avoid charges. Check model availability in your region.
2. If .env does not exist run `Copy-Item .env.example .env`. Open .env locally and place the key after GEMINI_API_KEY=. Save privately. Never put it in chat, frontend code or Git.
3. Restart Flask. The Gemini AI badge indicates a configured key. Verify it by generating a summary, asking an unsupported question and trying a quiz. Invalid keys return an error. The server calls [Gemini 3.1 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite) over HTTPS with structured JSON output. GEMINI_MODEL overrides the default.
4. Use the language button in the header or Settings. The interface and untouched sample texts switch between English and Hindi. Personal notes, edits and evidence remain verbatim. Each note caches separate study guides by language and provider, checked against its exact text. A cache miss requires explicit generation. Older unversioned results are retained but not displayed.

## Try the learning workflow

Upload [Kesar.pdf](Kesar.pdf), a two-page fictional garden record, and save. Generate a guide, switch languages and generate a second guide. Switch back to see the cached result. In AI Assistant ask when water levels were measured. Open the original quote on page 2. Try a question about the budget, which the record omits.

Take five questions. Smart Revision ranks currently missed topics within each note by the number of attempts in which they were missed. It uses the latest attempt covering each topic to decide whether it still needs practice. A retry covers up to ten outstanding labels. If a label appears twice in a single attempt, either miss keeps it active. Topic names come from the generator and synonyms can split the history. Short retries carry the same weight as other attempts in the mean of rounded scores. A difference between attempts describes performance on those questions only.

PDF page references use the physical page order from PyPDF. A quote must match exactly one page after whitespace normalization. Repeated or cross-page quotes, pasted text and edited PDF text can have no page label. The text extractor cannot read scans. Always compare AI explanations against the original.

Without a key, demo mode selects source sentences, creates fill-in-the-blank questions with distractors of varying length similarity and retrieves keyword matches. It does not translate or call Gemini. Use several distinct sentences. Difficulty and personalization are approximate. Topic matching within a note normalizes Unicode NFC, spacing and common English capitalization. Short acronyms, symbols and mixed-case units remain distinct. Different paraphrases may remain separate. Analytics uses the earliest saved attempt across notes for the first score, individual answers for accuracy and equal weight per saved attempt for the mean. AI output can be inaccurate and names can vary.

## Data and limits

The browser stores notes, summaries and quiz history in localStorage. Changing note text resets associated results. Clear data in Settings on shared machines. Chat lasts until navigation. Text PDFs up to 5 MB, 40 pages and 30,000 characters are processed in a temporary subprocess with a timeout and a Linux memory limit. No OCR. The server does not deliberately persist uploads or study text. Requests send content to Flask and, when configured, study material and relevant conversation context to Google. Avoid personal or confidential material.

The public interface has no login. The rate limiter is per process, with a shared cap and an IP cap that may be shared behind proxies. For wider use add authentication, centralized rate limits, provider spending limits and isolated PDF workers. Use HTTPS. Output shape checks do not guarantee factual accuracy or defeat all prompt injection.

## Deployment

Import [this repository](https://github.com/nainmanoj713-cyber/StudySpark-AI) as a Render Blueprint with render.yaml. Alternatively create a free Python web service with build command `pip install -r requirements.txt` and start command `gunicorn --threads 4 --timeout 90 app:app`. Leave GEMINI_API_KEY unset for demo or add it privately in Environment. Check /health and try a real request before sharing the link. [Free instances](https://render.com/docs/free) sleep after idle periods. Open the site before judging.

## Verification

```powershell
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m unittest -v
.venv\Scripts\python browser_test.py
.venv\Scripts\python -X utf8 audit_test.py
.venv\Scripts\python -X utf8 kesar_test.py
```

The browser test uses installed Chrome, an isolated local server and synthetic material. It refreshes the demo screenshots before testing simulated AI responses. Gemini unit tests mock HTTP responses. See [Devpost draft and demo script](DEVPOST.md) and [project status](STATUS.md).

The audit covers local storage migration, cancellation, offline behavior and six viewport widths. The Kesar test regenerates the synthetic PDF and uses controlled replies by default. Run `.venv\Scripts\python -X utf8 kesar_test.py --live` only with available free quota. This targets the public service with 10 model calls per width (40 total by default, append a width such as 390 to limit the run) and records production screenshots. The separate `live_check.py` uses eight calls through local Flask. Review the printed answers against their sources. A matching quote cannot prove that the answer is correct.

Lucide and Plus Jakarta Sans are bundled with their licenses in static/. The book illustration is original SVG.
