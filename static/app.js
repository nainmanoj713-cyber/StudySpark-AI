const $ = (s) => document.querySelector(s),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  btn = (id, label, i = "", cls = "") =>
    '<button class="' +
    cls +
    '" data-do="' +
    esc(id) +
    '">' +
    (i ? icon(i) : "") +
    label +
    "</button>";
const samples = [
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
let db = JSON.parse(localStorage.spark || "null") || {
    sets: samples,
    runs: [],
    lang: "English",
  },
  page = 0,
  set = db.sets[0],
  ai = false,
  quiz = null,
  answers = [],
  chat = [],
  timer;
const save = () => {
  try {
    localStorage.spark = JSON.stringify(db);
  } catch {
    warn("Browser storage full. Changes will last only this session.");
  }
};
function warn(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 6000);
}
const average = (rs) =>
  rs.length
    ? Math.round(rs.reduce((a, r) => a + r.score, 0) / rs.length) + "%"
    : "—";
function weak(s) {
  const status = new Map();
  db.runs
    .filter((r) => r.id === s.id)
    .forEach((r) =>
      r.topics.forEach(([t]) =>
        status.set(
          t,
          r.topics.some(([name, miss]) => name === t && miss),
        ),
      ),
    );
  return [...status].filter((x) => x[1]).map((x) => x[0]);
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
    return "<section>Paste your first note or import a PDF to start studying.</section>";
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
            (s.sample ? "Sample notes" : esc(s.date)) +
            " · " +
            s.notes.trim().split(/\s+/).length +
            " words</small></span>" +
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
    (ai ? " Your AI study companion" : " Your study companion") +
    '</b><h1>Ready to study?</h1><p>Turn your notes into summaries, quizzes, and smarter revision.</p><div class="flex">' +
    btn("add", "Add notes", "plus", "primary") +
    btn("pdf", "Upload PDF", "upload", "secondary") +
    '</div></div><img alt="" src="/static/books.svg"></div>' +
    '<h2>Quick actions</h2><div class="grid">' +
    ["Summarize notes", "Generate quiz", ai ? "Ask AI" : "Search notes"]
      .map((t, i) =>
        btn(
          "p" + (2 + i),
          '<div class="flex"><span class="tile t' +
            i +
            '">' +
            icon(icons[2 + i]) +
            "</span>" +
            icon("arrow-up-right") +
            "</div><strong>" +
            t +
            "</strong><small>" +
            [
              ai ? "Get key points and definitions" : "Review key passages",
              "Test yourself with custom quizzes",
              ai ? "Chat with your study material" : "Find answers by keyword",
            ][i] +
            "</small>",
          "",
          "card",
        ),
      )
      .join("") +
    "</div>" +
    '<div class="cols"><div><div class="flex"><h2>Recent notes</h2>' +
    btn("p1", "View all " + icon("arrow-right"), "", "link") +
    "</div>" +
    notesList() +
    "</div><div><h2>Your progress</h2><section>" +
    [
      ["Quizzes taken", db.runs.length, "list-checks"],
      ["Average score", average(db.runs), "chart-column"],
      [
        "Topics to revise",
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
    btn("p5", "View analytics " + icon("arrow-right"), "", "link") +
    "</section></div></div>"
  );
}
function evidence(source) {
  return source
    ? "<details><summary>View source passage</summary><blockquote>" +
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
  return (
    "<section><h3>" +
    esc(s.title) +
    "</h3><p>Recall each concept, then reveal the original passage to check yourself.</p>" +
    misses
      .map((t) => {
        const run = db.runs
          .slice()
          .reverse()
          .find((r) => r.id === s.id && r.topics.some(([x]) => x === t));
        const quote =
          run.sources?.[run.topics.findIndex(([x, m]) => x === t && m)];
        return (
          "<details><summary>" +
          esc(t) +
          "</summary><blockquote>" +
          esc(quote || s.notes) +
          "</blockquote></details>"
        );
      })
      .join("") +
    '<div class="flex">' +
    btn("open" + s.id, "Read notes", "book-open") +
    btn("practice" + s.id, "Practice weak topics", "target", "primary") +
    "</div></section>"
  );
}
function tool() {
  if (!set) return "";
  const intro =
    '<section class="source"><b>' +
    icon("book-open") +
    ' Study material</b><div class="flex">' +
    select(
      "material",
      db.sets.map((s) => [s.id, s.title]),
      set.id,
    ) +
    btn("add", "Add notes", "plus", "primary") +
    "</div><details><summary>Preview notes</summary><blockquote>" +
    esc(set.notes) +
    "</blockquote></details><small>" +
    (ai
      ? "Selected notes and questions are sent to Gemini. Check answers against the source."
      : "Demo mode · Uses excerpts, missing words and keyword search in the original language.") +
    "</small></section>";
  if (page === 2) {
    const a = set.summary;
    return (
      intro +
      '<section><div class="flex">' +
      heading(
        "Study guide",
        ai
          ? "Overview, definitions and takeaways"
          : "Extract key sentences for a quick review.",
      ) +
      btn(
        "summary",
        a ? "Regenerate" : "Generate summary",
        "sparkles",
        "primary",
      ) +
      "</div></section>" +
      (a
        ? "<section><b>" +
          esc(a.mode) +
          "</b><h2>Overview</h2>" +
          esc(a.summary) +
          evidence(a.source) +
          ["concepts", "revision"]
            .map(
              (k, i) =>
                "<h2>" +
                ["Key concepts", "Revision notes"][i] +
                "</h2><ul>" +
                a[k].map((x) => "<li>" + esc(x) + "</li>").join("") +
                "</ul>",
            )
            .join("") +
          btn("p3", "Quiz me on this", "brain", "primary") +
          "</section>"
        : "")
    );
  }
  if (page === 4)
    return (
      intro +
      "<section>" +
      heading(
        ai ? "Ask about your notes" : "Find a passage",
        ai
          ? "Ask a follow-up or check a source quotation."
          : "Type a keyword from your notes. Demo mode returns matching sentences.",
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
      '<form class="flex"><input required maxlength="800" aria-label="Question" placeholder="Ask about your notes…" id="question">' +
      btn("ask", "Ask", "send", "primary") +
      "</form></section>"
    );
  if (!quiz)
    return (
      intro +
      "<section>" +
      heading(
        "Build your quiz",
        ai
          ? "Four choices per question, with evidence after scoring."
          : "One blank per sentence. Difficulty changes how similar the choices are in length.",
      ) +
      '<div class="pair"><label>Difficulty' +
      select(
        "difficulty",
        ["Easy", "Medium", "Hard"].map((x) => [x, x]),
        "Medium",
      ) +
      "</label><label>Questions" +
      select(
        "count",
        Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]),
        5,
      ) +
      "</label></div>" +
      btn("quiz", "Start quiz", "play", "primary") +
      "</section>"
    );
  let q = quiz[answers.length];
  if (q)
    return (
      '<section class="exam"><div class="flex"><b>' +
      esc(set.title) +
      "</b><small>Question " +
      (answers.length + 1) +
      " of " +
      quiz.length +
      '</small></div><progress aria-label="Question" value="' +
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
    "<section><b>Quiz results · " +
    db.runs.at(-1).score +
    "%</b><h2>" +
    answers.filter((x, i) => quiz[i].correct === x).length +
    " of " +
    quiz.length +
    ' correct</h2><div class="flex">' +
    btn("p6", "Smart revision", "target", "primary") +
    btn("p3", "New quiz", "rotate-ccw") +
    "</div>" +
    quiz
      .map(
        (q, i) =>
          '<hr><strong class="' +
          (q.correct === answers[i] ? "pass" : "miss") +
          '">' +
          (q.correct === answers[i] ? "✓ Correct" : "✗ Review") +
          " · " +
          esc(q.topic) +
          "</strong><p>" +
          esc(q.question) +
          "</p>Your answer — " +
          esc(q.options[answers[i]]) +
          "<br>Correct answer — " +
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
      heading("Study preferences", "Navigation stays in English.") +
      "<label>Study language (Gemini output and demo prompts)" +
      select(
        "language",
        [
          ["English", "English"],
          ["Hindi", "हिन्दी"],
        ],
        db.lang,
      ) +
      "</label>" +
      btn("theme", "Switch theme", "sun") +
      "</section><section>" +
      heading("Privacy and storage", "Saved on this device") +
      "<p>Notes, summaries and progress are saved in this browser. Flask processes study text and PDFs. In AI mode study requests also go to Google. Avoid sensitive material.</p>" +
      btn("clear", "Clear local data", "trash-2") +
      "</section>"
    );
  if (page === 1)
    return (
      '<div class="flex">' +
      heading(
        "Study library",
        "Open a note to edit it or generate a summary.",
      ) +
      btn("add", "Add notes", "plus", "primary") +
      "</div>" +
      notesList(true)
    );
  if (!db.sets.length) return btn("add", "Add notes", "plus", "primary");
  if (page === 5)
    return (
      "<section>" +
      heading(
        "Quiz history",
        db.runs.length
          ? "Recent attempts first · Each quiz counts equally"
          : "Complete a quiz to see your scores and track what needs practice.",
      ) +
      (db.runs.length
        ? '<div class="metrics"><span>Average<strong>' +
          average(db.runs) +
          "</strong></span><span>Latest<strong>" +
          db.runs.at(-1).score +
          "%</strong></span><span>Attempts<strong>" +
          db.runs.length +
          "</strong></span></div>"
        : "") +
      db.runs
        .slice()
        .reverse()
        .map(
          (r) =>
            "<p>" +
            esc(r.title) +
            " · " +
            esc(r.date) +
            " · " +
            r.score +
            "% · " +
            r.topics.length +
            ' Q</p><progress aria-label="Quiz score" value="' +
            r.score +
            '" max="100"></progress>',
        )
        .join("") +
      '<div class="flex">' +
      btn("p3", "Take a quiz", "brain", "primary") +
      btn("p6", "Review missed topics", "target") +
      "</div>" +
      "</section>"
    );
  if (page === 6)
    return db.sets.some((s) => weak(s).length)
      ? db.sets
          .filter((s) => weak(s).length)
          .map(review)
          .join("")
      : "<section>" +
          heading(
            "No missed topics",
            db.runs.length
              ? "Your review list is clear. Try a harder quiz next."
              : "Take a quiz to build a personal review list.",
          ) +
          btn("p3", "Generate quiz", "brain", "primary") +
          "</section>";
  return tool();
}
function render() {
  pages[2] = ai ? "AI Summary" : "Summary";
  pages[4] = ai ? "AI Assistant" : "Note Search";
  document.body.classList.toggle("dark", !!db.dark);
  $("aside").innerHTML =
    '<div class="logo"><span>' +
    icon("sparkles") +
    "</span>StudySpark <b>AI</b></div>" +
    pages
      .map(
        (t, i) =>
          (i === 0
            ? "<small>Workspace</small>"
            : i === 5
              ? "<small>Progress</small>"
              : "") + btn("p" + i, t, icons[i], page === i ? "active" : ""),
      )
      .join("");
  $("header").innerHTML =
    btn("menu", "", "menu") +
    "<h2>" +
    pages[page] +
    '</h2><div class="grow"></div>' +
    btn("p7", ai ? "Gemini AI" : "Demo mode", "sparkles", "badge") +
    btn("theme", "", db.dark ? "sun" : "moon") +
    btn("p7", db.lang === "English" ? "EN" : "हि", "globe");
  $("[data-do=menu]").ariaLabel = "Menu";
  $("[data-do=menu]").setAttribute(
    "aria-expanded",
    String(document.body.classList.contains("menu")),
  );
  $("header [data-do=theme]").ariaLabel = "Theme";
  $("#view").innerHTML = content();
  $("#view").classList.toggle("workspace", page !== 0);
  $("aside .active").setAttribute("aria-current", "page");
  lucide.createIcons();
}
function editor(s) {
  const d = $("dialog");
  d.innerHTML =
    '<div class="flex"><h2>' +
    (s ? "Study notes" : "Add notes") +
    "</h2>" +
    btn("close", "Close", "x") +
    '</div><input id="title" maxlength="90" aria-label="Title" placeholder="Note title" value="' +
    esc(s?.title || "") +
    '"><label>Import a PDF · up to 5 MB, 40 pages<input id="file" type="file" accept=".pdf"></label><textarea id="notes" aria-label="Notes" maxlength="30000" placeholder="Paste at least 30 characters…">' +
    esc(s?.notes || "") +
    '</textarea><div class="flex">' +
    btn("save", "Save notes", "check", "primary") +
    (s
      ? btn("summarize", "Summarize", "sparkles") +
        btn("remove", "Delete", "trash")
      : "") +
    "</div>";
  d.dataset.id = s?.id ?? "";
  d.append($("#toast"));
  d.showModal();
  lucide.createIcons();
}
const dialog = $("dialog");
dialog.onclose = () => document.body.append($("#toast"));
async function api(path, data) {
  const file = data instanceof FormData;
  dialog.open ? (dialog.inert = true) : ($("main").inert = true);
  document.body.classList.add("busy");
  try {
    let r = await fetch("/" + path, {
      method: "POST",
      headers: {
        "X-StudySpark": "1",
        ...(file ? {} : { "Content-Type": "application/json" }),
      },
      body: file ? data : JSON.stringify(data),
      signal: AbortSignal.timeout(55000),
    });
    let result = await r.json().catch(() => {
      throw Error("Server unavailable. Try again shortly.");
    });
    if (!r.ok) throw Error(result.error);
    return result;
  } finally {
    document.body.classList.remove("busy");
    dialog.inert = $("main").inert = false;
  }
}
function reset() {
  quiz = null;
  answers = [];
  chat = [];
}
async function act(id) {
  if (!id || document.body.classList.contains("busy")) return;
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
    lucide.createIcons();
    return;
  }
  if (/^p\d/.test(id)) {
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
    if (!confirm("Delete these notes and their quiz history?")) return;
    db.sets = db.sets.filter((s) => s.id != dialog.dataset.id);
    db.runs = db.runs.filter((r) => r.id != dialog.dataset.id);
    set = db.sets[0];
    dialog.close();
    reset();
  }
  if (id === "clear" && confirm("Erase all saved notes and progress?")) {
    localStorage.removeItem("spark");
    location.reload();
    return;
  }
  if (["save", "summarize"].includes(id)) {
    let notes = $("#notes").value.trim(),
      title = $("#title").value.trim() || "Untitled notes";
    if (notes.length < 30 || notes.length > 30000)
      return warn("Use 30 to 30,000 characters.");
    let old = db.sets.find((s) => String(s.id) === dialog.dataset.id);
    if (
      old &&
      old.notes !== notes &&
      db.runs.some((r) => r.id === old.id) &&
      !confirm(
        "Replacing the text will reset quiz history for this note. Continue?",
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
    if (old && old.id !== set.id)
      db.runs = db.runs.filter((r) => r.id !== old.id);
    db.sets = [set, ...db.sets.filter((s) => s !== old)];
    dialog.close();
    reset();
    page = 2;
    save();
    render();
    if (id === "summarize") id = "summary";
  }
  if (id.startsWith("practice")) {
    set = db.sets.find((s) => s.id == id.slice(8));
    reset();
  }
  const study = (task, extra = {}) =>
    api("study/" + task, { notes: set.notes, lang: db.lang, ...extra });
  if (id === "summary")
    set.summary = {
      ...(await study("summary")),
      mode: ai ? "Gemini · " + db.lang : "Demo · excerpts",
    };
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
    quiz = (
      await study("quiz", {
        count: focus.length || +$("#count").value,
        level: focus.length ? "Medium" : $("#difficulty").value,
        focus,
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
    act(b.dataset.do).catch((e) => warn(e.message));
  } else closeMenu();
};
dialog.oncancel = (e) => {
  if (document.body.classList.contains("busy")) e.preventDefault();
};
document.onsubmit = (e) => {
  e.preventDefault();
  act("ask").catch((e) => warn(e.message));
};
document.onchange = async (e) => {
  let { id, value, files } = e.target;
  if (id === "file" && files[0]) {
    const f = files[0],
      fd = new FormData();
    if (f.size > 5 * 1024 * 1024) return warn("Choose a PDF up to 5 MB.");
    fd.append("file", f);
    try {
      let r = await api("pdf", fd);
      $("#notes").value = r.notes;
      $("#title").value = f.name.slice(0, -4).slice(0, 90);
    } catch (err) {
      warn(err.message);
    }
  }
  if (id === "language") {
    db.lang = value;
    save();
    render();
  }
  if (id === "material") {
    set = db.sets.find((s) => s.id == value);
    reset();
    render();
  }
};
fetch("/health")
  .then((r) => r.json())
  .then((r) => {
    ai = r.ai;
    render();
  })
  .catch(() => warn("Unable to reach StudySpark. Reload to retry."));
