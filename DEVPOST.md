# StudySpark AI

**Elevator pitch**

Turn a missed quiz question into a study plan. Find the original passage, practice the concept again and compare attempts in English or Hindi.

[Open the app](https://studyspark-ai-y5dl.onrender.com/) · [Source code](https://github.com/nainmanoj713-cyber/StudySpark-AI) · [Two-page sample PDF](Kesar.pdf) · [Test report](STATUS.md)

## Inspiration and problem

A score of 80% sounds reassuring until you try to find the one detail you forgot in a long chapter. Rereading the whole document takes time, and a generated explanation can be hard to trust when you cannot see its source. As a first-time hackathon participant working solo, I wanted the next study session to begin with that one missed idea.

## What it does

Paste a note or upload a text PDF. Read a study guide, switch between English and Hindi, and ask a question. Open the supporting passage to compare the answer with the document. The original quotation stays in its source language.

Take a quiz and look at Smart Revision. It ranks concepts by how often they were missed within a note. Try to recall the answer before expanding the relevant passage. Then take a targeted retry. Analytics keeps the result of both attempts, including the number of questions in each.

## What makes it useful

A student studying an English document in Hindi can read an explanation in Hindi and check the original English sentence. A missed question links the student's own attempt to a passage and a new practice request. The plan changes with actual answers. The app makes no prediction about mastery or exam results.

## How I built it

A Python Flask service extracts text page by page using PyPDF. Gemini 3.1 Flash-Lite selects study passages, translates them when needed and generates answers and multiple-choice questions through a server-side REST integration. A temporary overload can trigger a retry using Gemini 3.5 Flash-Lite. The server requests structured JSON, validates answer indexes, rejects duplicate choices and checks calendar dates in both correct and incorrect options and checks quotations against the notes. Each study guide item carries its own source passage. A quotation gets a page number only when it matches exactly one extracted page.

HTML, CSS and JavaScript handle the responsive interface. The browser scores answers and stores revision history locally. Separate English and Hindi study guides are tied to the note, content and generation mode. The deployed service uses Gunicorn on Render Free. Icons come from Lucide and the Latin typeface is Plus Jakarta Sans. The regression tools include Playwright, ReportLab and Pillow.

## Challenges and accomplishments

Switching languages used to leave the previous guide on screen. Existing users also had mixed-language samples. I added exact matching for untouched samples, checked the stored text before reusing a guide and cancelled requests when the selection changed. The regression suite tests these transitions alongside malformed PDFs, missing information and a complete quiz and retry sequence.

The two-page Kesar example makes the source checks easy to inspect. It includes two fruit counts, a named project leader and a weekly measurement schedule. The budget is intentionally absent. An answer about the budget should acknowledge the gap.

For my first solo hackathon, I focused on a single question a student can verify. How does one missed answer become the next study task? In testing, a five-question attempt at 80% followed by one correct retry gave five correct answers out of six. I separated overall accuracy (83.33%) from the average attempt score (90%) so the shorter retry is easy to interpret.

## What I learned

A correct-looking quotation is only part of the check. A student still needs to see whether the explanation follows from that passage. I also learned to display question counts next to scores. A correct one-question retry is useful feedback, but it cannot establish improvement across an entire subject.

## Responsible AI and limitations

The browser saves notes, summaries and attempts on the device. The server processes uploads. In Gemini mode the selected notes and relevant questions, answers or practice topics go to Google. Use non-sensitive material. The web app warns about missing text in mixed PDFs. A separate Windows OCR helper can extract text from scans locally for review and pasting. Model outputs can contain mistakes or inconsistent topic labels. Free hosting can take time to wake, and free model quotas may limit generation. An explicitly labeled demo mode uses excerpts, keyword search and missing-word questions when no key is configured.

## What's next

Test delayed recall with consenting students, improve matching between equivalent topics across languages, and explore accessible in-browser OCR for scanned handouts. No learning gains or usage statistics are claimed.

## AI-assisted development disclosure

This is a solo project. I used OpenAI Codex extensively for design, coding, debugging, test automation, deployment and drafting these materials. Codex also assisted with English captions and capture automation. Google Gemini supplies the in-app AI features. The independent scoring, storage, source matching and review rules run in application code.

## Screenshots

[Captioned demonstration](StudySpark-Demo.mp4) · [Transcript with timings](StudySpark-Demo.srt)

[Dashboard](screenshots/release-00.png) · [Hindi guide on mobile](screenshots/cedar-Hindi.png) · [Cited answer](screenshots/release-07.png) · [Missing information](screenshots/release-09.png) · [Quiz feedback](screenshots/release-13.png) · [Study plan](screenshots/release-mobile-14.png) · [Analytics](screenshots/release-18.png)

The video uses browser captures of the deployed application with genuine Gemini replies. The recording script automates the inputs, deliberately gets the first question wrong and selects the returned correct choices for the rest. It holds screens for readability and omits network waits, any failed requests and intermediate quiz screens. The video illustrates the workflow, not a student's actual learning outcome.

## Demonstration script · 2 minutes 40 seconds

The captions below are also a voiceover script. Use Kesar.pdf in a fresh Chrome profile. Record the real quiz, deliberately miss one question and show the corrected retry. Allow reading time at each step. Trim network waits. Do not substitute mock replies.

| Time | Scene | English caption |
|---|---|---|
| 0:00 | The problem | I built StudySpark AI for my first solo hackathon. After a quiz, I want to know exactly what to study next. |
| 0:08 | My notes | I start with a two-page PDF about a garden project. The file contains selectable text. |
| 0:16 | The source | Here are the extracted notes. I can check the dates, tree counts and water measurements before saving. |
| 0:24 | Study guide | Gemini selects passages from these notes. I can check the original wording as I read. |
| 0:32 | Evidence | Each item in the guide has its own source. A unique match also gives me the page number. |
| 0:40 | Two languages | I switch to Hindi and generate a separate guide. My original English notes stay intact. |
| 0:48 | A quick check | What day did students measure the water levels? I can ask in Hindi. |
| 0:56 | Page 2 | The answer is Friday. I can check that against the English sentence on page two. |
| 1:04 | A missing fact | The document never gives a budget. I ask anyway to see how the assistant handles missing evidence. |
| 1:12 | An honest answer | The assistant says the answer is missing. There is no made-up amount or citation. |
| 1:20 | Active recall | I choose a five-question quiz. I will deliberately miss one question to show the review process. |
| 1:28 | Question one | I choose one incorrect answer. For the remaining four questions, I choose the answers supported by the PDF. |
| 1:36 | The quiz | The quiz continues with questions drawn from the same notes. Each choice counts once. |
| 1:44 | Feedback | Four out of five gives me 80 percent. I can compare my choice with the answer and its explanation. |
| 1:52 | My study plan | Smart Revision puts the one missed concept on my plan. I can review the source before trying again. |
| 2:00 | One focused retry | This retry covers just the missed concept. I answer it using the passage I reviewed. |
| 2:08 | Correction | I got the retry right. A one-question result tells me about this mistake, not my entire subject. |
| 2:16 | After refresh | I reload the page. The missed concept is cleared, and both attempts remain saved in this browser. |
| 2:24 | Reading the numbers | Five correct answers out of six gives 83.33 percent accuracy. The average of the two attempt scores is 90 percent. |
| 2:32 | What I learned | My biggest lesson was to make every answer easy to check. StudySpark connects one mistake to a source and a next step. |
