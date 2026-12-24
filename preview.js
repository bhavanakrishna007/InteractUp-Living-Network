const filters = [
    "All 13",
    "Speaking and arts",
    "Career skills",
    "Projects and startups",
    "Wellbeing and global",
  ],
  groups = [[], [0, 2, 5, 6], [1, 7, 8], [4, 9], [3, 10, 11, 12]];
const $ = (x) => document.querySelector(x),
  dlg = $("dialog"),
  screenEl = $("main"),
  B = (x, f, c = "") => '<button class="' + c + '" onclick="' + f + '">' + x + "</button>",
  groupsByAudience = [
    ["Students & professionals", 1, 4, 5, 6, 7, 8, 11],
    ["Colleges", 3, 2, 5, 12],
    ["Companies & partners", 2, 3, 9, 12],
    ["Founders", 10, 1, 8, 12],
  ],
  defaults = [1, 5, 2, 10, 8],
  s = { hero: 0, dark: 0, light: 0, motion: 0, home: defaults.slice() };
let t = 0,
  mode = 0,
  page = 0,
  filter = 0;
try {
  Object.assign(s, JSON.parse(localStorage.iuSplit || "{}"));
  mode = s.mode || 0;
} catch {}
function save() {
  try {
    localStorage.iuSplit = JSON.stringify({ ...s, mode });
  } catch {}
}
function theme() {
  document.body.classList.toggle("dark", !!mode);
  save();
  draw();
}
function modal(x, h) {
  dlg.classList.remove("directory");
  dlg.classList.remove("viewer");
  $("#title").textContent = x;
  $("#content").innerHTML = h;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function settings() {
  modal(
    "Settings",
    "<h3>Appearance</h3>" +
      ["Cornflower · Light", "Midnight · Dark"]
        .map(
          (n, i) =>
            "<label class=choice><input type=radio name=theme " +
            (i == mode ? "checked" : "") +
            ' onchange="mode=' +
            i +
            ';theme()"> <i class=dot></i>' +
            n +
            "</label>",
        )
        .join("") +
      "<p class=note>Both themes use Cornflower blue #335BD9.</p><label class=choice><input type=checkbox " +
      (!s.motion ? "checked" : "") +
      ' onchange="s.motion=Number(!this.checked);save()"> Gentle network motion</label>',
  );
}
const sections = (i) => pages[i][4].split("|"),
  fmt = (x) => x.replace("|", "<br><em>") + "</em>",
  num = (i) => String(i + 1).padStart(2, "0"),
  row = (x, i, f) => B("<small>" + num(i) + "</small>" + x + "<span>↗</span>", f, "row");
function arrange() {
  let ids = [
    ...s.home,
    ...[...Array.from({ length: 12 }, (_, j) => j + 1), 15, 16, 17, 18, 19].filter(
      (j) => !s.home.includes(j),
    ),
  ];
  modal(
    "Arrange sections",
    "<p>Choose what visitors see as they scroll. All topics stay accessible from the menu.</p>" +
      ids
        .map((j) => {
          let pos = s.home.indexOf(j);
          return (
            '<div class="flex row"><span style="margin-right:auto">' +
            titles[j] +
            "</span>" +
            (pos > 0 ? B("↑", "move(" + j + ",-1)") : "") +
            (pos >= 0 && pos < s.home.length - 1 ? B("↓", "move(" + j + ",1)") : "") +
            '<select aria-label="' +
            titles[j] +
            '" onchange="move(' +
            j +
            ',0)"><option ' +
            (pos >= 0 ? "selected" : "") +
            ">Scroll</option><option " +
            (pos < 0 ? "selected" : "") +
            ">Menu only</option></select></div>"
          );
        })
        .join("") +
      "<p>" +
      B("Apply & view home", "go(0)", "cta") +
      B("Reset order", "s.home=defaults.slice();save();arrange();if(!page)render()", "plain") +
      "</p>",
  );
}
function move(j, d) {
  let y = dlg.scrollTop,
    pos = s.home.indexOf(j);
  if (pos >= 0) s.home.splice(pos, 1);
  if (d) s.home.splice(pos + d, 0, j);
  else if (pos < 0) s.home.push(j);
  save();
  if (!page) render();
  arrange();
  dlg.scrollTop = y;
}
function picks() {
  modal("My layout", "<textarea readonly></textarea>" + B("Copy layout", "copyPicks(this)", "cta"));
  $("textarea").value = [
    "Living Network · Cornflower / Midnight · #335BD9",
    "Classic audience menu · Split hero · Mixed type · " + (s.motion ? "Still" : "Gentle") + " network",
    "Gallery — " + layouts[s.gallery || 0],
    "Homepage → " + [0, ...s.home].map((j) => titles[j]).join(" → "),
    "Menu only → " +
      titles
        .slice(1)
        .filter((p, k) => !s.home.includes(k + 1))
        .join(", "),
  ].join("\n");
}
async function copyPicks(b) {
  let e = $("textarea");
  e.select();
  try {
    await navigator.clipboard.writeText(e.value);
    b.textContent = "Copied ✓";
  } catch {
    b.textContent = "Press Ctrl+C";
  }
}
function jump() {
  ($("#directory") || document.querySelector("section")).scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
  });
}
function intro(j) {
  let a = pages[j];
  return (
    "<div class=hero><canvas></canvas>" +
    (j ? "" : collage()) +
    "<div class=mini><b>✳</b> &nbsp; " +
    (j ? a[0] : "India’s youth network") +
    "</div><h1>" +
    fmt(a[1]) +
    "</h1><p>" +
    a[2] +
    "</p>" +
    (j
      ? B("Explore sections ↓", "jump()", "cta") + B("← Home", "go(0)", "plain")
      : B("Find your circle ↗", "go(8)", "cta") + B("See photos", "visitGallery()", "plain")) +
    "</div>"
  );
}
function brief(j, k) {
  let a = pages[j],
    labels = sections(j),
    ids = j == 5 ? [0, 1, 2] : j == 2 ? [0, 3, 4] : j == 1 ? [0, 2, 9] : [0, 1, 2];
  return (
    '<section class="split ' +
    (j == 10 ? "launch" : "") +
    '"><div><div class=mini>' +
    num(k) +
    " / " +
    a[0] +
    "</div><h2>" +
    fmt(a[1]) +
    "</h2><p>" +
    a[2] +
    "</p>" +
    B("Explore " + a[0] + " ↗", "go(" + j + ")", "text") +
    "</div><div>" +
    ids.map((idx, m) => row(labels[idx], m, "openSection(" + j + "," + idx + ")")).join("") +
    "</div></section>"
  );
}
function renderHome() {
  screenEl.innerHTML =
    intro(0) +
    ("<div class=stats><span><strong>6,000+</strong> Community members</span><span><strong>45+</strong> Campuses</span><span><strong>13</strong> Initiatives</span></div>" +
      s.home.map(story).join("") +
      "<section><details><summary>About InteractUp & quick links</summary>" +
      sections(0)
        .map((x, i) => row(x, i, "homeLink(" + i + ")"))
        .join("") +
      "</details></section>");
  draw();
}
const files =
    "core-community professionals fluency mind-nutrients live-projects inspire-talk theatre-group linkedin-branding blueprint-syndicate startup-group connect-circle interactup-social interactup-international".split(
      " ",
    ),
  posters =
    "inspire_agam inspire_rajeev cfa_talk volvo_talk paytm_talk darpan_talk bain_talk speaking_battle_intense speaking_battle orators_arena turncoat hustle_market cv_review meetup_bangalore startup_scaleup".split(
      " ",
    ),
  captions = [
    "Agam Agarwal",
    "Rajeev Tiwari",
    "Finance careers",
    "Volvo India",
    "Paytm",
    "Darpan Vashishtha",
    "Bain & Company",
    "Speaking battle",
    "Weekly speaking battle",
    "Orators Arena",
    "Turncoat debate",
    "Marketing masterclass",
    "CV review",
    "Bengaluru meetup",
    "Startup to Scaleup",
  ],
  layouts = ["Photo wall", "Loose prints", "Index"],
  homeArt = [2, 10, 3, 6];
let order = [2, 4, 12, 8, 0, 3, 7, 6, 9, 5, 1, 10, 11],
  group = 0,
  activePhoto = 0;
function label(i) {
  return i < 13 ? sections(1)[i] : captions[i - 13];
}
function pic(i, c = "") {
  return (
    '<img decoding="async" class="' +
    c +
    '" src="photos/' +
    (i < 13 ? files[i] + ".jpg" : posters[i - 13] + ".webp") +
    '" alt="' +
    label(i) +
    '">'
  );
}
function photo(i, c = "picture") {
  return B(pic(i) + (c == "picture" ? "<span>" + label(i) + "</span>" : ""), "zoom(" + i + ")", c);
}
function collage() {
  return "<div class=prints>" + homeArt.map((i) => photo(i, "print")).join("") + "</div>";
}
function gallery() {
  let l = s.gallery || 0,
    ids = order.filter((i) => !group || groups[group].includes(i));
  return (
    "<section id=photos><div class=flex><h2>Inside <em>InteractUp.</em></h2>" +
    (page === 1
      ? B("Browse programme details", "jump()", "text")
      : B("Explore all initiatives", "go(1)", "text")) +
    "</div><div class=tools>" +
    layouts
      .map(
        (v, i) =>
          '<button aria-pressed="' + (i === l) + '" onclick="styleWall(' + i + ')">' + v + "</button>",
      )
      .join("") +
    B("Shuffle ⤨", "shuffleWall()", "shuffle") +
    "</div><div class=chips>" +
    filters.map((x, i) => B(x, "group=" + i + ";refreshWall()", group == i ? "active" : "")).join("") +
    '</div><div class="' +
    ["wall", "wall scattered", "index"][l] +
    '">' +
    ids
      .map(
        (i, j) =>
          '<button aria-label="' +
          label(i) +
          '" style="--r:' +
          [-7, 5, -3, 9, -5, 2][j % 6] +
          'deg" onclick="zoom(' +
          i +
          ')">' +
          pic(i) +
          "<span>" +
          label(i) +
          "</span></button>",
      )
      .join("") +
    '</div><div class="flex note"><span>Choose a photo to explore its programme.</span>' +
    B("All 15 posters", "archive()") +
    "</div></section>"
  );
}
function refreshWall() {
  $("#photos").outerHTML = gallery();
}
function styleWall(i) {
  s.gallery = i;
  save();
  refreshWall();
}
function shuffleWall() {
  let ids = order.filter((i) => !group || groups[group].includes(i));
  for (let n = ids.length - 1; n > 0; n--) {
    let k = Math.floor(Math.random() * n);
    [ids[k], ids[n]] = [ids[n], ids[k]];
  }
  order = ids.concat(order.filter((i) => !ids.includes(i)));
  refreshWall();
}
function visitGallery() {
  if (dlg.open) dlg.close();
  if (page || !$("#photos")) return go(16);
  $("#photos").scrollIntoView({ block: "start" });
}
function archive() {
  modal(
    "Event poster archive",
    "<p class=note>From InteractUp’s gallery · Select any poster to enlarge it.</p><div class=posters>" +
      posters.map((_, i) => photo(i + 13, "poster")).join("") +
      "</div>",
  );
  dlg.classList.add("viewer");
}
function stepPhoto(dir) {
  let list =
    activePhoto >= 13
      ? posters.map((v, i) => i + 13)
      : group && groups[group].includes(activePhoto)
        ? order.filter((i) => groups[group].includes(i))
        : order;
  zoom(list[(list.indexOf(activePhoto) + dir + list.length) % list.length]);
}
function zoom(i) {
  activePhoto = i;
  modal(
    label(i),
    pic(i, "full") +
      "<div class=flex><div>" +
      B("Previous", "stepPhoto(-1)") +
      B("Next", "stepPhoto(1)") +
      "</div>" +
      B(
        i < 13 ? "Explore this initiative" : "All posters",
        i < 13 ? "openSection(1," + i + ")" : "archive()",
        "cta",
      ) +
      "</div><p class=note>Source · InteractUp " +
      (i < 13 ? "initiative artwork" : "event archive") +
      "</p>",
  );
  dlg.classList.add("viewer");
}
dlg.addEventListener("keydown", (e) => {
  if (!dlg.querySelector(".full")) return;
  if (e.key == "ArrowLeft") stepPhoto(-1);
  if (e.key == "ArrowRight") stepPhoto(1);
});
function story(j, k) {
  if (j >= 15) {
    let item = {
      15: ["Delhi Immersion", "Explore the itinerary and estimate a cohort budget.", delhi(0)],
      16: ["Event Gallery", "Browse posters, workshops and speaking clips.", pic(5)],
      17: ["Impact & Brand", "Explore the community’s reach across India.", pic(12)],
      18: ["Committee Benefits", "Explore the volunteer charter and recognition programme.", pic(1)],
      19: ["About InteractUp", "Learn how to get involved and practise speaking.", pic(0)],
    }[j];
    return (
      '<section class="story optional">' +
      item[2] +
      "<div><h2>" +
      item[0] +
      "</h2><p>" +
      item[1] +
      "</p>" +
      B("Explore " + titles[j], "go(" + j + ")", "text") +
      "</div></section>"
    );
  }

  if (j == 1) return gallery();
  if (j == 5)
    return (
      "<section><div class=archive><div><h2>From the <em>archive.</em></h2><p>Debates, career workshops and conversations with founders.</p>" +
      B("Open event gallery", "go(16)", "cta") +
      "</div><div class=posters>" +
      [16, 22, 27].map((i) => photo(i, "poster")).join("") +
      "</div></div>" +
      B("Events and announcements", "go(5)", "text") +
      "</section>"
    );
  if (j == 2)
    return (
      "<section class=story>" +
      photo(4) +
      "<div><div class=mini>Live projects</div><h2>Out in <em>the field.</em></h2><p>See how teams study customer experiences, check inventory and research campus life.</p>" +
      B("Explore project tracks", "go(2)", "text") +
      "</div></section>"
    );
  if (j == 10)
    return (
      '<section><button class=panorama onclick="go(10)">' +
      pic(9) +
      "<strong>Startup Launchpad</strong></button><div class=launchline>" +
      ["Startup guidelines", "Find a co-founder", "Pitch your idea"]
        .map((v, i) => B(v, "openSection(10," + i + ")", i == 2 ? "cta" : ""))
        .join("") +
      "</div></section>"
    );
  if (j == 8)
    return (
      "<section class=finale><h2>Find <em>your circle.</em></h2><p>What would you like to try first?</p><div class=chips>" +
      ["Speaking", "Research", "Entrepreneurship", "Meeting people"]
        .map((v, i) => B(v, "zoom(" + [2, 4, 9, 10][i] + ")"))
        .join("") +
      "</div>" +
      B("See the matching process", "go(8)", "text") +
      "</section>"
    );
  return brief(j, k);
}
