const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`eduforge:${key}`)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`eduforge:${key}`, JSON.stringify(value)); } catch { toast("Your browser could not save this change."); }
  }
};

const state = {
  page: "home",
  name: store.get("name", "Alex Morgan"),
  mode: store.get("mode", "Beginner"),
  cardIndex: 0,
  showingAnswer: false,
  cards: store.get("cards", [
    { topic: "Physics · Newton's laws", question: "What keeps an object moving at a steady speed when no net force acts on it?", answer: "Inertia. An object keeps its state of motion unless an unbalanced external force changes it." },
    { topic: "Biology · Cells", question: "What is the main role of mitochondria in a cell?", answer: "They release usable energy from food through cellular respiration, producing most of the cell's ATP." },
    { topic: "Mathematics · Algebra", question: "What does it mean to solve an equation?", answer: "Find the value or values of the variable that make both sides of the equation equal." }
  ]),
  recall: store.get("recall", { reviewed: 0, correct: 0 })
};

const labels = { home: "Home", tutor: "AI tutor", learn: "Learn", progress: "Progress", profile: "My profile" };
const view = document.querySelector("#view");

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function setPage(page) {
  if (!labels[page] && page !== "studio") return;
  state.page = page;
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  document.querySelector("#crumb-current").textContent = page === "studio" ? "AI Studio" : labels[page];
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cardStat(title, value, note, icon) {
  return `<article class="stat-card"><div class="stat-top"><span>${title}</span><span class="stat-icon">${icon}</span></div><div class="stat-number">${value}</div><div class="stat-note">${note}</div></article>`;
}

function homePage() {
  const name = safe(state.name.split(" ")[0] || "Learner");
  const due = state.cards.length ? state.cards.length - (state.recall.reviewed % state.cards.length) : 0;
  const topicsExplored = new Set(state.cards.map(card => card.topic.split(" · ")[0])).size;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const day = new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(new Date()).toUpperCase();
  return `
    <div class="welcome-row">
      <div><div class="eyebrow">${day}, A FRESH START</div><h1>${greeting}, ${name} <span aria-hidden="true">✦</span></h1><p class="subheading">A little curiosity goes a long way. What will you explore today?</p></div>
      <div class="streak-pill"><span>✦</span> ${state.recall.reviewed > 0 ? "You're building momentum" : "Your first study session awaits"}</div>
    </div>
    <section class="hero" aria-label="Ask your AI tutor">
      <div class="hero-content"><div class="eyebrow">YOUR PERSONAL LEARNING SPACE</div><h2>Let's make something<br/>click today.</h2><p>Ask a question. Get a hint. Explore an idea.</p>
        <form class="question-box" id="home-question"><input name="question" aria-label="Ask a learning question" placeholder="What are you curious about?" required/><button class="send-button">Ask your tutor <span>↗</span></button></form>
      </div><div class="hero-orbit" aria-hidden="true">✳</div>
    </section>
    <div class="grid stats-grid">
      ${cardStat("Recall cards due", due, due ? "A quick review keeps ideas fresh" : "Nice work — you're all caught up", "▤")}
      ${cardStat("Recall accuracy", `${state.recall.reviewed ? Math.round(state.recall.correct / state.recall.reviewed * 100) : 0}%`, "Built from your review sessions", "◎")}
      ${cardStat("Topics explored", topicsExplored, "Keep following your curiosity", "✧")}
      ${cardStat("Study time this week", `${state.recall.reviewed * 5} min`, "Every focused moment counts", "◷")}
    </div>
    <div class="grid home-columns">
      <section><div class="section-heading"><h2>Pick up where you left off</h2><button class="text-button" data-page="learn">View learning space →</button></div>
        <article class="panel">
          ${lesson("✧","Forces & motion","Physics · 12 min left",68,"tutor")}
          ${lesson("⌘","Cell structure","Biology · 8 min left",42,"learn")}
        </article>
      </section>
      <section><div class="section-heading"><h2>Today's recall</h2><button class="text-button" data-page="learn">See all →</button></div>
        <article class="panel"><div class="recall-card"><div class="recall-top"><span>DAILY ACTIVE RECALL</span><span>${due} ${due === 1 ? "card" : "cards"} to go</span></div><strong>${due ? safe(state.cards[state.cardIndex % state.cards.length].question) : "You’ve reviewed today’s cards. Great work!"}</strong><div class="recall-foot"><span>Try to remember before you reveal</span><button class="primary-button" data-action="recall">Start recall <span>→</span></button></div></div></article>
      </section>
    </div>
    <div class="section-heading"><h2>A good next step</h2><span class="eyebrow">BASED ON YOUR LEARNING</span></div>
    <div class="grid recommend-grid">
      ${recommend("✳","Ask a why question","Go beyond the definition and understand what makes it true.","Explore with tutor","tutor")}
      ${recommend("◷","Refresh an old idea","A quick recall session can strengthen what you already know.","Review cards","learn")}
      ${recommend("⌁","Make a study plan","Set a realistic goal and leave room for breaks.","Open planner","studio")}
    </div>`;
}

function lesson(icon, title, meta, percent, page) {
  return `<div class="lesson-item"><div class="lesson-art">${icon}</div><div class="lesson-copy"><strong>${title}</strong><small>${meta}</small><div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div></div><button class="round-arrow" data-page="${page}" aria-label="Continue ${title}">→</button></div>`;
}

function recommend(icon, title, description, action, page) {
  return `<article class="recommend-card"><div class="recommend-icon">${icon}</div><h3>${title}</h3><p>${description}</p><button data-page="${page}">${action} →</button></article>`;
}

function tutorPage() {
  return `<div class="page-title-row"><div><div class="eyebrow">THINK IT THROUGH</div><h1>Your AI tutor</h1><p class="subheading">A patient learning companion that helps you find the reasoning.</p></div></div>
    <div class="tutor-layout">
      <section class="panel chat-panel">
        <div class="chat-header"><div class="tutor-avatar">✳</div><div><strong>EDUFORGE learning companion</strong><small>Ready when you are · text demo</small></div><span class="demo-tag">Local demo</span></div>
        <div class="chat-messages" id="chat-messages"><div class="message"><span class="message-label">YOUR TUTOR</span>Hi ${safe(state.name.split(" ")[0])}! Tell me what you're learning. I can offer a simple explanation and a question to help you check your understanding. This preview runs locally; connect an AI provider to enable live AI.</div></div>
        <form id="tutor-form" class="chat-form"><input name="question" aria-label="Message your tutor" placeholder="Ask a question or describe what feels tricky…" required/><button class="primary-button">Send ↗</button></form>
      </section>
      <aside class="side-stack">
        <section class="panel"><div class="panel-head"><div><h3>How should I teach?</h3><p>Choose an explanation level</p></div></div><div class="mode-list">${["Beginner","Intermediate","Advanced"].map(mode => `<button class="mode-button ${state.mode === mode ? "selected" : ""}" data-mode="${mode}"><span class="mode-dot"></span>${mode}</button>`).join("")}</div></section>
        <section class="panel"><div class="panel-head"><div><h3>Try a learning move</h3><p>Choose how you'd like to learn</p></div></div><div class="mode-list"><button class="mode-button" data-prompt="Give me a hint about"><span class="mode-dot"></span>Give me a hint</button><button class="mode-button" data-prompt="Ask me a question about"><span class="mode-dot"></span>Test my understanding</button><button class="mode-button" data-prompt="Explain with a real-world example of"><span class="mode-dot"></span>Use an example</button></div></section>
        <div class="notice">Demo mode: responses are generated from a small local set of learning examples. No message is sent to an AI service.</div>
      </aside>
    </div>`;
}

function learnPage() {
  const card = state.cards[state.cardIndex % state.cards.length];
  const progress = state.cards.length ? Math.min(100, Math.round(state.recall.reviewed / state.cards.length * 100)) : 0;
  return `<div class="page-title-row"><div><div class="eyebrow">REMEMBER MORE, WITH LESS CRAMMING</div><h1>Your learning space</h1><p class="subheading">Practice remembering first. Reveal the answer when you're ready.</p></div><button class="secondary-button" data-action="add-card">＋ Add a card</button></div>
    <div class="grid learn-grid">
      <section class="panel flashcard" id="flashcard">
        <div class="eyebrow">${safe(card.topic)} · CARD ${state.cardIndex + 1} OF ${state.cards.length}</div>
        ${state.showingAnswer ? `<p class="flashcard-answer">${safe(card.answer)}</p><p class="subheading">How well did you remember it?</p><div class="flash-controls"><button class="secondary-button" data-grade="again">Need another look</button><button class="primary-button" data-grade="remembered">I remembered it ✓</button></div>` : `<div class="flashcard-question">${safe(card.question)}</div><button class="primary-button" data-action="reveal">Reveal answer</button>`}
      </section>
      <aside class="panel"><div class="panel-head"><div><h3>Your recall today</h3><p>Progress comes from practice, not perfection.</p></div><span class="stat-icon">◷</span></div><div class="stat-number">${state.recall.reviewed}</div><p class="subheading">cards reviewed · ${state.recall.correct} remembered</p><div class="progress-track" style="height:7px;margin:17px 0 19px"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div class="panel-head"><div><h3>Up next</h3><p>A few ideas to revisit</p></div></div>
        <div class="queue-list">${state.cards.map((item, index) => `<div class="queue-item"><span class="queue-bullet"></span><div><strong>${safe(item.topic.split(" · ")[1] || item.topic)}</strong><small>${safe(item.topic.split(" · ")[0])}</small></div><em>${index === state.cardIndex % state.cards.length ? "Now" : "Today"}</em></div>`).join("")}</div>
      </aside>
    </div>
    <section class="panel" style="margin-top:15px"><div class="panel-head"><div><h3>Your personal library</h3><p>Recall cards stay on this device.</p></div></div>${state.cards.length ? state.cards.map((item, index) => lesson("▤", item.topic.split(" · ")[1] || item.topic, `${item.topic.split(" · ")[0]} · personal card`, 0, "learn")).join("") : '<p class="empty-state">Your library is empty. Add a card to get started.</p>'}</section>`;
}

function progressPage() {
  const total = state.recall.reviewed;
  const accuracy = total ? Math.round(state.recall.correct / total * 100) : 0;
  const bars = [24,39,31,55,43,70,Math.min(90, 22 + total * 9)];
  return `<div class="page-title-row"><div><div class="eyebrow">NOTICE YOUR OWN GROWTH</div><h1>Progress, your way</h1><p class="subheading">Your learning story is more than a score.</p></div><span class="streak-pill">Personal view · private</span></div>
    <div class="grid stats-grid">${cardStat("Cards reviewed",total,"A strong habit starts small","▤")}${cardStat("Recall accuracy",`${accuracy}%`,"Based on your own review history","◎")}${cardStat("Subjects in your library",new Set(state.cards.map(card=>card.topic.split(" · ")[0])).size,"Curiosity has no single path","✧")}${cardStat("Next review","Today","A gentle nudge to revisit ideas","◷")}</div>
    <div class="grid progress-grid" style="margin-top:15px">
      <section class="panel chart-panel"><div class="panel-head"><div><h3>Your learning rhythm</h3><p>A sample weekly view — personal tracking starts on this device.</p></div><span class="eyebrow">THIS WEEK</span></div><div class="chart" aria-label="Illustrative activity chart">${bars.map((height,index)=>`<div class="bar-wrap"><div class="bar" style="height:${height}%"></div><span class="bar-label">${["M","T","W","T","F","S","S"][index]}</span></div>`).join("")}</div></section>
      <section class="panel"><div class="panel-head"><div><h3>Recall confidence</h3><p>Your reviewed cards remembered</p></div></div><div class="donut-wrap"><div class="donut" style="background:conic-gradient(var(--purple) 0 ${accuracy}%,#eeedf7 ${accuracy}% 100%)"><div class="donut-copy"><strong>${accuracy}%</strong><small>remembered</small></div></div></div><div class="notice">This is a practice signal, not a measure of your ability or worth. Your data stays in this browser.</div></section>
      <section class="panel" style="grid-column:1/-1"><div class="panel-head"><div><h3>Topics in your library</h3><p>Pick one to keep exploring.</p></div><button class="text-button" data-page="learn">Open recall →</button></div><div class="subject-progress">${[...new Set(state.cards.map(card=>card.topic.split(" · ")[0]))].map((subject,index)=>`<div class="subject-row"><strong>${safe(subject)}</strong><span>${index === 0 && total ? "In progress" : "Ready to explore"}</span><div class="progress-track"><div class="progress-fill" style="width:${index === 0 && total ? Math.min(100,total*13) : 18}%"></div></div></div>`).join("")}</div></section>
    </div>`;
}

const tools = [
  ["✳","Text & explanations","Create learning notes and explanations.","Text studio"],
  ["⌕","Find real images","Discover open educational images with source links.","Image discovery"],
  ["✧","Generate images","Create original learning illustrations.","Image generation"],
  ["▷","Video lessons","Plan a narrated lesson or storyboard.","Video studio"],
  ["♫","Voice & audio","Listen to notes or practice speaking.","Voice studio"],
  ["▧","Documents","Build a study guide or worksheet.","Document studio"],
  ["◷","Study planner","Create a realistic revision schedule.","Study planner"],
  ["▥","Marks calculator","Calculate personal practice results.","Marks calculator"],
  ["▤","Presentations","Organize ideas into a slide outline.","Presentation studio"],
  ["⌘","Diagrams","Plan a concept map or visual explanation.","Diagram studio"],
  ["⌗","Research","Find reliable source material.","Research studio"],
  ["∑","Formula guide","Explore formulas and worked examples.","Formula studio"]
];

function studioPage() {
  return `<div class="page-title-row"><div><div class="eyebrow">ONE SPACE FOR IDEAS AND MAKING</div><h1>AI Studio</h1><p class="subheading">A home for your learning projects, creative tools, and academic helpers.</p></div><span class="demo-tag">Integration status: demo</span></div>
    <section class="hero" style="min-height:180px"><div class="hero-content" style="width:100%"><div class="eyebrow">START WITH AN IDEA</div><h2 style="margin-bottom:5px">What would you like to create?</h2><p>Choose a tool below. External AI services are not connected in this preview.</p><form class="question-box" id="studio-question"><input name="request" aria-label="Describe your project" placeholder="e.g. Help me plan a solar system revision guide…" required/><button class="send-button">Plan it ↗</button></form></div></section>
    <div class="section-heading"><h2>Explore the studio</h2><span class="subheading">Tools marked preview are not connected to providers.</span></div>
    <div class="grid studio-grid">${tools.map(([icon,title,description,action])=>`<article class="tool-card"><div class="tool-icon">${icon}</div><h3>${title}</h3><p>${description}</p><button data-tool="${safe(title)}">${action} →</button></article>`).join("")}</div>
    <div class="notice" style="margin-top:15px">This is a transparent product preview. Live AI, web search, image/video/audio generation, accounts, and cloud storage are not configured. Nothing entered here is sent to an external provider.</div>`;
}

function profilePage() {
  return `<div class="page-title-row"><div><div class="eyebrow">YOUR SPACE, YOUR PACE</div><h1>Profile & preferences</h1><p class="subheading">Make your learning space feel like yours.</p></div></div>
    <div class="grid profile-layout"><section class="panel profile-summary"><div class="profile-large">${safe(state.name.trim().charAt(0).toUpperCase() || "L")}</div><h3>${safe(state.name)}</h3><p>Curious learner · private profile</p><button class="secondary-button" data-action="edit-name">Edit name</button></section>
    <section class="panel"><div class="panel-head"><div><h3>Your preferences</h3><p>Saved locally in this browser.</p></div></div>
      <div class="setting-row"><div><strong>Explanation level</strong><small>Starting point for your tutor demo</small></div><select id="profile-mode">${["Beginner","Intermediate","Advanced"].map(mode=>`<option ${state.mode===mode?"selected":""}>${mode}</option>`).join("")}</select></div>
      <div class="setting-row"><div><strong>Color theme</strong><small>Choose light or dark appearance</small></div><button class="secondary-button theme-toggle">Toggle theme</button></div>
      <div class="setting-row"><div><strong>Learning data</strong><small>Clear saved cards and practice history from this browser</small></div><button class="secondary-button" data-action="clear-data">Clear local data</button></div>
      <div class="setting-row"><div><strong>Privacy</strong><small>No account or cloud sync is configured in this preview.</small></div><span class="demo-tag">On this device</span></div>
    </section></div>`;
}

function render() {
  const pages = { home: homePage, tutor: tutorPage, learn: learnPage, progress: progressPage, studio: studioPage, profile: profilePage };
  view.innerHTML = pages[state.page]();
}

function localTutorReply(question) {
  const text = question.toLowerCase();
  const beginner = state.mode === "Beginner";
  if (/newton|force|motion|inertia/.test(text)) return `Let's build the idea together. ${beginner ? "A force is a push or pull. If pushes and pulls balance out, the motion stays the same." : "Newton's first law describes inertia: with zero net external force, velocity remains constant."}\n\nPicture a book resting on a table. Gravity pulls it down, and the table pushes up with an equal force. What do you think would happen if the table's push disappeared?`;
  if (/cell|mitochond|biology/.test(text)) return `Think of a cell as a busy little city. Mitochondria help make ATP, a molecule cells use to power many of their activities. They do this through cellular respiration.\n\nA useful next question: why might muscle cells contain many mitochondria?`;
  if (/algebra|equation|variable/.test(text)) return `An equation is like a balanced scale: both sides have the same value. Solving it means finding the number that keeps that balance true.\n\nFor example, in x + 3 = 8, what could you remove from both sides to find x?`;
  if (/hint/.test(text)) return `Here's a hint: start by identifying what you already know, then ask what must be true for the two sides of the idea to balance. Try explaining your next step in your own words.`;
  return `Let's break "${question}" into a smaller idea first. ${beginner ? "Start with what the key words mean, then connect one idea at a time." : "First identify the core principle, then test how it applies to a concrete example."}\n\nWhat part feels least clear right now? This is a local preview response, not a live AI answer.`;
}

function addMessage(text, isUser) {
  const messages = document.querySelector("#chat-messages");
  if (!messages) return;
  const bubble = document.createElement("div");
  bubble.className = `message${isUser ? " user" : ""}`;
  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = isUser ? "YOU" : "YOUR TUTOR · LOCAL DEMO";
  bubble.append(label, document.createTextNode(text));
  messages.append(bubble);
  bubble.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

document.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { setPage(pageButton.dataset.page); return; }
  const modeButton = event.target.closest("[data-mode]");
  if (modeButton) {
    state.mode = modeButton.dataset.mode;
    store.set("mode", state.mode);
    render();
    return;
  }
  const promptButton = event.target.closest("[data-prompt]");
  if (promptButton) {
    const input = document.querySelector('#tutor-form input[name="question"]');
    input.value = `${promptButton.dataset.prompt} `;
    input.focus();
    return;
  }
  const gradeButton = event.target.closest("[data-grade]");
  if (gradeButton) {
    state.recall.reviewed += 1;
    if (gradeButton.dataset.grade === "remembered") state.recall.correct += 1;
    state.cardIndex = (state.cardIndex + 1) % state.cards.length;
    state.showingAnswer = false;
    store.set("recall", state.recall);
    render();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "recall") setPage("learn");
  if (action === "reveal") { state.showingAnswer = true; render(); }
  if (action === "add-card") addCard();
  if (action === "edit-name") editName();
  if (action === "clear-data") clearData();
  const tool = event.target.closest("[data-tool]");
  if (tool) handleTool(tool.dataset.tool);
  if (event.target.closest(".theme-toggle")) toggleTheme();
});

document.addEventListener("submit", event => {
  if (event.target.id === "home-question") {
    event.preventDefault();
    const question = new FormData(event.target).get("question");
    setPage("tutor");
    setTimeout(() => {
      const input = document.querySelector('#tutor-form input[name="question"]');
      input.value = question;
      document.querySelector("#tutor-form").requestSubmit();
    }, 0);
  }
  if (event.target.id === "tutor-form") {
    event.preventDefault();
    const question = String(new FormData(event.target).get("question")).trim();
    if (!question) return;
    addMessage(question, true);
    event.target.reset();
    setTimeout(() => addMessage(localTutorReply(question), false), 350);
  }
  if (event.target.id === "studio-question") {
    event.preventDefault();
    const request = String(new FormData(event.target).get("request")).trim();
    toast(`Project idea saved for planning: “${request.slice(0, 70)}${request.length > 70 ? "…" : ""}”`);
    event.target.reset();
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "profile-mode") {
    state.mode = event.target.value;
    store.set("mode", state.mode);
    toast("Tutor preference saved.");
  }
});

function addCard() {
  const topic = prompt("What topic is this card about?");
  if (!topic?.trim()) return;
  const question = prompt("Write a question that helps you remember the idea.");
  if (!question?.trim()) return;
  const answer = prompt("Write the answer in your own words.");
  if (!answer?.trim()) return;
  state.cards.push({ topic: `My notes · ${topic.trim()}`, question: question.trim(), answer: answer.trim() });
  store.set("cards", state.cards);
  state.cardIndex = state.cards.length - 1;
  state.showingAnswer = false;
  render();
  toast("Your recall card is saved on this device.");
}

function editName() {
  const name = prompt("What name would you like to use?", state.name);
  if (!name?.trim()) return;
  state.name = name.trim().slice(0, 40);
  store.set("name", state.name);
  document.querySelector("#sidebar-name").textContent = state.name;
  render();
  toast("Your profile name was updated.");
}

function clearData() {
  if (!confirm("Clear your saved profile, recall cards, and practice history from this browser?")) return;
  ["name","mode","cards","recall","theme"].forEach(key => localStorage.removeItem(`eduforge:${key}`));
  location.reload();
}

function toggleTheme() {
  const dark = document.body.classList.toggle("dark");
  store.set("theme", dark ? "dark" : "light");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#171824" : "#f6f7fb";
}

function handleTool(tool) {
  if (tool === "Marks calculator") {
    const obtained = prompt("Marks obtained (numbers only):");
    if (obtained === null) return;
    const maximum = prompt("Maximum marks:");
    if (maximum === null) return;
    const score = Number(obtained), outOf = Number(maximum);
    if (!Number.isFinite(score) || !Number.isFinite(outOf) || outOf <= 0 || score < 0 || score > outOf) {
      toast("Enter valid marks, with the score between zero and the maximum.");
      return;
    }
    toast(`Practice result: ${(score / outOf * 100).toFixed(1)}% (${score} of ${outOf}).`);
    return;
  }
  if (tool === "Study planner") {
    const subject = prompt("Which subject would you like to revise?");
    if (subject?.trim()) toast(`Draft plan: 25 min ${subject.trim()}, 5 min break, then 10 min active recall. Adjust it to your day.`);
    return;
  }
  toast(`${tool} is a preview only. Connect an approved provider or service to enable it.`);
}

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date());
document.querySelector("#sidebar-name").textContent = state.name;
if (store.get("theme", "light") === "dark") {
  document.body.classList.add("dark");
  document.querySelector('meta[name="theme-color"]').content = "#171824";
}
render();
