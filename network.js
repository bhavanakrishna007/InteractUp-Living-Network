const pages = [
  [
    "Home",
    "One connection|changes everything.",
    "Meet people, practise speaking and build something together.",
    "Find your circle",
    "Students|Professionals|Startup founders|About InteractUp|Our mission|National impact|Active competitions|Community highlights|WhatsApp community|LinkedIn updates|Quick links|Contact & partnerships",
  ],
  [
    "Initiatives",
    "Find your|community.",
    "Explore 13 communities and programmes by interest.",
    "Filter initiatives",
    "Core Student Community|InteractUp Professionals|Fluency & Weekend Sessions|Mind Nutrients|Live Projects|InspireTalk|Theatre Group|LinkedIn Personal Branding|Blueprint Syndicate|Start-Up Group|Connect Circle|InteractUp Social|InteractUp International",
  ],
  [
    "Live projects",
    "Take your skills|into the field.",
    "Explore past assignments and ways to work with a student team.",
    "Collaborate",
    "Mystery audits|Fixed asset checks|Stock audits|Youth market research|Campus campaigns|Corporate competitions|Project partnerships|National committees",
  ],
  [
    "Colleges",
    "Bring InteractUp|to campus.",
    "Start a chapter or explore a university immersion programme.",
    "Start a chapter",
    "College chapters|Campus competitions|Research & development|Live projects|Internships|International delegations|Immersion programmes|New Delhi immersion|Additional benefits|Chapter enquiries",
  ],
  [
    "Speaking",
    "Your next|30 seconds.",
    "Try a short speaking prompt and review your delivery.",
    "Preview speaker booth",
    "Speaking FAQs|Fluency sessions|Debate & extempore|Stage confidence|Global meetings|Institutional partnerships|Speaker booth|Topic & recording|Waveform & transcript|Speech diagnostics|Pace & filler words|Fluency & relevance",
  ],
  [
    "Events & news",
    "See what’s|happening.",
    "Browse competitions, community moments and the latest updates.",
    "Browse events",
    "Active competitions|Experience gallery|Newsletters|Community announcements|Event details|Showcases & registration|National impact stories",
  ],
  [
    "Streak Arena",
    "Follow the|competition.",
    "A preview of the player map, achievements and competition centre.",
    "View arena map",
    "Frontier map|Rankings|Arena events|Block details|Recent captures|Player portal|Match stats|Challenge hub|1v1 invitations|Player sign-in|Activation codes|Notifications|Profile editor|Player profiles|Certificate portal",
  ],
  [
    "Certificates",
    "Celebrate|every win.",
    "Track progress and preview a shareable achievement.",
    "Preview streak ladder",
    "Certificate ladder|Streak simulator|Certificate verification|Achievement certificate|Print & download|LinkedIn portfolio builder|Accomplishment post",
  ],
  [
    "Find your circle",
    "Where do you|fit in?",
    "Choose a role, a goal and a weekly commitment to see relevant groups.",
    "View questions",
    "Profile|Learning priority|Weekly availability|Suggested initiatives|Peer matches",
  ],
  [
    "Core committee",
    "Meet the|people behind it.",
    "Explore the national team and the benefits of serving a term.",
    "View directory",
    "Committee directory|Tenures & roles|Member benefits|Executive offer|Completion certificate|Recommendation letter|Alumni guild|Board & endowment|Community fund|Other privileges",
  ],
  [
    "Startup Launchpad",
    "Build your|founding team.",
    "Bring a pitch and find collaborators with complementary skills.",
    "Preview pitch form",
    "Startup guidelines|Co-founder matching|Pitch deck submission",
  ],
  [
    "Mind Nutrients",
    "Make room|for new ideas.",
    "Explore a small invitation-based discussion circle.",
    "Preview invitation",
    "Circle overview|How sessions work|Invitation application",
  ],
  [
    "Apply & connect",
    "Get|involved.",
    "See places to apply, volunteer or partner with the community.",
    "View applications",
    "Application portal|Registration forms|Community access|Volunteering enquiry|Partnership enquiry|Chapter requests|Contact admins|WhatsApp & LinkedIn|Footer navigation",
  ],
  [
    "Member area",
    "Your team|workspace.",
    "Member-only screen concepts. No account data is shown.",
    "Preview team login",
    "Team login|Member profile|Appreciation rankings|Recognition history|Team dashboard|Available tasks|Peer ratings|Submitted reviews|Claimed tasks|Standing & demerits|Performance record|Personal audit history|Career vault|Offer requests|Accountability policy|Escalation levels|Disciplinary review|Attendance & leave|Grievances & appeals",
  ],
  [
    "Admin area",
    "Manage the|community.",
    "Restricted screen concepts with no live administrative controls.",
    "View console layout",
    "Admin console|Add team members|Demerits|Recognition awards|Member warnings|Committee scores|Points editor|Warning history|Offer requests|Demerit history|Citation history|Tenure ordering|Add committee member|Committee roster|Member & photo editing|Create tasks|Task claims|Private feedback|Create competition|Competition listings|Career vault editor|Page content|Access settings|Cloud sync|Manual backup",
  ],
];
const themes = [
  [
    ["Cornflower", "f0f5ff", "142347", "335bd9", "ffffff"],
    ["Mint", "edf9f3", "14342f", "007765", "ffffff"],
    ["Apricot", "fff5ea", "412720", "ba481f", "fffdfa"],
    ["Lilac", "f6f2ff", "2b2346", "7143c4", "ffffff"],
  ],
  [
    ["Midnight", "08112a", "eef5ff", "335bd9", "101e3a"],
    ["Forest", "071e1b", "e1fff4", "61ddb4", "102f28"],
    ["Ember", "211714", "fff4ec", "ff996c", "34241e"],
    ["Amethyst", "151128", "f9f4ff", "c4a4ff", "231d3b"],
  ],
];
function draw() {
  let c = $("canvas");
  if (!c) return;
  let w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return;
  let g = c.getContext("2d"),
    a = "#" + themes[mode][mode ? s.dark : s.light][3],
    r = Math.min(139, w * 0.19);
  if (c.width !== w * 2 || c.height !== h * 2) {
    c.width = w * 2;
    c.height = h * 2;
  }
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, w, h);
  let cx = w * (w < 550 ? 0.86 : 0.75),
    cy = h * 0.5;
  g.translate(cx, cy);
  let pts = [];
  for (let i = 0; i < 100; i++) {
    let u = i * 2.4 + t * 0.22,
      v = r * (0.24 + 1.25 * Math.sqrt(i / 100)) * (1 + 0.065 * Math.sin(i + t));
    pts.push([Math.cos(u) * v * (s.hero ? 2.7 : 1.08), Math.sin(u) * v * 0.9]);
  }
  for (let [i, [x, y]] of pts.entries()) {
    for (let k = 0; k < i; k++) {
      let [X, Y] = pts[k],
        d = Math.hypot(x - X, y - Y);
      if (d < r * 0.66) {
        g.strokeStyle = a;
        g.globalAlpha = 0.44 * (1 - d / (r * 0.66));
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
      }
    }
    g.globalAlpha = i % 9 ? 0.65 : 1;
    g.fillStyle = a;
    g.beginPath();
    g.arc(x, y, i % 9 ? 1.7 : 4, 0, 7);
    g.fill();
    if (i % 9 == 0) {
      g.globalAlpha = 0.14;
      g.beginPath();
      g.arc(x, y, 10, 0, 7);
      g.fill();
    }
  }
  if (!s.hero) {
    g.globalAlpha = 1;
    g.fillStyle = a;
    g.beginPath();
    g.arc(0, 0, r * 0.2, 0, 7);
    g.fill();
    g.fillStyle = "#" + themes[mode][mode ? s.dark : s.light][1];
    g.font = r * 0.25 + "px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("✳", 0, 1);
  }
}
