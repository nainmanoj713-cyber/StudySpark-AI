const $ = (s) => document.querySelector(s),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icon = (n) => sparkIcons[n] || "",
  btn = (id, label, i = "", cls = "") =>
    '<button class="' +
    cls +
    '" data-do="' +
    esc(id) +
    '">' +
    (i ? icon(i) : "") +
    label +
    "</button>";
const legacy = [
  [
    "Photosynthesis",
    "Plants use photosynthesis to convert sunlight into chemical energy. Chlorophyll absorbs light in the chloroplasts of plant cells. The light reactions split water and release oxygen. The Calvin cycle uses carbon dioxide to produce sugars. Stomata are tiny pores that allow gases to enter and leave a leaf. Roots absorb water and minerals from the soil. Glucose stores energy in chemical bonds.",
  ],
  [
    "Newton’s Laws of Motion",
    "Inertia is the tendency of an object to resist changes in motion. A net force causes acceleration. Mass measures resistance to acceleration. Force equals mass multiplied by acceleration. Every action has an equal and opposite reaction. Friction opposes relative movement between surfaces.",
  ],
  [
    "जल चक्र",
    "सूर्य की गर्मी से पानी का वाष्पीकरण होता है। जलवाष्प ठंडी होकर छोटी बूंदों में बदल जाती है। संघनन से बादल बनते हैं। वर्षा से पानी धरती पर वापस आता है। नदियाँ पानी को समुद्र तक ले जाती हैं। भूमि के नीचे जमा जल को भूजल कहते हैं।",
  ],
].map(([title, notes], id) => ({ title, notes, id, sample: true }));
const library = {
  English: [
    legacy[0],
    { ...legacy[1], title: "Newton's Laws of Motion" },
    {
      title: "Water Cycle",
      notes:
        "The Sun’s heat causes water to evaporate. Water vapor cools and turns into tiny droplets. Condensation forms clouds. Rain returns water to Earth. Rivers carry water to the sea. Water stored below the ground is called groundwater.",
    },
  ],
  Hindi: [
    {
      title: "प्रकाश संश्लेषण",
      notes:
        "प्रकाश संश्लेषण में पौधे सूर्य की प्रकाश ऊर्जा को रासायनिक ऊर्जा में बदलते हैं। पादप कोशिकाओं के हरितलवकों में क्लोरोफिल प्रकाश को अवशोषित करता है। प्रकाशीय अभिक्रियाओं में जल का विघटन होता है और ऑक्सीजन निकलती है। कैल्विन चक्र में कार्बन डाइऑक्साइड से शर्करा बनती है। रंध्र पत्ती के छोटे छिद्र हैं जिनसे गैसों का आदान-प्रदान होता है। जड़ें मिट्टी से जल और खनिज सोखती हैं। ग्लूकोज़ के रासायनिक बंधों में ऊर्जा संचित रहती है।",
    },
    {
      title: "न्यूटन के गति के नियम",
      notes:
        "जड़त्व किसी वस्तु की गति की अवस्था में बदलाव का विरोध करने की प्रवृत्ति है। परिणामी बल से त्वरण उत्पन्न होता है। द्रव्यमान त्वरण के प्रतिरोध का माप है। परिणामी बल द्रव्यमान और त्वरण के गुणनफल के बराबर होता है। हर क्रिया की बराबर और विपरीत प्रतिक्रिया होती है। घर्षण दो सतहों के बीच सापेक्ष गति का विरोध करता है।",
    },
    legacy[2],
  ],
};
function localizeSamples() {
  for (const s of db.sets) {
    if (!s.sample || !Number.isInteger(s.id) || !legacy[s.id]) continue;
    const matches = [legacy, library.English, library.Hindi].some(
      (list) => list[s.id].title === s.title && list[s.id].notes === s.notes,
    );
    if (matches) {
      const { title, notes } = library[db.lang][s.id];
      Object.assign(s, { title, notes });
    } else s.sample = false;
  }
}
// A note owns its cache. Text edits create a new identity; localized editions
// store their exact source text alongside the result to detect later changes.
const cacheKey = () => db.lang + (ai ? ":gemini-v2" : ":demo");
function cached() {
  const entry = set.summaries?.[cacheKey()];
  return entry?.notes === set.notes ? entry.result : null;
}
const pages = [
  "Dashboard",
  "My Notes",
  "AI Summary",
  "Quiz Generator",
  "AI Assistant",
  "Analytics",
  "Smart Revision",
  "Settings",
];
const icons = [
  "layout-dashboard",
  "notebook-text",
  "file-text",
  "brain",
  "messages-square",
  "chart-no-axes-column",
  "target",
  "settings",
];
let storageBlocked = false;
function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem("spark") || "null");
    if (saved && (!Array.isArray(saved.sets) || !Array.isArray(saved.runs)))
      throw Error();
    return saved;
  } catch {
    storageBlocked = true;
    return null;
  }
}
let db = loadHistory() || {
    sets: structuredClone(legacy),
    runs: [],
    lang: "English",
  },
  page = 0,
  set = db.sets[0],
  ai = document.documentElement.dataset.ai === "1",
  quiz = null,
  answers = [],
  chat = [],
  timer,
  pending,
  imported;
localizeSamples();
const save = () => {
  try {
    if (storageBlocked) throw Error();
    localStorage.spark = JSON.stringify(db);
  } catch {
    warn("Browser storage full. Changes will last only this session.");
  }
};
function warn(msg) {
  clearTimeout(timer);
  $("#toast").textContent = t(msg);
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 6000);
}
const average = (rs) =>
  rs.length
    ? Math.round(rs.reduce((a, r) => a + r.score, 0) / rs.length) + "%"
    : "—";
// Match display variants within a note. Preserve symbols, short units and
// mixed-case identifiers. A shared quote alone does not identify a concept.
function topicKey(label) {
  return label
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .replace(/\b(?:[A-Z][a-z]{2,}|[A-Z]{4,})\b/g, (word) => word.toLowerCase());
}
function weak(s) {
  const status = new Map();
  for (const run of db.runs) {
    if (run.id !== s.id) continue;
    const missed = new Map();
    for (const [label, miss] of run.topics) {
      const key = topicKey(label);
      if (miss) missed.set(key, label);
      else if (!missed.has(key)) missed.set(key, null);
    }
    for (const [key, label] of missed) status.set(key, label);
  }
  return [...status.values()]
    .filter(Boolean)
    .sort((a, b) => missesFor(s, b) - missesFor(s, a));
}
function accuracy(runs) {
  const answers = runs.flatMap((r) => r.topics);
  const right = answers.filter(([, miss]) => !miss).length;
  return answers.length
    ? `<strong>${((100 * right) / answers.length).toFixed(2)}%</strong>${right} / ${answers.length}`
    : "<strong>—</strong>";
}
function missesFor(s, topic) {
  return db.runs.filter(
    (r) =>
      r.id === s.id &&
      r.topics.some(
        ([name, miss]) => topicKey(name) === topicKey(topic) && miss,
      ),
  ).length;
}
const select = (id, options, value) =>
  '<select aria-label="' +
  id +
  '" id="' +
  id +
  '">' +
  options
    .map(
      ([k, v]) =>
        '<option value="' +
        esc(k) +
        '" ' +
        (k == value ? "selected" : "") +
        ">" +
        esc(v) +
        "</option>",
    )
    .join("") +
  "</select>";
function notesList(all = false) {
  if (!db.sets.length)
    return (
      "<section>" +
      t("Paste your first note or import a PDF to start studying.") +
      "</section>"
    );
  return (
    '<section class="list">' +
    db.sets
      .slice(0, all ? undefined : 3)
      .map((s, i) =>
        btn(
          "open" + s.id,
          '<span class="tile t' +
            (i % 3) +
            '">' +
            icon(
              ["leaf", "atom", "droplets"][s.sample ? s.id : 9] || "file-text",
            ) +
            '</span><span class="grow">' +
            esc(s.title) +
            "<small>" +
            (s.sample ? t("Sample notes") : esc(s.date)) +
            " · " +
            s.notes.trim().split(/\s+/).length +
            " " +
            t("words") +
            "</small></span>" +
            icon("chevron-right"),
          "",
          "row",
        ),
      )
      .join("") +
    "</section>"
  );
}
function dashboard() {
  return (
    '<div class="hero"><div><b>' +
    icon("sparkles") +
    (ai ? t("Your AI study companion") : t("Your study companion")) +
    "</b><h1>" +
    t("Ready to study?") +
    "</h1><p>" +
    t("Turn your notes into summaries, quizzes, and smarter revision.") +
    '</p><div class="flex">' +
    btn("add", t("Add notes"), "plus", "primary") +
    btn("pdf", t("Upload PDF"), "upload", "secondary") +
    '</div></div><img alt="" src="/static/books.svg"></div>' +
    "<h2>" +
    t("Quick actions") +
    '</h2><div class="grid">' +
    [
      t("Summarize notes"),
      t("Generate quiz"),
      ai ? t("Ask AI") : t("Search notes"),
    ]
      .map((label, i) =>
        btn(
          "p" + (2 + i),
          '<div class="flex"><span class="tile t' +
            i +
            '">' +
            icon(icons[2 + i]) +
            "</span>" +
            icon("arrow-up-right") +
            "</div><strong>" +
            label +
            "</strong><small>" +
            [
              ai
                ? t("Get key points and definitions")
                : t("Review key passages"),
              t("Test yourself with custom quizzes"),
              ai
                ? t("Chat with your study material")
                : t("Find answers by keyword"),
            ][i] +
            "</small>",
          "",
          "card",
        ),
      )
      .join("") +
    "</div>" +
    '<div class="cols"><div><div class="flex"><h2>' +
    t("Recent notes") +
    "</h2>" +
    btn("p1", t("View all") + icon("arrow-right"), "", "link") +
    "</div>" +
    notesList() +
    "</div><div><h2>" +
    t("Your progress") +
    "</h2><section>" +
    [
      [t("Quizzes taken"), db.runs.length, "list-checks"],
      [
        tr("Average attempt score", "प्रति प्रयास औसत अंक"),
        average(db.runs),
        "chart-column",
      ],
      [
        t("Topics to revise"),
        db.sets.reduce((a, s) => a + weak(s).length, 0),
        "target",
      ],
    ]
      .map(
        ([l, v, i]) =>
          '<div class="stat">' +
          icon(i) +
          l +
          "<strong>" +
          v +
          "</strong></div>",
      )
      .join("") +
    btn("p5", t("View analytics") + icon("arrow-right"), "", "link") +
    "</section></div></div>"
  );
}
function reference(s, source) {
  if (!source || !s.pdfPages) return "";
  const norm = (x) => x.replace(/\s+/gu, " ").trim();
  const matches = s.pdfPages.flatMap((p, i) =>
    norm(p).includes(norm(source)) ? [i + 1] : [],
  );
  return matches.length === 1 ? " · " + tr("Page ", "पृष्ठ ") + matches[0] : "";
}
function evidence(source) {
  return source
    ? "<details><summary>" +
        t("View source passage") +
        reference(set, source) +
        "</summary><blockquote>" +
        esc(source) +
        "</blockquote></details>"
    : "";
}
function heading(title, text) {
  return (
    '<div class="heading"><span class="tile t' +
    (page % 3) +
    '">' +
    icon(icons[page]) +
    "</span><div><h2>" +
    title +
    "</h2><small>" +
    text +
    "</small></div></div>"
  );
}
function review(s) {
  const misses = weak(s);
  const runs = db.runs.filter((r) => r.id === s.id);
  const frequency = (t) => missesFor(s, t);
  return (
    "<section><h3>" +
    esc(s.title) +
    "</h3>" +
    comparison(runs) +
    "<p>" +
    tr(
      "Start with the most frequently missed concept. Recall it, check the passage, then retry. A correct retry removes it from this list.",
      "सबसे अधिक बार छूटे विषय से शुरू करें। याद करके मूल अंश देखें और फिर अभ्यास करें। सही उत्तर देने पर विषय सूची से हट जाएगा।",
    ) +
    "</p>" +
    misses
      .map((t, i) => {
        const run = db.runs
          .slice()
          .reverse()
          .find(
            (r) =>
              r.id === s.id &&
              r.topics.some(([x]) => topicKey(x) === topicKey(t)),
          );
        const index = run.topics.findIndex(
          ([x, m]) => topicKey(x) === topicKey(t) && m,
        );
        const quote = run.sources?.[index],
          explanation = run.explanations?.[index];
        return (
          "<details><summary>" +
          (i + 1) +
          ". " +
          esc(t) +
          " · " +
          tr("Misses", "गलत प्रयास") +
          " " +
          frequency(t) +
          reference(s, quote) +
          "</summary>" +
          (explanation && explanation !== quote
            ? "<p>" + esc(explanation) + "</p>"
            : "") +
          (quote
            ? "<blockquote>" + esc(quote) + "</blockquote>"
            : "<p>" +
              tr(
                "Open the original notes to review this attempt.",
                "इस प्रयास के लिए मूल नोट्स खोलें।",
              ) +
              "</p>") +
          "</details>"
        );
      })
      .join("") +
    '<div class="flex">' +
    btn("open" + s.id, t("Read notes"), "book-open") +
    btn("practice" + s.id, t("Practice weak topics"), "target", "primary") +
    "</div></section>"
  );
}
function comparison(runs) {
  if (runs.length < 2) return "";
  const [before, after] = runs.slice(-2);
  const change = after.score - before.score;
  return (
    '<p class="compare">' +
    tr("Previous", "पिछला") +
    " " +
    before.score +
    "% → " +
    t("Latest") +
    " " +
    after.score +
    "% (" +
    (change > 0 ? "+" : "") +
    change +
    tr(" percentage points", " प्रतिशत अंक") +
    ")</p>"
  );
}
function tool() {
  if (!set) return "";
  const intro =
    '<section class="source"><b>' +
    icon("book-open") +
    t("Study material") +
    '</b><div class="flex">' +
    select(
      "material",
      db.sets.map((s) => [s.id, s.title]),
      set.id,
    ) +
    btn("add", t("Add notes"), "plus", "primary") +
    "</div><details><summary>" +
    t("Preview notes") +
    "</summary><blockquote>" +
    esc(set.notes) +
    "</blockquote></details><small>" +
    (ai
      ? t(
          "Selected notes and questions are sent to Gemini. Check answers against the source.",
        )
      : t(
          "Demo mode · Uses excerpts, missing words and keyword search in the original language.",
        )) +
    "</small></section>";
  if (page === 2) {
    const a = cached();
    return (
      intro +
      '<section><div class="flex">' +
      heading(
        t("Study guide"),
        !a
          ? tr(
              "No English guide saved. Generate one for these notes.",
              "हिंदी सारांश अभी सहेजा नहीं गया है। इन नोट्स का सारांश बनाएँ।",
            )
          : ai
            ? t("Overview, definitions and takeaways")
            : t("Extract key sentences for a quick review."),
      ) +
      btn(
        "summary",
        a ? t("Regenerate") : t("Generate summary"),
        "sparkles",
        "primary",
      ) +
      "</div></section>" +
      (a
        ? "<section><b>" +
          esc(a.mode) +
          "</b><h2>" +
          t("Overview") +
          "</h2>" +
          esc(a.summary) +
          evidence(a.source) +
          ["concepts", "revision"]
            .map(
              (k, i) =>
                "<h2>" +
                [t("Key concepts"), t("Revision notes")][i] +
                "</h2><ul>" +
                a[k]
                  .map(
                    (x, i) =>
                      "<li>" +
                      esc(x) +
                      evidence(a.evidence?.[k]?.[i]) +
                      "</li>",
                  )
                  .join("") +
                "</ul>",
            )
            .join("") +
          btn("p3", t("Quiz me on this"), "brain", "primary") +
          "</section>"
        : "")
    );
  }
  if (page === 4)
    return (
      intro +
      "<section>" +
      heading(
        ai ? t("Ask about your notes") : t("Find a passage"),
        ai
          ? t("Ask a follow-up or check a source quotation.")
          : t(
              "Type a keyword from your notes. Demo mode returns matching sentences.",
            ),
      ) +
      chat
        .map(
          ([q, a, source]) =>
            '<div class="bubble">' +
            esc(q) +
            '</div><div class="response">' +
            esc(a) +
            evidence(source) +
            "</div>",
        )
        .join("") +
      '<form class="flex"><input required maxlength="800" aria-label="' +
      t("Question") +
      '" placeholder="' +
      t("Ask about your notes…") +
      '" id="question">' +
      btn("ask", t("Ask"), "send", "primary") +
      "</form></section>"
    );
  if (!quiz)
    return (
      intro +
      "<section>" +
      heading(
        t("Build your quiz"),
        ai
          ? t("Four choices per question, with evidence after scoring.")
          : t(
              "One blank per sentence. Difficulty changes how similar the choices are in length.",
            ),
      ) +
      '<div class="pair"><label>' +
      t("Difficulty") +
      select(
        "difficulty",
        ["Easy", "Medium", "Hard"].map((x) => [x, t(x)]),
        "Medium",
      ) +
      "</label><label>" +
      t("Questions") +
      select(
        "count",
        Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]),
        5,
      ) +
      "</label></div>" +
      btn("quiz", t("Start quiz"), "play", "primary") +
      "</section>"
    );
  let q = quiz[answers.length];
  if (q)
    return (
      '<section class="exam"><div class="flex"><b>' +
      esc(set.title) +
      "</b><small>" +
      t("Question") +
      " " +
      (answers.length + 1) +
      " / " +
      quiz.length +
      '</small></div><progress aria-label="' +
      t("Question") +
      '" value="' +
      (answers.length + 1) +
      '" max="' +
      quiz.length +
      '"></progress><h2>' +
      esc(q.question) +
      "</h2>" +
      q.options
        .map((x, i) =>
          btn(
            "answer" + i,
            '<span class="key">' + "ABCD"[i] + "</span>" + esc(x),
            "",
            "option",
          ),
        )
        .join("") +
      "</section>"
    );
  return (
    "<section><b>" +
    t("Quiz results") +
    " · " +
    db.runs.at(-1).score +
    "%</b><h2>" +
    answers.filter((x, i) => quiz[i].correct === x).length +
    " / " +
    quiz.length +
    tr(" correct", " सही") +
    '</h2><div class="flex">' +
    btn("p6", t("Smart revision"), "target", "primary") +
    btn("p3", t("New quiz"), "rotate-ccw") +
    "</div>" +
    quiz
      .map(
        (q, i) =>
          '<hr><strong class="' +
          (q.correct === answers[i] ? "pass" : "miss") +
          '">' +
          (q.correct === answers[i] ? t("✓ Correct") : t("✗ Review")) +
          " · " +
          esc(q.topic) +
          "</strong><p>" +
          esc(q.question) +
          "</p>" +
          t("Your answer") +
          " — " +
          esc(q.options[answers[i]]) +
          "<br>" +
          t("Correct answer") +
          " — " +
          esc(q.options[q.correct]) +
          "<p>" +
          esc(q.explanation) +
          "</p>" +
          (q.source !== q.explanation ? evidence(q.source) : ""),
      )
      .join("") +
    "</section>"
  );
}
function content() {
  if (!page) return dashboard();
  if (page === 7)
    return (
      "<section>" +
      heading(
        t("Study preferences"),
        tr(
          "Personal notes and source quotations stay in their original language.",
          "आपके निजी नोट्स और मूल अंश अपनी भाषा में ही रहेंगे।",
        ),
      ) +
      "<label>" +
      tr("Language", "भाषा") +
      select(
        "language",
        [
          ["English", "English"],
          ["Hindi", "हिन्दी"],
        ],
        db.lang,
      ) +
      "</label>" +
      btn("theme", t("Switch theme"), "sun") +
      "</section><section>" +
      heading(t("Privacy and storage"), t("Saved on this device")) +
      "<p>" +
      tr(
        "This browser stores notes, summaries, quiz questions, scores and review passages. Our server extracts PDF text. In Gemini mode Google receives the selected text and relevant context, such as recent questions and replies or missed questions and practice topics. Avoid private material.",
        "नोट्स, सारांश, प्रश्न, अंक और दोहराई के अंश इस ब्राउज़र में सहेजे जाते हैं। सर्वर पीडीएफ से पाठ निकालता है। Gemini मोड में चुना हुआ पाठ और काम के अनुसार हाल के सवाल-जवाब या गलत किए गए प्रश्न और अभ्यास के विषय Google को भेजे जाते हैं। निजी जानकारी न डालें।",
      ) +
      "</p>" +
      btn("clear", t("Clear local data"), "trash-2") +
      "</section>"
    );
  if (page === 1)
    return (
      '<div class="flex">' +
      heading(
        t("Study library"),
        t("Open a note to edit it or generate a summary."),
      ) +
      btn("add", t("Add notes"), "plus", "primary") +
      "</div>" +
      notesList(true)
    );
  if (!db.sets.length) return btn("add", t("Add notes"), "plus", "primary");
  if (page === 5)
    return (
      "<section>" +
      heading(
        t("Quiz history"),
        db.runs.length
          ? tr(
              "All saved attempts · Newest first",
              "सभी सहेजे गए प्रयास · नवीनतम पहले",
            )
          : t(
              "Complete a quiz to see your scores and track what needs practice.",
            ),
      ) +
      (db.runs.length
        ? '<div class="metrics"><span>' +
          tr("First-attempt score", "पहले प्रयास के अंक") +
          "<strong>" +
          db.runs[0].score +
          "%</strong></span><span>" +
          tr("Overall accuracy", "कुल सटीकता") +
          accuracy(db.runs) +
          "</span><span>" +
          tr("Average attempt score", "प्रति प्रयास औसत अंक") +
          "<strong>" +
          average(db.runs) +
          "</strong></span></div>" +
          comparison(db.runs) +
          "<small>" +
          tr(
            "Overall accuracy counts each answer equally. The average gives each attempt equal weight, including shorter retries.",
            "कुल सटीकता में हर उत्तर का समान महत्व है। औसत में छोटे अभ्यास समेत हर प्रयास बराबर गिना जाता है।",
          ) +
          "</small>"
        : "") +
      db.runs
        .slice()
        .reverse()
        .map(
          (r) =>
            "<p>" +
            esc(db.sets.find((s) => s.id === r.id)?.title || r.title) +
            " · " +
            esc(r.date) +
            " · " +
            r.score +
            "% · " +
            r.topics.length +
            tr(r.topics.length === 1 ? " question" : " questions", " प्रश्न") +
            '</p><progress aria-label="' +
            t("Quiz score") +
            '" value="' +
            r.score +
            '" max="100"></progress>',
        )
        .join("") +
      '<div class="flex">' +
      btn("p3", t("Take a quiz"), "brain", "primary") +
      btn("p6", t("Review missed topics"), "target") +
      "</div>" +
      "</section>"
    );
  if (page === 6)
    return db.sets.some((s) => weak(s).length)
      ? heading(
          tr("Your study plan", "आपकी अध्ययन योजना"),
          tr(
            "Review by note, then practice up to ten topics per round.",
            "हर नोट के विषय दोहराएँ और एक बार में दस तक विषयों का अभ्यास करें।",
          ),
        ) +
          db.sets
            .filter((s) => weak(s).length)
            .map(review)
            .join("")
      : "<section>" +
          heading(
            t("No missed topics"),
            db.runs.length
              ? t("Your review list is clear. Try a harder quiz next.")
              : t("Take a quiz to build a personal review list."),
          ) +
          btn("p3", t("Generate quiz"), "brain", "primary") +
          "</section>";
  return tool();
}
function render() {
  document.documentElement.lang = hindi() ? "hi" : "en";
  pages[2] = ai ? "AI Summary" : "Summary";
  pages[4] = ai ? "AI Assistant" : "Note Search";
  document.body.classList.toggle("dark", !!db.dark);
  $("aside").innerHTML =
    '<div class="logo"><span>' +
    icon("sparkles") +
    "</span>StudySpark <b>AI</b></div>" +
    pages
      .map(
        (name, i) =>
          (i === 0
            ? "<small>" + t("Workspace") + "</small>"
            : i === 5
              ? "<small>" + t("Progress") + "</small>"
              : "") +
          btn("p" + i, t(name), icons[i], page === i ? "active" : ""),
      )
      .join("");
  $("header").innerHTML =
    btn("menu", "", "menu") +
    "<h2>" +
    t(pages[page]) +
    '</h2><div class="grow"></div>' +
    btn("p7", ai ? "Gemini AI" : t("Demo mode"), "sparkles", "badge") +
    btn("theme", "", db.dark ? "sun" : "moon") +
    btn("switch", tr("हिंदी", "EN"), "globe");
  $("[data-do=switch]").ariaLabel = tr("Switch to Hindi", "अंग्रेज़ी चुनें");
  $("[data-do=menu]").ariaLabel = t("Menu");
  $("[data-do=menu]").setAttribute(
    "aria-expanded",
    String(document.body.classList.contains("menu")),
  );
  $("header [data-do=theme]").ariaLabel = t("Theme");
  $("#view").innerHTML = content();
  $("#view").classList.toggle("workspace", page !== 0);
  $("aside .active").setAttribute("aria-current", "page");
}
function editor(s) {
  imported = s?.pdfPages;
  const d = $("dialog");
  d.innerHTML =
    '<div class="flex"><h2>' +
    t(s ? "Study notes" : "Add notes") +
    "</h2>" +
    btn("close", t("Close"), "x") +
    '</div><input id="title" maxlength="90" aria-label="' +
    t("Title") +
    '" placeholder="' +
    t("Note title") +
    '" value="' +
    esc(s?.title || "") +
    '"><label class="upload">' +
    icon("upload") +
    t("Import a PDF · up to 5 MB, 40 pages") +
    '<input id="file" type="file" accept=".pdf"></label><p id="scanNotice" role="status" hidden></p><textarea id="notes" aria-label="' +
    t("Notes") +
    '" maxlength="30000" placeholder="' +
    t("Paste at least 30 characters…") +
    '">' +
    esc(s?.notes || "") +
    '</textarea><div class="flex">' +
    btn("save", t("Save notes"), "check", "primary") +
    (s
      ? btn("summarize", t("Summarize"), "sparkles") +
        btn("remove", t("Delete"), "trash")
      : "") +
    "</div>";
  d.dataset.id = s?.id ?? "";
  d.append($("#toast"));
  d.showModal();
}
const dialog = $("dialog");
dialog.onclose = () => {
  if (pending && dialog.inert) cancelRequest();
  document.body.append($("#toast"));
};
function cancelRequest() {
  pending?.abort();
  pending = null;
  document.body.classList.remove("busy");
  $("#working").hidden = true;
  $("#view").removeAttribute("aria-busy");
  dialog.inert = false;
  document.body.append($("#working"));
  document.querySelectorAll("[data-wait]").forEach((b) => {
    b.disabled = false;
    delete b.dataset.wait;
  });
}
function changeLanguage(lang) {
  $("#toast").hidden = true;
  cancelRequest();
  reset();
  db.lang = lang;
  localizeSamples();
  save();
  render();
}
async function api(path, data) {
  const file = data instanceof FormData;
  const controller = new AbortController();
  pending = controller;
  if (file) dialog.append($("#working"));
  dialog.inert = file;
  $("#working").hidden = false;
  $("#working").textContent = file
    ? tr("Reading PDF pages…", "पीडीएफ के पृष्ठ पढ़ रहे हैं…")
    : tr("Preparing your study material…", "अध्ययन सामग्री तैयार हो रही है…");
  const slow = setTimeout(() => {
    if (controller === pending)
      $("#working").textContent = tr(
        "Still working. Please wait before trying again.",
        "अनुरोध जारी है। कृपया प्रतीक्षा करें।",
      );
  }, 9000);
  $("#view").setAttribute("aria-busy", "true");
  document.querySelectorAll("#view button, #question").forEach((b) => {
    b.disabled = true;
    b.dataset.wait = "1";
  });
  document.body.classList.add("busy");
  try {
    let r = await fetch("/" + path, {
      method: "POST",
      headers: {
        "X-StudySpark": "1",
        ...(file ? {} : { "Content-Type": "application/json" }),
      },
      body: file ? data : JSON.stringify(data),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(55000)]),
    });
    let result = await r.json().catch(() => {
      throw Error("Server unavailable. Try again shortly.");
    });
    if (controller !== pending) throw new DOMException("", "AbortError");
    if (!r.ok) {
      const wait = Number(r.headers.get("Retry-After"));
      if (wait > 0) {
        const err = Error(
          t(result.error) +
            tr(
              " Retry after " + wait + " seconds.",
              " " + wait + " सेकंड बाद प्रयास करें।",
            ),
        );
        err.localized = true;
        throw err;
      }
      throw Error(result.error);
    }
    return result;
  } catch (err) {
    if (controller !== pending) throw new DOMException("", "AbortError");
    if (err.localized) throw err;
    if (err.name === "TimeoutError")
      throw Error(
        tr(
          "Request timed out. Try shorter notes.",
          "समय समाप्त हो गया। छोटे नोट्स आज़माएँ।",
        ),
      );
    if (err instanceof TypeError)
      throw Error(
        tr(
          "Connection lost. Reconnect and try again.",
          "कनेक्शन टूट गया। इंटरनेट जाँचकर फिर प्रयास करें।",
        ),
      );
    if (hindi() && !translations[err.message])
      throw Error(
        err.message.startsWith("Demo can")
          ? t("Add more detail or request fewer questions.")
          : t("Server unavailable. Try again shortly."),
      );
    throw err;
  } finally {
    clearTimeout(slow);
    if (controller === pending) cancelRequest();
  }
}
function reset() {
  quiz = null;
  answers = [];
  chat = [];
}
async function act(id) {
  if (!id) return;
  if (id === "switch") return changeLanguage(tr("Hindi", "English"));
  if (pending && !/^p\d$/.test(id) && id !== "menu" && id !== "theme") return;
  if (id === "menu") {
    const opened = document.body.classList.toggle("menu");
    $("[data-do=menu]").setAttribute("aria-expanded", String(opened));
    if (opened) $("aside .active").focus();
    return;
  }
  document.body.classList.remove("menu");
  if (id === "theme") {
    db.dark = !db.dark;
    save();
    document.body.classList.toggle("dark", db.dark);
    $("header [data-do=theme]").innerHTML = icon(db.dark ? "sun" : "moon");

    return;
  }
  if (/^p\d/.test(id)) {
    cancelRequest();
    page = +id[1];
    reset();
    window.scrollTo(0, 0);
  }
  if (id.startsWith("open"))
    return editor(db.sets.find((s) => s.id == id.slice(4)));
  if (["add", "pdf"].includes(id)) {
    editor();
    if (id === "pdf") $("#file").click();
    return;
  }
  if (id === "close") return dialog.close();
  if (id === "remove") {
    if (!confirm(t("Delete these notes and their quiz history?"))) return;
    db.sets = db.sets.filter((s) => s.id != dialog.dataset.id);
    db.runs = db.runs.filter((r) => r.id != dialog.dataset.id);
    set = db.sets[0];
    dialog.close();
    reset();
  }
  if (id === "clear" && confirm(t("Erase all saved notes and progress?"))) {
    localStorage.removeItem("spark");
    location.reload();
    return;
  }
  if (["save", "summarize"].includes(id)) {
    let notes = $("#notes").value.trim(),
      title = $("#title").value.trim() || t("Untitled notes");
    if (notes.length < 30 || notes.length > 30000)
      return warn("Use 30 to 30,000 characters.");
    let old = db.sets.find((s) => String(s.id) === dialog.dataset.id);
    if (
      old &&
      old.notes !== notes &&
      db.runs.some((r) => r.id === old.id) &&
      !confirm(
        t(
          "Replacing the text will reset quiz history for this note. Continue?",
        ),
      )
    )
      return;
    set =
      old?.notes === notes
        ? { ...old, title }
        : {
            id: Date.now(),
            notes,
            title,
            date: new Date().toLocaleDateString(),
          };
    if (imported?.join("\n\n").trim() === notes) set.pdfPages = imported;
    if (old && old.id !== set.id)
      db.runs = db.runs.filter((r) => r.id !== old.id);
    db.sets = [set, ...db.sets.filter((s) => s !== old)];
    dialog.close();
    reset();
    page = 2;
    save();
    render();
    warn(tr("Notes saved", "नोट्स सहेजे गए"));
    if (id === "summarize") id = "summary";
  }
  if (id.startsWith("practice")) {
    set = db.sets.find((s) => s.id == id.slice(8));
    reset();
  }
  const study = (task, extra = {}) =>
    api("study/" + task, { notes: set.notes, lang: db.lang, ...extra });
  if (id === "summary") {
    const target = set,
      key = cacheKey(),
      notes = set.notes;
    const result = await study("summary");
    if (target !== set || key !== cacheKey() || notes !== set.notes) return;
    result.mode = ai
      ? tr("Gemini · English", "Gemini · हिंदी")
      : tr("Demo · excerpts", "डेमो · मूल अंश");
    target.summaries ??= {};
    target.summaries[key] = { notes, result };
  }
  if (id === "ask") {
    let q = $("#question").value.trim();
    if (!q) return warn("Enter a question or keyword first.");
    const a = await study("chat", {
      history: [
        ...chat.slice(-8).map(([question, answer]) =>
          ai
            ? JSON.stringify({
                question,
                answer: answer.slice(0, 3000),
              }).slice(0, 5000)
            : question,
        ),
        q,
      ],
    });
    chat.push([q, a.answer, a.source]);
  }
  if (id === "quiz" || id.startsWith("practice")) {
    const focus = id === "quiz" ? [] : weak(set).slice(0, 10);
    const previous = focus
      .map((topic) => {
        const run = db.runs.findLast(
          (r) =>
            r.id === set.id &&
            r.topics.some(
              ([name, miss]) => topicKey(name) === topicKey(topic) && miss,
            ),
        );
        return run?.questions?.[
          run.topics.findIndex(
            ([name, miss]) => topicKey(name) === topicKey(topic) && miss,
          )
        ];
      })
      .filter(Boolean);
    quiz = (
      await study("quiz", {
        count: focus.length || +$("#count").value,
        level: focus.length ? "Medium" : $("#difficulty").value,
        focus,
        history: previous,
      })
    ).questions;
    page = 3;
    answers = [];
  }
  if (id.startsWith("answer")) {
    if (!quiz || answers.length >= quiz.length) return;
    answers.push(+id.slice(6));
    if (answers.length === quiz.length) {
      const topics = quiz.map((q, i) => [q.topic, q.correct !== answers[i]]);
      db.runs.push({
        id: set.id,
        title: set.title,
        date: new Date().toLocaleDateString(),
        topics,
        questions: quiz.map((q) => q.question),
        explanations: quiz.map((q) => q.explanation),
        sources: quiz.map((q) => q.source || q.explanation),
        score: Math.round(
          (100 * topics.filter((x) => !x[1]).length) / topics.length,
        ),
      });
    }
  }
  save();
  render();
  if (id === "quiz" || id.startsWith("practice") || id.startsWith("answer")) {
    window.scrollTo(0, 0);
    const heading = $("#view h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  if (id === "ask") $("#question").focus();
}
function closeMenu() {
  document.body.classList.remove("menu");
  $("[data-do=menu]")?.setAttribute("aria-expanded", "false");
}
document.onkeydown = (e) => {
  if (e.key === "Escape" && document.body.classList.contains("menu")) {
    closeMenu();
    $("[data-do=menu]").focus();
  }
};
document.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    e.preventDefault();
    act(b.dataset.do).catch((e) => {
      if (e.name !== "AbortError") warn(e.message);
    });
  } else closeMenu();
};
dialog.oncancel = (e) => {
  if (document.body.classList.contains("busy")) e.preventDefault();
};
document.onsubmit = (e) => {
  e.preventDefault();
  act("ask").catch((e) => {
    if (e.name !== "AbortError") warn(e.message);
  });
};
document.onchange = async (e) => {
  let { id, value, files } = e.target;
  if (id === "file" && files[0]) {
    const f = files[0],
      fd = new FormData();
    e.target.value = "";
    if (f.size > 5 * 1024 * 1024) return warn("Choose a PDF up to 5 MB.");
    fd.append("file", f);
    try {
      let r = await api("pdf", fd);
      $("#notes").value = r.notes;
      imported = r.pages;
      const notice = $("#scanNotice");
      notice.hidden = !r.emptyPages?.length;
      notice.textContent = notice.hidden
        ? ""
        : tr(
            "No selectable text on pages ",
            "इन पृष्ठों पर चयन योग्य पाठ नहीं मिला — ",
          ) +
          r.emptyPages.join(", ") +
          tr(
            ". Review the PDF and paste missing text before saving.",
            "। सहेजने से पहले मूल पीडीएफ जाँचें और छूटा पाठ पेस्ट करें।",
          );
      $("#title").value = f.name.slice(0, -4).slice(0, 90);
    } catch (err) {
      if (err.name !== "AbortError") warn(err.message);
    }
  }
  if (id === "language") {
    changeLanguage(value);
  }
  if (id === "material") {
    cancelRequest();
    set = db.sets.find((s) => s.id == value);
    reset();
    render();
  }
};
render();
if (storageBlocked)
  warn(
    "Browser storage unavailable. Existing data was left untouched. Changes are temporary.",
  );
