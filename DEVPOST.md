# StudySpark AI

**Elevator pitch**

Turn a missed quiz question into a study plan. Find the original passage, practice the concept again and compare attempts in English or Hindi.

[Open the app](https://studyspark-ai-y5dl.onrender.com/) · [Source code](https://github.com/nainmanoj713-cyber/StudySpark-AI) · [Two-page sample PDF](Kesar.pdf) · [Test report](STATUS.md)

## Inspiration and problem

A score of 80% sounds reassuring until you try to find the one detail you forgot in a long chapter. Rereading the whole document takes time, and a generated explanation can be hard to trust when you cannot see its source. I wanted the next study session to begin with that one missed idea.

## What it does

Paste a note or upload a text PDF. Read a study guide, switch between English and Hindi, and ask a question. Open the supporting passage to compare the answer with the document. The original quotation stays in its source language.

Take a quiz and look at Smart Revision. It ranks concepts by how often they were missed within a note. Try to recall the answer before expanding the relevant passage. Then take a targeted retry. Analytics keeps the result of both attempts, including the number of questions in each.

## What makes it useful

A student studying an English document in Hindi can read an explanation in Hindi and check the original English sentence. A missed question links the student's own attempt to a passage and a new practice request. The plan changes with actual answers. The app makes no prediction about mastery or exam results.

## How I built it

A Python Flask service extracts text page by page using PyPDF. Gemini 3.1 Flash-Lite generates summaries, answers and multiple-choice questions through a server-side REST integration. The server requests structured JSON, validates answer indexes, rejects duplicate choices after normalization and checks quotations against the notes. A quotation gets a page number only when it matches exactly one extracted page.

HTML, CSS and JavaScript handle the responsive interface. The browser scores answers and stores revision history locally. Separate English and Hindi study guides are tied to the note, content and generation mode. The deployed service uses Gunicorn on Render Free. Icons come from Lucide and the Latin typeface is Plus Jakarta Sans. The regression tools include Playwright, ReportLab and Pillow.

## Challenges and accomplishments

Switching languages used to leave the previous guide on screen. Existing users also had mixed-language samples. I added exact matching for untouched samples, checked the stored text before reusing a guide and cancelled requests when the selection changed. The regression suite tests these transitions alongside malformed PDFs, missing information and a complete quiz and retry sequence.

The two-page Kesar example makes the source checks easy to inspect. It includes two fruit counts, a named project leader and a weekly measurement schedule. The budget is intentionally absent. An answer about the budget should acknowledge the gap.

On the public site, six factual questions and one unsupported question were checked in both languages. All 14 expected outcomes were observed, with one timeout requiring a retry on the final build. A deliberately missed start date became the only item on the study plan. The next question tested that date in different words. These were controlled software checks using fictional material.

## What I learned

A correct-looking quotation is only part of the check. A student still needs to see whether the explanation follows from that passage. I also learned to display question counts next to scores. A correct one-question retry is useful feedback, but it cannot establish improvement across an entire subject.

## Responsible AI and limitations

The browser saves notes, summaries and attempts on the device. The server processes uploads. In Gemini mode the selected notes and relevant questions, answers or practice topics go to Google. Use non-sensitive material. Scanned pages need OCR elsewhere. Model outputs can contain mistakes or inconsistent topic labels. Free hosting can take time to wake, and free model quotas may limit generation. An explicitly labeled demo mode uses excerpts, keyword search and missing-word questions when no key is configured.

## What's next

Test delayed recall with consenting students, improve matching between equivalent topics across languages, and add accessible OCR for scanned handouts. No learning gains or usage statistics are claimed.

## AI-assisted development disclosure

This is a solo project. I used OpenAI Codex extensively for design, coding, debugging, test automation, deployment and drafting these materials. Google Gemini supplies the in-app AI features. The independent scoring, storage, source matching and review rules run in application code.

## Screenshots

[Public dashboard](screenshots/kesar-dashboard.png) · [English guide](screenshots/kesar-English.png) · [Hindi guide](screenshots/kesar-Hindi.png) · [Hindi answer with English source](screenshots/kesar-source-hi.png) · [Unsupported question](screenshots/kesar-unknown.png) · [Quiz results](screenshots/kesar-results.png) · [Personal study plan](screenshots/kesar-plan.png) · [Score comparison](screenshots/kesar-progress.png) · [Mobile English](screenshots/public-mobile-en.png) · [Mobile Hindi](screenshots/public-mobile-hi.png)

[Dashboard](screenshots/dashboard.png) · [Hindi mobile](screenshots/mobile-hi.png) · [English mobile](screenshots/mobile-en.png) · [Revision](screenshots/revision.png) · [Analytics](screenshots/analytics-dark.png). These images show demo mode.

## Demonstration script · 2 minutes 40 seconds

Use a clean browser profile, the linked Kesar PDF and a warmed-up public site. Record actual responses. Trim waiting time only. If the model returns different questions, follow the displayed evidence. Record the stated scores by answering the first question incorrectly and the other four correctly. If the free quota is exhausted, use an earlier genuine recording or clearly identify demo mode.

### 0:00–0:15 · Start with the problem

**Screen** Show the dashboard and Gemini badge. Select Upload PDF.

**Narration** “Imagine scoring four out of five before an exam. The score tells you how you did. What should you study next? StudySpark follows the question you missed back to the exact passage in your notes.”

### 0:15–0:34 · Import and understand

**Screen** Select Kesar.pdf, show the extracted text, save the note, generate an English study guide and expand a quotation.

**Narration** “This is a fictional garden project spread across two pages. I’ll import the PDF and check the extracted text. Gemini turns it into a short guide. I can open a supporting passage and compare the details with the original.”

### 0:34–0:53 · Switch languages

**Screen** Select हिंदी. Generate the Hindi guide. Switch to English, then back to Hindi to show the saved guides.

**Narration** “Suppose my textbook is in English, but I prefer to revise in Hindi. I can generate a Hindi guide for the same document. Both versions are saved separately. Switching back brings up the guide I already made.”

### 0:53–1:13 · Verify a fact

**Screen** Open the assistant. Ask “जल स्तर किस दिन मापा गया?” Expand the evidence on page 2.

**Narration** “I’ll ask in Hindi which day the students measured water levels. The answer is Friday. Here’s the sentence on page two. The quote stays in English, so I can check the original wording even when I study in another language.”

### 1:13–1:28 · Show the boundary

**Screen** Switch to English. Ask “What was the project budget?” Pause on the response.

**Narration** “Now I’ll ask about the project budget. These notes never mention money. The useful response here is to tell me that the document doesn’t contain the answer.”

### 1:28–1:49 · Generate and score

**Screen** Open Quiz Generator, select Medium and five questions. Miss one deliberately. Answer four correctly. Show the result and the missed item.

**Narration** “I’ll try five multiple-choice questions. I’m deliberately missing one so you can see what happens next. The app scores my choices, shows four out of five, and lets me compare my answer with the explanation and the source.”

### 1:49–2:14 · Study the missed concept

**Screen** Select Smart Revision. Point to the single remaining concept, expand its passage, then choose Practice weak topics. Answer the retry correctly. Reopen Smart Revision.

**Narration** “Only the concept I missed is on my plan. If I had missed several, the ones I’ve struggled with most often would come first. I’ll try to recall the answer, reveal the evidence, and take another question on this concept. This time I got it right, so it leaves my list.”

### 2:14–2:40 · Explain the numbers and close

**Screen** Open Analytics, show the two attempt sizes, refresh and reopen Analytics. End on the public URL.

**Narration** “Here are both attempts. The five-question quiz was eighty percent. The one-question retry was a hundred. Their equally weighted average is ninety percent. That tells me I corrected this mistake today. I still need to check what I remember tomorrow. StudySpark gives me a specific place to start, a source I can check and a way to try again.”
