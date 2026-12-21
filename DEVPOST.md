# StudySpark AI

**Elevator pitch**

Turn your notes into summaries, quizzes, and smarter revision with AI.

**Project description**

StudySpark AI helps students decide what to study next. It connects a source document to a quiz and uses missed concepts to build the next practice round.

## Inspiration

Rereading a familiar chapter can feel productive until you have to explain it without looking. I wanted a way to test recall and return directly to the parts that still need work.

## What it does

Paste notes or import a text PDF. Choose a study language, review important concepts and take a quiz with four choices per question. Compare answers with explanations, ask follow-up questions, and practice missed topics. The dashboard tracks scores and outstanding topics in this browser.

## How I built it

I used Flask and PyPDF for the server, with HTML, CSS and JavaScript in the browser. With a server key, StudySpark sends study requests to Gemini 3.1 Flash-Lite. The server checks the JSON structure, validates quiz choices and compares supporting quotes against the original text after normalizing whitespace. If a quote is missing or different, the server rejects the result. A matching quote helps students check the explanation themselves. It cannot prove that an answer is correct.

The browser scores each attempt and keeps a list of missed concepts for each note. Students can reveal the passage behind a missed concept, retry that topic and see their progress. A separate demo mode works without credentials using excerpts, fill-in-the-blank questions and keyword matches.

## Challenges

A quiz needs exactly four different options and a valid answer index. I added validation before displaying generated questions. PDF handling needed size, page and processing limits. During browser testing, a script-based assertion conflicted with the security policy. Reading the input directly fixed the test while preserving the policy.

## Accomplishments

The automated Chrome walkthrough imported a PDF, scored a quiz, identified a missed topic and cleared it after a correct retry. It also checked Hindi prompts and narrow screens in demo mode.

## What I learned

Testing the entire study session exposed issues that an isolated API check could miss. Separating scoring from generation also made it possible to test progress without a live AI account.

## What's next

Evaluate Gemini responses with bilingual students, add source-page citations and schedule spaced review. Improve topic matching when the model uses synonyms.

## Built with

Python, Flask, Google Gemini REST API, PyPDF, HTML, CSS, JavaScript, localStorage, Lucide, Playwright, GitHub and Gunicorn.

## Links and media

- [Source code](https://github.com/nainmanoj713-cyber/StudySpark-AI)
- [Try StudySpark AI on Render](https://studyspark-ai-y5dl.onrender.com/) · The free host can take a minute to wake up.
- Live Gemini screenshots · [Study guide](screenshots/live-summary.png) · [Assistant with source](screenshots/live-assistant.png)
- Demo screenshots · [Dashboard](screenshots/dashboard.png) · [Study guide](screenshots/summary.png) · [Quiz](screenshots/quiz.png) · [Results](screenshots/results.png) · [Revision](screenshots/revision.png) · [Analytics](screenshots/analytics-dark.png) · [Hindi](screenshots/hindi.png) · [Note search](screenshots/assistant.png) · [Mobile](screenshots/mobile.png)
- Solo entry. Use the participant's registered Devpost profile.

## Demo script · 85 seconds

**0–10 s · Dashboard**

“It’s the night before an exam. I’ve reread this chapter three times, but which parts can I actually remember? StudySpark helps me choose what to study next.”

**10–24 s · Import and summarize**

Show the Gemini badge. Import a short text PDF with six distinct sentences about photosynthesis. Save and generate the study guide. Trim waiting time in the recording.

“I can start with my own PDF. Gemini turns it into a study guide in English or Hindi. I can open a source passage to check the summary against my own notes.”

**24–40 s · Quiz**

Select Quiz me on this, choose three questions and miss the first deliberately.

“I’ll test myself on three questions. I’m going to miss this one so you can see how revision works. At the end I can compare my choices with the answers and read the explanation.”

**40–57 s · Smart Revision**

Open the missed topic, pause on the quote, then start practice.

“StudySpark remembers where I struggled. Before I look, I try to recall the idea. Now I can reveal the exact passage from my notes. That gives me something concrete to check before I try again.”

**57–70 s · Progress**

Answer correctly, show the cleared review list, then Analytics.

“I got it right this time. The topic leaves my review list, and both attempts stay in my quiz history. My progress is saved in this browser.”

**70–85 s · Language and close**

Select Hindi in Settings, open the water-cycle sample in Quiz Generator and start a quiz.

“Here’s the same practice flow with Hindi prompts and Hindi notes. For my next study session, I can start with the ideas I missed and spend my time where it counts.”

## AI-assisted development disclosure

I used OpenAI Codex extensively to design the interface, generate and edit application code, run tests, deploy the app and draft submission materials. Google Gemini 3.1 Flash-Lite provides runtime AI. The separate demo mode uses no language model. I tested the integration with simulated errors and live responses in English and Hindi using a synthetic PDF. In both languages, the assistant returned the correct seed count and declined a question about funding that the document did not answer. All four sampled quiz answers matched the notes. This small test cannot establish general accuracy.
