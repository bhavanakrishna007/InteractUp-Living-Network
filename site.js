const routes = [
  "home",
  "initiatives",
  "projects",
  "colleges",
  "booth",
  "announcements",
  "streak",
  "streak-system",
  "matchmaker",
  "committee",
  "startup",
  "nutrients",
  "portal",
  "team",
  "admin",
  "immersion",
  "gallery",
  "impact",
  "committee-benefits",
  "about",
];
const titles = [
  "Home Lounge",
  "Initiatives",
  "Live Projects",
  "Campus Chapters",
  "Speak Booth",
  "Announcements",
  "Streak Arena",
  "Certificates & Portfolio",
  "Find Your Circle",
  "National Core Committee",
  "Startup Launchpad",
  "Mind Nutrients",
  "Applications & Contact",
  "Team Login",
  "Administration",
  "Immersion",
  "Event Gallery",
  "Impact & Brand",
  "Core Committee Benefits",
  "About InteractUp",
];
const source = "https://interactup.in/",
  phone = "https://wa.me/918383848516",
  ig = "https://www.instagram.com/interactup/",
  linkedin = "https://www.linkedin.com/company/interactup/";
const link = (url, text, c = "") =>
    `<a class="${c}" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`,
  navlink = (i, txt = titles[i], c = "") =>
    `<a class="${c}" href="#${routes[i]}" ${i === page ? 'aria-current="page"' : ""}>${txt}</a>`,
  local = (i, txt = titles[i]) => B(txt, "go(" + i + ")", "cta"),
  picture = (i) => pic(i),
  delhi = (i) =>
    `<img src="delhi/delhi${i}.jpg" loading=lazy alt="${["University workshop", "Student presentation", "Market challenge", "Team simulation", "Music session", "India Gate", "Qutub Minar", "Humayun’s Tomb", "Lotus Temple", "Red Fort"][i]}">`;
const wide = (title, desc) => `<div class=widehead><h1>${fmt(title)}</h1><p>${desc}</p></div>`,
  lead = (title, desc, img, button = "") =>
    `<div class=lead><div><h1>${fmt(title)}</h1><p>${desc}</p>${button}</div>${img}</div>`,
  sec = (title, content) => `<section><h2>${title}</h2>${content}</section>`,
  duo = (a, b) => `<div class=duo><div>${a}</div><div>${b}</div></div>`,
  bodyText = (x) => `<p>${x}</p>`,
  fold = (a, b, id = "", open = false) =>
    `<details ${id ? 'id="' + id + '"' : ""} ${open ? "open" : ""}><summary>${a}</summary>${b}</details>`,
  folds = (rows, offset = 0) =>
    rows.map(([a, b], i) => fold(a, bodyText(b), "detail" + (offset + i))).join(""),
  rail = (x) => `<div class=rail>${x}</div>`,
  out = (i, txt = "Open application") => link(forms[i], txt, "cta"),
  contact = (topic, label = "Contact InteractUp") =>
    link(
      phone +
        "?text=" +
        encodeURIComponent("Hello InteractUp, I would like to know more about " + topic + "."),
      label,
      "cta",
    );
function menu(i = -1) {
  const lists = [
    ["Community", [0, 19, 1, 8, 11, 9, 18]],
    ["Events & practice", [4, 16, 5, 6, 7]],
    ["Collaborate", [3, 15, 2, 10, 17, 12]],
    ["Team access", [13, 14]],
  ];
  let ids = [
    [1, 4, 8, 6, 7, 11, 16, 5],
    [3, 15, 9, 5, 12],
    [2, 17, 3, 12],
    [10, 1, 11, 8, 12],
  ];
  modal(
    i < 0 ? "Explore InteractUp" : groupsByAudience[i][0],
    i < 0
      ? `<label class="menu-search-label" for="menu-search">Find a page</label><input id="menu-search" class="menu-search" type="search" autocomplete="off" placeholder="Search programmes, events, team..." oninput="filterMenu(this.value)" aria-describedby="menu-count"><p id="menu-count" class="menu-count" aria-live="polite">All 20 pages</p><div class=sitemap>${lists.map(([title, group]) => `<div><h3>${title}</h3>${group.map((j) => navlink(j)).join("")}</div>`).join("")}</div>${rail(B("Appearance", "settings()") + link(forms[0], "WhatsApp") + link(linkedin, "LinkedIn"))}`
      : ids[i].map((j) => navlink(j, titles[j], "listlink row")).join("") +
          B("All pages", "menu()", "text"),
  );
  if (i < 0) dlg.classList.add("directory");
}
function filterMenu(value) {
  const match = value.trim().toLowerCase();
  let total = 0;
  document.querySelectorAll('.sitemap > div').forEach(group => {
    let count = 0;
    group.querySelectorAll('a').forEach(a => {
      const route = a.getAttribute('href').slice(1);
      const extra = { 'colleges':'campus chapter college institution', 'booth':'speaking speech practice', 'matchmaker':'find your circle community', 'streak-system':'certificate verification achievements', 'committee':'leadership team core', 'portal':'apply application contact register', 'team':'login account', 'admin':'admin dashboard', 'announcements':'news newsletter', 'immersion':'university immersion delhi' }[route] || '';
      a.hidden = !(a.textContent.toLowerCase()+' '+route+' '+extra).includes(match);
      if (!a.hidden) count++;
    });
    group.hidden = !count;
    total += count;
  });
  const label = document.getElementById('menu-count');
  if (label) label.textContent = total ? total+' matching page'+(total===1?'':'s') : 'No matching pages. Try another search.';
}
window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k') {
    e.preventDefault(); menu(); document.getElementById('menu-search')?.focus();
  }
});
function go(i) {
  if (dlg.open) dlg.close();
  if (!routes[i]) i = 0;
  history.pushState(null, "", "#" + routes[i]);
  route();
}
function route() {
  mnCleanup();
  endSpeech(false);
  if (dlg.open) dlg.close();
  page = Math.max(0, routes.indexOf(location.hash.slice(1)));
  filter = 0;
  group = 0;
  render();
  window.scrollTo(0, 0);
  screenEl.focus({ preventScroll: true });
}
window.addEventListener("hashchange", route);
window.addEventListener("pagehide", () => endSpeech(false));
function openSection(j, i) {
  go(j);
  if (j === 1 && Number.isInteger(i) && i >= 0 && i < 13) { initJump(i); return; }
  if (j === 2 && Number.isInteger(i) && i >= 0 && i < 6) { lpChoose(i,true); return; }
  let el = $("#detail" + i);
  if (el) {
    if (el.tagName == "DETAILS") el.open = true;
    el.scrollIntoView({ block: "center" });
  }
}
function homeLink(i) {
  if (i === 10) return menu();
  if (i == 8 || i == 9) return window.open(i === 8 ? forms[0] : linkedin, "_blank", "noopener");
  go([1, 1, 10, 19, 19, 17, 5, 16, 12, 12, 0, 12][i]);
}
function render() {
  document.title = titles[page] + " · InteractUp";
  const connectedWorkspace = !!window.IU_API?.configured && (page===13 || page===14);
  document.body.classList.toggle("iu-dedicated", connectedWorkspace);
  screenEl.className = connectedWorkspace ? "iu-workspace-page" : page ? "inside" : "";
  if (connectedWorkspace) {
    screenEl.replaceChildren();
    if (window.iuMount) window.iuMount();
    return;
  }
  if (!page) return renderHome();
  const views = [
    null,
    initiatives,
    projects,
    campus,
    booth,
    news,
    arena,
    ladder,
    quiz,
    committee,
    startup,
    nutrients,
    portal,
    team,
    team,
    immersion,
    eventGallery,
    impact,
    benefits,
    about,
  ];
  let official = [4, 5, 6, 8, 9, 10, 11, 15, 16, 17, 18].includes(page)
    ? routes[page]
    : { 1: "#initiatives", 7: "streak", 12: "#portal", 13: "#team", 14: "admin", 19: "#about" }[page] ||
      "";
  screenEl.innerHTML = `<div class=crumb>${B("Home", "go(0)")}<span>${titles[page]}</span></div>${views[page]()}<div class=after>${B("All pages", "menu()")}${B("Applications", "go(12)")}${link(source + official, "View original on InteractUp")}</div>`;
  if (window.iuMount) window.iuMount();
}
const programmeNotes = [
  "Join speaking games, debates, mock interviews and student contests. Weekend sessions welcome learners from any course.",
  "Find peers by city or profession. Meetups, referrals and collaborative projects help you build a professional network.",
  "Practise impromptu answers in small weekly groups. Weekend showcases include debates, one-minute talks and mock press conferences.",
  "Research one topic and take a ten-minute turn teaching a small group of peers.",
  "Join a student team for audits, field research, campus outreach and sponsored case challenges.",
  "Ask working leaders about their industries and listen to the decisions behind their careers.",
  "Try a script reading, write a scene or rehearse a performance with the weekend theatre group.",
  "Work on your profile, content and connections. The original programme lists lifetime access for ₹2,500.",
  "Develop business ideas with peers and work together on research, planning and execution.",
  "Test a prototype, look for a complementary co-founder and present an idea at a weekend showcase.",
  "Meet a small group of 10–12 peers every other week for supportive conversations about campus and work.",
  "Take part in community outreach, volunteering and social projects organised by members.",
  "Join monthly global conversations and practise speaking across time zones with students and professionals.",
];
function initiatives() {
  return initPage();
}
function projects() {
  return lpPage();
}
function campus() {
  return ccPage();
}
function startup() { return fsPage(); }
function nutrients() { return mnPage(); }
function about() { return abPage(); }
function portal() { return acPage(); }

const days = [
  [
    "Day 1",
    "Arrive in Delhi, check in, meet your team and join a personality workshop. Begin the market challenge and end the day with live music.",
  ],
  [
    "Day 2",
    "Complete the market task, take on strategy games and technical sprints, then explore the city. Performances, awards and InteractUp Credits close the core programme.",
  ],
  [
    "Checkout",
    "Two-day cohorts leave their accommodation by 11 am on the third day after a faculty debrief.",
  ],
  [
    "Extensions",
    "Extend to seven days with industry visits in Delhi NCR, hackathons, policy debates, case rounds, museums and cultural excursions.",
  ],
];
function dayView(n = 0) {
  return (
    rail(days.map(([v], i) => B(v, "dayChange(" + i + ")", i == n ? "selected" : "")).join("")) +
    bodyText(days[n][1])
  );
}
function dayChange(n) {
  $("#days").innerHTML = dayView(n);
}
function immersion() { return immersionPage(); }
function scrollBudget() {
  $("#budget").scrollIntoView({ behavior: s.motion ? "instant" : "smooth" });
}
function estimate() {
  let n = Number($("#size").value),
    d = Number($("#duration").value),
    money = (x) => "₹" + x.toLocaleString("en-IN");
  $("#count").textContent = n;
  $("#length").textContent = d;
  $("#total").textContent = money(n * d * 3000);
  $("#each").textContent = money(d * 3000) + " per student";
  $("#request").href =
    phone +
    "?text=" +
    encodeURIComponent(
      "Please send a university immersion proposal for " + n + " students for " + d + " days in Delhi.",
    );
}
const quizSet = [
  [
    "Which describes you?",
    "Undergraduate student",
    "Postgraduate or specialist student",
    "Early-stage founder",
    "Working professional",
    "Writer, actor or artist",
  ],
  [
    "What do you want to work on?",
    "Fluency and stage confidence",
    "Professional visibility",
    "Friendship and wellbeing",
    "Casework and analytical thinking",
    "Pitching and funding",
  ],
  ["How often can you take part?", "Every week", "Every other week", "Weekends or occasional chats"],
];
let answers = [];
function quiz() { return circlePage(); }
function question() {
  let n = answers.length;
  if (n === 3) {
    let [a, b, c] = answers,
      ids = [...new Set([[2, 7, 10, 8, 9][b], [0, 3, 9, 1, 6][a], [3, 10, 0][c]])];
    return (
      "<h2>Your matches</h2>" +
      ids
        .map(
          (i) =>
            `<button class=row onclick="openSection(1,${i})">${label(i)}<span>Explore</span></button><p class=note>${programmeNotes[i]}</p>`,
        )
        .join("") +
      rail(B("Start again", "restartQuiz()", "text") + link(forms[0], "Meet peers on WhatsApp"))
    );
  }
  let [heading, ...opts] = quizSet[n];
  return `<form onsubmit="event.preventDefault();answerQuiz(this)"><label>Question ${n + 1} of 3<progress max=3 value=${n + 1}></progress></label><fieldset><legend>${heading}</legend>${opts.map((x, i) => `<label><input type=radio name=pick value=${i} required>${x}</label>`).join("")}</fieldset>${rail((n ? '<button type=button onclick="answers.pop();updateQuiz()">Back</button>' : "") + "<button class=cta>" + (n == 2 ? "Find matches" : "Continue") + "</button>")}</form>`;
}
function updateQuiz() {
  $("#quiz").innerHTML = question();
  $("#quiz").setAttribute("tabindex", "-1");
  $("#quiz").focus({ preventScroll: true });
}
function answerQuiz(f) {
  answers.push(+f.elements.pick.value);
  updateQuiz();
}
function restartQuiz() {
  answers = [];
  updateQuiz();
}
function eventGallery() { return egPage(); }
function eventList(i) {
  let tabs = ["All", "Leader talks", "Debates", "Reels & clips", "Workshops & meetups"];
  return (
    rail(tabs.map((x, j) => B(x, "showEvents(" + j + ")", i === j ? "selected" : "")).join("")) +
    `<div class=press>${posters.map((x, k) => (!i || i === (k < 7 ? 1 : k < 11 ? 2 : 4) ? photo(13 + k, "poster") : "")).join("")}</div>` +
    (!i || i === 3
      ? sec(
          "Reels & clips",
          reels
            .map((url, k) =>
              B(
                [
                  "Mock press · Samay Raina",
                  "Mock press · Rahul Gandhi",
                  "JAM speaking clash",
                  "JAM highlights",
                ][k] + "<span>Play clip</span>",
                "clip(" + k + ")",
                "row",
              ),
            )
            .join(""),
        )
      : "")
  );
}
function showEvents(i) {
  $("#eventList").innerHTML = eventList(i);
}
function clip(i) {
  let src = source + reels[i];
  modal(
    "From the InteractUp archive",
    `<video controls playsinline preload=metadata src="${src}"></video>${rail(link(src, "Open original video") + link(source + "gallery", "Official gallery"))}`,
  );
}
dlg.addEventListener("close", () => {
  let v = dlg.querySelector("video");
  if (v) {
    v.pause();
    v.remove();
  }
});
function news() { return dispatchPage(); }
function committee() { return cmPage(); }
function people(arr) {
  return arr.length
    ? `<div class=people>${arr.map(([n, r, url]) => `<figure>${url ? '<img loading=lazy src="' + url + '" alt="' + n + '">' : "<div class=monogram>" + n[0] + "</div>"}<figcaption>${n}<small>${r}</small></figcaption></figure>`).join("")}</div>`
    : "<p>No matching members in this directory.</p>";
}
function findPeople() {
  let q = $("#person").value.toLowerCase().trim();
  $("#people").innerHTML = $("#term").selectedIndex
    ? "<p>That roster is not published in the available directory.</p>"
    : people(roster.filter(([n, r]) => (n + " " + r).toLowerCase().includes(q)));
}
function benefits() { return cbPage(); }
function impact() { return ibPage(); }
function team() {
  if(page===13)return tlPage();
  return (
    lead(
      page == 13 ? "Team|login." : "Admin|access.",
      "Use the connected project account below to access the administration workspace, or open InteractUp’s official website separately.",
      pic(1),
      link(source + (page == 13 ? "#team" : "admin"), "Continue to InteractUp", "cta"),
    ) +
    sec(
      page == 13 ? "Member workspace" : "Administration",
      bodyText(
        page == 13
          ? "After signing in, team members can review assignments, give peer feedback, check their recognition history and access tenure documents."
          : "Member management, competition publishing, task assignments, reviews and team records require an authorised administrator account.",
      ),
    )
  );
}

const ranks = ["Newcomer", "Bronze 2", "Bronze 1", "Silver 2", "Silver 1", "Gold 2", "Gold 1"];
let level = 0,
  wins = 0,
  defend = false;
function arena() { return arPage(); }
function simulator() {
  return `<section><div class=mini>Practice only · no certificate issued</div><h2>Streak simulator</h2><div id=rank aria-live=polite>${rankView()}</div>${rail(B("Win match", "matchResult(1)", "cta") + B("Lose match", "matchResult(0)") + B("Reset", "matchResult(-1)"))}</section>`;
}
function rankView() {
  return `<div class=track>${ranks
    .slice(1)
    .map((x, k) => `<span class="${level > k ? "earned" : ""}">${x}</span>`)
    .join(
      "",
    )}</div><h3>${ranks[level]} · ${wins} consecutive wins</h3><p>${defend ? "Your rank is safe. Win once to reclaim it before progressing." : level === 6 ? "Highest level reached." : "Each win advances one level. Losing resets your streak and pauses your rank."}</p>`;
}
function matchResult(n) {
  if (n < 0) {
    level = wins = 0;
    defend = false;
  } else if (n) {
    wins++;
    if (!defend) level = Math.min(6, level + 1);
    defend = false;
  } else {
    wins = 0;
    defend = level > 0;
  }
  $("#rank").innerHTML = rankView();
}
function ladder() { return cjPage(); }
function postDraft() {
  $("#draft").innerHTML =
    "<label>Edit your post<textarea id=copyPost></textarea></label>" +
    rail(B("Copy post", "copyPostText(this)") + link("https://www.linkedin.com/feed/", "Open LinkedIn"));
  $("#copyPost").value =
    $("#accomplishment").value +
    " at InteractUp\n\n" +
    $("#achievement").value.trim() +
    "\n\n#InteractUp #Learning";
}
async function copyPostText(b) {
  let e = $("#copyPost");
  e.select();
  try {
    await navigator.clipboard.writeText(e.value);
    b.textContent = "Copied";
  } catch {
    b.textContent = "Select and copy the draft";
  }
}
function booth() { return sbPage(); }
function endSpeech() { sbCleanup(); }
route();
theme();
new ResizeObserver(draw).observe(screenEl);
setInterval(() => {
  if (!page && !document.hidden && !s.motion && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    t += 0.02;
    draw();
  }
}, 60);

function proposal() {
  modal(
    "University proposal",
    `<form class=proposal onsubmit="event.preventDefault();buildProposal(this)">
<p>For ${$("#size").value} students · ${$("#duration").value} days · starting at ${$("#total").textContent}</p>
<label>Institution<input required maxlength=120 name=university></label>
<label>Coordinator<input required maxlength=90 name=coordinator></label>
<label>Work email<input type=email required maxlength=130 name=email></label>
<label>Phone<input type=tel required name=number maxlength=24></label>
<label>Preferred month (optional)<input type=month name=month></label>
<p class=note>Review the draft here before opening WhatsApp. No details are stored by this preview.</p>
<button class=cta>Review draft</button></form>`,
  );
}
function buildProposal(form) {
  let d = new FormData(form);
  let msg = [
    "University immersion enquiry",
    d.get("university"),
    d.get("coordinator"),
    d.get("email"),
    d.get("number"),
    d.get("month") || "Upcoming term",
    $("#size").value + " students for " + $("#duration").value + " days",
    "Starting estimate " + $("#total").textContent,
  ].join("\n");
  modal(
    "Review your enquiry",
    '<textarea aria-label="Enquiry draft" id=msg></textarea><p>WhatsApp will open with these details. You can edit them before sending.</p><a class=cta target=_blank rel=noopener id=continueProposal>Open WhatsApp</a>',
  );
  let e = $("#msg");
  e.value = msg;
  e.oninput = () => ($("#continueProposal").href = phone + "?text=" + encodeURIComponent(e.value));
  e.oninput();
}
dlg.addEventListener("click", (e) => {
  let a = e.target.closest('a[href^="#"]');
  if (a && a.hash === location.hash) dlg.close();
});
