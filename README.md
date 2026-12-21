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
4. Select English or Hindi in Settings for generated content. Navigation stays in English.

Without a key, demo mode selects source sentences, creates fill-in-the-blank questions with distractors of varying length similarity and retrieves keyword matches. It does not translate or call Gemini. Use several distinct sentences. Difficulty and personalization are approximate. A repeated topic is cleared by a correct answer under the same topic name. AI output can be inaccurate and names can vary.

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
```

The browser test uses installed Chrome, an isolated local server and synthetic material. It refreshes the demo screenshots before testing simulated AI responses. Gemini unit tests mock HTTP responses. See [Devpost draft and demo script](DEVPOST.md) and [project status](STATUS.md).

For an opt-in live evaluation with free quota available run `.venv\Scripts\python -X utf8 live_check.py`. This sends up to eight requests based on a synthetic PDF. Check the printed answers and explanations against the source in both languages. Quote matching verifies text presence only. The model can still misinterpret that text.

Lucide and Plus Jakarta Sans are bundled with their licenses in static/. The book illustration is original SVG.
