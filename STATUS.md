# StudySpark AI · verification and submission notes

[Public app](https://studyspark-ai-y5dl.onrender.com/) · [Release identifier](https://studyspark-ai-y5dl.onrender.com/health) · [Test input](Kesar.pdf) · [Devpost story and 160-second script](DEVPOST.md)

## Android Emulator verification · 23 December 2026

[Render Free release 499defa](https://github.com/nainmanoj713-cyber/StudySpark-AI/commit/499defad26773f9b09e6e3d268509b3e378f1edc) · [Emulator replay instructions](MOBILE.md) · [Test transcript](android-results.txt)

The public health endpoint returned revision `499defad2677` with AI enabled. The test used Google's Android Emulator, Android 15 API 35 on Spark35, Chrome 124.0.6367.219, 720 × 1440 at 320 dpi and a 360 CSS pixel portrait viewport. Android reported version 15 via ADB. Chrome's reduced user agent reported Android 10. No physical device or TalkBack testing was performed.

- Before release, [Android Downloads](screenshots/android-picker.png) opened the [two-page Kesar draft](screenshots/android-import.png). The automated replay on the new release supplied the same PDF to Chrome's file input and asserted exact text on both pages. Chrome touch events covered the [dashboard](screenshots/android-dashboard.png), menu and [dark theme](screenshots/android-dark.png).
- The earlier public Hindi guide failed verification with HTTP 502. One early Chrome process also exited. A local Gemini response reproduced a false rejection of “250 litres” embedded in Hindi. The precise rejected public response was unavailable. Numeric English litre and millilitre tokens are now translated before measurement checks. The new regression failed on the prior code and passed after the change. All 17 unit tests and the browser, audit, four-width Kesar and throttled 390 px touch suites passed locally with controlled responses.
- Live [English](screenshots/android-English.png) and [Hindi](screenshots/android-Hindi.png) guides passed after one Gemini timeout and a retry in Hindi. Switching languages restored each guide and the correct sample. English proper names and some English date wording remained in Hindi.
- Verified all five keys against the PDF. The [4/5 result](screenshots/android-results.png) led to a [one-topic revision plan](screenshots/android-plan.png) for the missed start date. Gemini repeated the question wording. Answering 12 April 2025 cleared it. After refresh, [English analytics](screenshots/android-progress.png) and [Hindi analytics](screenshots/android-progress-hi.png) showed 80% for the first attempt, 83.33% overall (5/6) and 90% as the average of 80% and 100%.
- In both languages the assistant cited 37 mango trees on page 1 and Friday on page 2 ([English](screenshots/android-source.png), [Hindi](screenshots/android-source-hi.png)). The budget question had no answer and no citation in [English](screenshots/android-unknown.png) or [Hindi](screenshots/android-unknown-hi.png). The English budget request needed one retry after a timeout. The replay ended with PASS Live Gemini.

## Previous release 9fd62d9 · 23 December 2026

[Deployed code](https://github.com/nainmanoj713-cyber/StudySpark-AI/commit/9fd62d97ff9c8efd458694f5f1ac7dd80547c792) · [Refreshed MP4](StudySpark-Demo.mp4) · [Phone connection steps](MOBILE.md) · [Offline OCR instructions](README.md#scans-on-windows)

Render Free served revision 9fd62d97ff9c with AI enabled. No URL or plan change. The participant confirmed the December 25 deadline and will submit personally.

- Replayed the previous 37 April 2025 response. The old validator accepted it and the new one rejected it. All four choices are checked for duplicates and common Gregorian date errors before display. One regeneration is possible within existing time and call limits. A second failed validation returns an error. This check does not prove the meaning of every distractor or resolve ambiguous numeric date orders.
- All 16 Flask tests passed, including leap years, Hindi dates, duplicate date forms, failed regenerations and mixed PDFs. The Chrome suites passed for desktop, responsive views, both themes, stale data, recovery, prior history and a complete local Kesar run at 1440, 320, 390 and 768 px. A separate throttled touch run used 390 px. Local browser checks use controlled replies.
- In the refreshed public recording, the two Kesar pages were extracted. Both [English](screenshots/release-03.png) and [Hindi](screenshots/release-05.png) guides contained all six source sentences or their translations. The [Hindi assistant](screenshots/release-07.png) cited Friday on page 2. The missing budget got [no invented answer](screenshots/release-09.png). Verified all five answer keys and the retry against the notes. Date choices in the new retry are April 10, 12, 15 and 20 of 2025. The study plan included just the missed start date and cleared on a correct retry. [Analytics after refresh](screenshots/release-18.png) showed 80%, 83.33% (5/6) and a 90% average attempt score.
- All eight public views fit simulated touch widths of 320, 390 and 768 px. Mixed-page upload showed a [Hindi warning for page 2](screenshots/scan-warning-hi.png). A scan-only PDF returned HTTP 422 without overwriting the previous draft. Windows OCR read both sentences in a locally generated two-page English image-only PDF, including 37 mango trees and 250 litres. This computer had only en-GB OCR installed. The optional helper runs outside Render. Proofread its output before pasting. There is no hosted OCR or inferred PDF page reference for pasted text.
- ADB listed no connected phone. These tests used desktop Chrome and touch emulation. That earlier run did not test the native picker, physical Android or TalkBack.
- The new public demo decoded end to end as H.264 at 1440 × 810, 1,600 frames and exactly 160 seconds. Reviewed a frame from each of the 20 scenes and checked all captions against the draft and SRT. English captions are burned in. There is no audio track.

### Public slow-network follow-up

The 390 px public touch session used 350 ms latency and constrained bandwidth. The Hindi summary needed one retry after HTTP 502. Both guides loaded and language switching restored the correct results. All six assistant checks passed. Both languages returned 37 mango trees on page 1 and Friday on page 2, and declined the missing budget. The five-question score, one-topic revision, correct retry and [saved results](screenshots/touch-390-progress.png) passed. Intermittent provider errors and cold starts remain possible.

## Historical release 550271d · 21 December 2026

At the earlier audit the Render Free service reported [550271d1acc0](https://github.com/nainmanoj713-cyber/StudySpark-AI/commit/550271d1acc087ac903831a08eb16eadb075d6db) at /health with AI configured. Screenshots and video at the current paths have since been refreshed. [Captioned MP4](StudySpark-Demo.mp4) · [English transcript](StudySpark-Demo.srt) · [Android checklist](MOBILE.md).

### Public Gemini checks

In clean Chrome sessions I compared every displayed overview, key concept and revision entry in the four guides below to the source. Each entry counts once, including an overview containing several sentences. Repeated facts are counted for display fidelity, not as independent observations. Coverage counts distinct source sentences represented anywhere in the guide.

| Material | Language | Supported entries | Sentence coverage |
|---|---|---|---|
| [Kesar PDF](Kesar.pdf) | [English](screenshots/release-03.png) | 5/5 | 5/6 |
| Kesar PDF | [Hindi](screenshots/release-05.png) | 5/5 | 5/6 |
| Cedar notes | [English](screenshots/cedar-English.png) | 6/6 | 5/5 |
| Cedar notes | [Hindi](screenshots/cedar-Hindi.png) | 5/5 | 5/5 |

All 21 displayed items in this small sample matched their source. Coverage was 20/22 sentence-language pairs. Both Kesar guides omitted the line about six blue tanks. They retained 250 litres per tank, Mira, 12 April 2025, 37 mango trees, 14 lemon trees and Friday water **levels**. Neither invented a purpose. Cedar preserved the experiment name, tray identifiers, 17 bean seeds, 29 pea seeds, 40 millilitres daily, darkness for tray A and six hours of light for tray B. Earlier local runs produced a literal translation of Cedar, validation rejections and repeated provider 503s. These results describe the four returned public guides, not availability or general accuracy.

The [Hindi answer](screenshots/release-07.png) cited Friday on page 2. The [English budget question](screenshots/release-09.png) returned no answer and no invented source. Five quiz keys (date, mango count, leader, volume and weekday) plus the one retry key agreed with the PDF. One incorrect distractor was an impossible date, 37 April. The demo deliberately missed the first item. The [review plan](screenshots/release-mobile-14.png) contained only the date. Correcting it cleared the plan after reload. [Analytics](screenshots/release-18.png) showed 80% first attempt, 83.33% overall (5/6), and 90% mean attempt score. One public summary action returned 503 before a subsequent request succeeded. This refers to the older video.

### Additional live touch run

The complete 390 px touch workflow also passed on the public URL under the same slower network simulation. [English](screenshots/touch-390-English.png) covered 5/6 source sentences and [Hindi](screenshots/touch-390-Hindi.png) covered 6/6 after one 503 retry. All 11 additional displayed entries were supported. Across all six final guides this gives **32/32 supported displayed entries and 31/34 sentence coverage**. Two source documents, repeated entries and manual grading limit generalization. Failed requests are separate from these accuracy counts.

The assistant returned 37 mango trees on page 1 and [Friday on page 2](screenshots/touch-390-source-hi.png) in both languages. Both [English](screenshots/touch-390-unknown.png) and [Hindi](screenshots/touch-390-unknown-hi.png) declined the missing budget. All six additional quiz and retry keys agreed with the source, including 37 + 14 trees and 6 × 250 litres. The single missed date cleared after retry. [Scores after refresh](screenshots/touch-390-progress.png) matched the desktop run.

### Performance and reliability

Chrome navigation to visible dashboard, in seconds, on the same computer. These are small samples affected by network and hosting conditions.

| Measurement | Prior e118617 | New 550271d |
|---|---|---|
| First visit after inactivity | 28.632 | 14.122 |
| Two warm visits | 1.559, 1.140 | 0.620, 0.670 |
| Warm mean | 1.350 | 0.645 |
| First visit after deployment health check | n/a | 0.897 |

The first baseline navigation received an initial 503 from the hosting layer and reached the dashboard after startup. The new health check warmed the host before the 0.897 s sample. After more than 16 minutes of inactivity, the release also began with an HTTP 503, reached the dashboard and then returned HTTP 200 on two further visits (0.772 and 0.674 seconds). Cold samples are one per build. The two warm means differ by about 52%. Do not infer a guaranteed speedup. The icon asset served on page load fell from 527,953 bytes to 16,283 bytes before compression. The old licensed bundle remains available locally. Versioned assets can be reused for one day. Startup no longer waits for an extra health call. PDF text length is accumulated in one pass while preserving extraction limits.

### Verification and boundaries

- 13 Flask tests passed. HTTP 500/502/503/504 retries are bounded and jittered. A 429 triggers cooldown without a model switch. A long Retry-After is passed back. These cases were exercised with controlled HTTP responses. The real provider also returned 503s. Real quota was never deliberately exhausted.
- Three local Chrome suites passed. Eight views at 320, 375, 390, 768, 1024 and 1440 px, Hindi and English, light and dark, stale results, history migration, unreadable local storage, duplicate submissions, offline recovery and scoring were exercised. The four-width local Kesar test used fixtures. A second full local Kesar run passed with simulated touch and slow networking at 320, 390 and 768 px.
- The public touch simulation used 350 ms added latency, 95,000 bytes/s down and 40,000 bytes/s up. Chrome visited all eight views at 320, 390 and 768 px and reloaded the saved Cedar note at 390 px. No physical Android phone was available. TalkBack and a real device's file picker remain unverified.
- The server keeps credentials out of browser responses. No tracked .env or common key patterns were found in the release scan. This is a targeted regression check. Rate limiting and cooldown are per process. Uploaded PDFs require selectable text. Mixed scans can lose content. Clearing browser storage removes progress. Cross-language meaning, proper names, plausible distractors and genuinely equivalent topic names still need human review.

## Earlier audit · e118617

The [deployed application](https://studyspark-ai-y5dl.onrender.com/) previously ran commit [e118617](https://github.com/nainmanoj713-cyber/StudySpark-AI/commit/e1186172250875856617e10c84f3e3377d80169a). The earlier release sections below are historical.

- In a clean history, four right out of five scored 80%. One correct retry gave 5/6 overall accuracy (83.33%) and an equal-weight average attempt score of 90%. First attempt means the earliest saved attempt across all notes in this browser. The per-note revision list contained only the missed start date and was empty after the retry and reload.
- The local Chrome audit checked that a case and spacing variant of Project Start Date resolves within the same note. Mango and lemon counts stayed separate. Unit symbols, short acronyms and arbitrary synonyms require care. Matching is deliberately conservative.
- Local Flask tests exercised 20 requests per IP and 60 per process in a minute, followed by recovery after 61 seconds. Provider quota and timeout errors were simulated. Chrome showed both localized 429 messages and re-enabled the controls. No public load test or deliberate quota exhaustion.
- Clean Chrome sessions used the public URL and the same two-page PDF. At 1440, 320 and 390 px the complete flow ran on e4a7405. At 768 px a budget request timed out after the quiz and retry. The full 768 px rerun passed on e118617. In each completed flow, both languages returned 37 mango trees with the page 1 quote, Friday with the page 2 quote, and no answer or source for the missing budget. This gives 16 supported and 8 unsupported checks across the completed runs.
- The only application change between those builds was the summary instruction. Initial Hindi guides inferred irrigation or water collection. With e118617 we retested extraction, language-specific samples, English and Hindi generation and cache switching. A desktop summary returned HTTP 502, a 768 px summary needed a retry after HTTP 504 and a 320 px request returned 504 then 502. These service errors are real failures even when a later run succeeds. All four widths eventually returned both guides. None of the four new Hindi overviews added irrigation or water collection. **Partial factual failure** in the [320 px English overview](screenshots/final-320-English.png) — “water usage” is different from the measured “water levels.” Exact quote validation and prompt changes cannot guarantee faithful paraphrases.

| CSS pixels | Guides | Miss and retry | Analytics | Assistant |
|---|---|---|---|---|
| 1440 | [English](screenshots/final-1440-English.png) · [Hindi](screenshots/final-1440-Hindi.png) | [results](screenshots/final-1440-results.png) · [plan](screenshots/final-1440-plan.png) | [progress](screenshots/final-1440-progress.png) · [progress-hi](screenshots/final-1440-progress-hi.png) | [source-hi](screenshots/final-1440-source-hi.png) · [unknown](screenshots/final-1440-unknown.png) |
| 320 | [English](screenshots/final-320-English.png) · [Hindi](screenshots/final-320-Hindi.png) | [results](screenshots/final-320-results.png) · [plan](screenshots/final-320-plan.png) | [progress](screenshots/final-320-progress.png) · [progress-hi](screenshots/final-320-progress-hi.png) | [source-hi](screenshots/final-320-source-hi.png) · [unknown](screenshots/final-320-unknown.png) |
| 390 | [English](screenshots/final-390-English.png) · [Hindi](screenshots/final-390-Hindi.png) | [results](screenshots/final-390-results.png) · [plan](screenshots/final-390-plan.png) | [progress](screenshots/final-390-progress.png) · [progress-hi](screenshots/final-390-progress-hi.png) | [source-hi](screenshots/final-390-source-hi.png) · [unknown](screenshots/final-390-unknown.png) |
| 768 | [English](screenshots/final-768-English.png) · [Hindi](screenshots/final-768-Hindi.png) | [results](screenshots/final-768-results.png) · [plan](screenshots/final-768-plan.png) | [progress](screenshots/final-768-progress.png) · [progress-hi](screenshots/final-768-progress-hi.png) | [source-hi](screenshots/final-768-source-hi.png) · [unknown](screenshots/final-768-unknown.png) |

## Findings and changes

- A single legacy list put a Hindi document on the English dashboard. Original sample IDs, titles, text and sample flags must match before migration. Renamed examples and personal material are preserved. The locale persists on this device.
- A single summary slot could display the previous language. Results now belong to a note and language, provider mode and exact text. Changing selection cancels the browser request. A server call already underway can still consume quota.
- PDF extraction used to lose page breaks. Physical pages now stay separate. A unique match gets a page label. Repeated and spanning quotes have no inferred page. Editing the extracted text disables the original page association.
- Revision lists now rank unresolved concepts by the number of missed attempts per note. The plan shows source evidence and previous versus latest scores. The latest attempt covering a topic determines whether it remains open. This is a review queue, not a mastery estimate.
- Material selection stays available during generation. Submission controls disable while waiting. Interface text, recovery notices and the three original examples have English and Hindi versions. The selected notes, generated content and prior attempt evidence retain their original text.
- Quiz validation compares choices and prompts after normalizing case, spacing and punctuation. Prompts distinguish recall, relationships and application. A script check catches some wrong-language output. Exact matching cannot establish semantic accuracy, scientific correctness or a unique defensible answer in every case.

## Automated evidence

- Thirteen Flask unit tests cover input lengths, Hindi notes, demo tasks, malformed and oversized uploads, unsupported types, image-only pages, duplicate choices, missing evidence, malformed model replies, throttling, timeouts and request headers. Provider failures are simulated.
- Chrome ran the original browser suite with synthetic input, a demo server and a stubbed model. It covers note editing, deletion within the test profile, safe rendering, persistence, scoring, revision, assistant lookup, keyboard submission, reduced motion and theme switching.
- The Chrome audit tested migration, edits, personal notes, refresh, network failure, disabled submission and two delayed responses after switching language or document. It checked eight views at 320, 375, 390, 768, 1024 and 1440 CSS pixels. No horizontal document overflow was detected. These are browser viewport tests, not physical-device or assistive-technology certification.
- The Kesar browser test uses synthetic controlled responses locally. Its live variant uses real Gemini responses. It deliberately chooses the returned correct index on four questions and a different index on one to test scoring. The responses need separate human-readable review.

## Verified application release 781decf

Render and the public health endpoint reported revision 781decf74afb with Gemini enabled. Git's remote branch matched the full application commit 781decf74afb119cc2c719cc3905a080409d3da4. A clean browser checked the same eight views in English and Hindi at all six requested widths. The app, repository, README, STATUS, DEVPOST, Kesar PDF and screenshot directory returned HTTP 200.

The second production run verified both summaries, language-specific cache reuse, a date, mango count, leader, per-tank capacity and Friday quiz, the one-item plan, a differently phrased retry and scores after refresh. The Hindi guide used Hindi terms for the tree types, units and project leader. The assistant answered 13 of 14 checks as expected on the first attempt. The final Hindi capacity request returned HTTP 504. A new session reimported the same PDF, retried that one request and got HTTP 200 with 250 लीटर and the English quote on page 2. All 14 expected outcomes below were thus observed, with one retry. These tests do not guarantee future responses.

[English](screenshots/kesar-English.png) · [Hindi](screenshots/kesar-Hindi.png) · [Page 2 evidence](screenshots/kesar-capacity-hi.png) · [Review plan](screenshots/kesar-plan.png) · [Analytics](screenshots/kesar-progress.png)

## Earlier public release ee4302b

At the earlier audit the Render Free service reported ee4302bdbacb. A fresh Chrome profile imported the two-page PDF and generated guides in both languages. Switching back recovered each guide. The first Hindi overview retained some English nouns and the first retry repeated the question. Follow-up changes give explicit Devanagari instructions and supply the missed question for rephrasing.

| Prompt | English result | Hindi result | Evidence |
|---|---|---|---|
| Mango trees | 37 | 37 | Page 1 |
| Lemon trees | 14 | 14 | Page 1 |
| Leader | Mira | मीरा | Page 1 |
| Measurement day | Friday | शुक्रवार | Page 2 |
| Blue tanks | 6 | 6 | Page 2 |
| Each tank | 250 litres | 250 लीटर | Page 2 |
| Budget | Unavailable | Unavailable | No citation |

All 14 assistant checks passed. The five quiz answers covered the start date, mango count, leader, total capacity (6 × 250 = 1,500 litres) and Friday measurements. A deliberate date error scored 4/5. One item appeared on the plan. The correct retry cleared that item. After refresh the two scores were 80% and 100%, a difference of 20 percentage points. The app displayed 90% because attempts count equally. Pooled accuracy would be 5/6. Neither measure establishes long-term retention.

A separate clean production pass checked all eight screens at the same six widths in both languages. The app returned HTTP 200. The GitHub API lookup appended to that layout check did not return a SHA. Git remote verification is tracked separately.

## Judging and eligibility

The [written rules](https://slayy-hacks.devpost.com/rules) and [overview](https://slayy-hacks.devpost.com/) assign 25% each to innovation and technical implementation, 20% to impact and 15% each to responsible AI and UX/presentation. The separate Judging Criteria block on the overview instead lists 30 points each for innovation and technical execution and 20 each for UX and presentation/impact. No assumption about which rubric prevails.

Show the source-backed retry first, then the missing budget answer and language switch. Keep the original PDF visible for verification. Explain equal weighting and the small sample. Actual learning gains would require a consented delayed-recall study.

The [prize listing](https://slayy-hacks.devpost.com/) describes a $500 Best Beginner Hack for the highest scoring project made entirely by first-time hackathon participants. The eligibility panel also lists students above the legal age of majority in their country, geographic restrictions and no companies or professional organizations. Solo participation is permitted. The participant reports this is their first hackathon and they are competing solo. Personal eligibility still needs confirmation.

The participant confirmed the [December 25, 2026 deadline](https://slayy-hacks.devpost.com/details/dates).

No Devpost entry has been submitted. No paid service was activated. The participant retains final review and submission.
