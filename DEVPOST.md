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

I used Flask and PyPDF for the server, with HTML, CSS and JavaScript in the browser. The server sends study requests to Gemini when a key is configured. It asks for JSON, checks the fields and rejects malformed results. The browser scores the quiz and tracks concepts for revision. A separate demo mode works without credentials using excerpts, word gaps and keyword matches.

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
- Public website pending hosting access. Add the tested HTTPS URL before submission.
- [Dashboard](screenshots/dashboard.png) · [Quiz](screenshots/quiz.png) · [Results](screenshots/results.png) · [Mobile](screenshots/mobile.png)
- Solo entry. Use the participant's registered Devpost profile.

## Demo script · about 75 seconds

- 0–10 seconds. “After reading my notes I need to know what I can actually remember. StudySpark helps me choose my next revision topic.”
- 10–25 seconds. Show the mode badge. “This walkthrough uses the local demo. With a server key, Gemini generates the study material. Here I can upload a PDF or open a sample.” Open Photosynthesis and click Summarize.
- 25–45 seconds. “I can choose a difficulty and question count. Watch what happens when I miss one.” Take three questions, deliberately missing one. Show the correct answer and explanation.
- 45–60 seconds. “Smart Revision brings back the missed topic.” Open targeted practice, answer correctly and show Analytics.
- 60–75 seconds. “I can ask about chlorophyll or switch to Hindi prompts for the water cycle sample. My progress stays in this browser.” Show the assistant and Settings.

## AI-assisted development disclosure

I used OpenAI Codex extensively to design the interface, generate and edit application code, run tests, prepare deployment files and draft submission materials. The optional runtime AI is Google Gemini. The attached screenshots show demo mode. The Gemini integration has been tested with simulated responses only. Demo mode does not use a language model.
