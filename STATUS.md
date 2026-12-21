# StudySpark AI · verification and submission notes

[Public app](https://studyspark-ai-y5dl.onrender.com/) · [Release identifier](https://studyspark-ai-y5dl.onrender.com/health) · [Test input](Kesar.pdf) · [Devpost story and 160-second script](DEVPOST.md)

## Findings and changes

- A single legacy list put a Hindi document on the English dashboard. Original sample IDs, titles, text and sample flags must match before migration. Renamed examples and personal material are preserved. The locale persists on this device.
- A single summary slot could display the previous language. Results now belong to a note and language, provider mode and exact text. Changing selection cancels the browser request. A server call already underway can still consume quota.
- PDF extraction used to lose page breaks. Physical pages now stay separate. A unique match gets a page label. Repeated and spanning quotes have no inferred page. Editing the extracted text disables the original page association.
- Revision lists now rank unresolved concepts by the number of missed attempts per note. The plan shows source evidence and previous versus latest scores. The latest attempt covering a topic determines whether it remains open. This is a review queue, not a mastery estimate.
- Material selection stays available during generation. Submission controls disable while waiting. Interface text, recovery notices and the three original examples have English and Hindi versions. The selected notes, generated content and prior attempt evidence retain their original text.
- Quiz validation compares choices and prompts after normalizing case, spacing and punctuation. Prompts distinguish recall, relationships and application. A script check catches some wrong-language output. Exact matching cannot establish semantic accuracy, scientific correctness or a unique defensible answer in every case.

## Automated evidence

- Eight Flask unit tests cover input lengths, Hindi notes, demo tasks, malformed and oversized uploads, unsupported types, image-only pages, duplicate choices, missing evidence, malformed model replies, throttling, timeouts and request headers. Provider failures are simulated.
- Chrome ran the original browser suite with synthetic input, a demo server and a stubbed model. It covers note editing, deletion within the test profile, safe rendering, persistence, scoring, revision, assistant lookup, keyboard submission, reduced motion and theme switching.
- The Chrome audit tested migration, edits, personal notes, refresh, network failure, disabled submission and two delayed responses after switching language or document. It checked eight views at 320, 375, 390, 768, 1024 and 1440 CSS pixels. No horizontal document overflow was detected. These are browser viewport tests, not physical-device or assistive-technology certification.
- The Kesar browser test uses synthetic controlled responses locally. Its live variant uses real Gemini responses. It deliberately chooses the returned correct index on four questions and a different index on one to test scoring. The responses need separate human-readable review.

## Verified application release 781decf

Render and the public health endpoint reported revision 781decf74afb with Gemini enabled. Git's remote branch matched the full application commit 781decf74afb119cc2c719cc3905a080409d3da4. A clean browser checked the same eight views in English and Hindi at all six requested widths. The app, repository, README, STATUS, DEVPOST, Kesar PDF and screenshot directory returned HTTP 200.

The second production run verified both summaries, language-specific cache reuse, a date, mango count, leader, per-tank capacity and Friday quiz, the one-item plan, a differently phrased retry and scores after refresh. The Hindi guide used Hindi terms for the tree types, units and project leader. The assistant answered 13 of 14 checks as expected on the first attempt. The final Hindi capacity request returned HTTP 504. A new session reimported the same PDF, retried that one request and got HTTP 200 with 250 लीटर and the English quote on page 2. All 14 expected outcomes below were thus observed, with one retry. These tests do not guarantee future responses.

[English](screenshots/kesar-English.png) · [Hindi](screenshots/kesar-Hindi.png) · [Page 2 evidence](screenshots/kesar-capacity-hi.png) · [Review plan](screenshots/kesar-plan.png) · [Analytics](screenshots/kesar-progress.png)

## Earlier public release ee4302b

The existing Render Free service reported ee4302bdbacb. A fresh Chrome profile imported the two-page PDF and generated guides in both languages. Switching back recovered each guide. The first Hindi overview retained some English nouns and the first retry repeated the question. Follow-up changes give explicit Devanagari instructions and supply the missed question for rephrasing.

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

The [prize listing](https://slayy-hacks.devpost.com/) describes a $500 Best Beginner Hack for the highest scoring project made entirely by first-time hackathon participants. The eligibility panel also lists students above the legal age of majority in their country, geographic restrictions and no companies or professional organizations. Solo participation is permitted. First-time status and personal eligibility are unconfirmed.

The [schedule](https://slayy-hacks.devpost.com/details/dates) lists December 25, 2026 at 5 pm EST and judging December 26–30. The overview header matches, but its narrative and the rules state December 7. The overview also directs participants to the displayed Devpost time. A formal extension has not been established. Confirm with the organizer before relying on either date.

No Devpost entry has been submitted. No paid service was activated. Recording and approval remain with the participant.
