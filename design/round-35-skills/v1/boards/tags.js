// Round 35 v1: the six skill tags, shared by the desktop and phone boards.
// In the build these come from the content file: the tools from
// `skillCategories`, the year from the earliest career entry whose
// technologies name one, the stamps from those entries (a shown case study's
// stamp links to its Work sheet). Nothing here is a new fact.
window.SKILL_TAGS = [
  { skill: "Scraping", since: "since 2022", tools: "Python · Selenium · Playwright", where: [["USC research", "go"], ["DoorDash", "go"]], w: 178, tilt: -1.5, kraft: 80, eyes: [14, 54], dr: -4 },
  { skill: "Full stack", since: "since 2023", tools: "React · TypeScript · Java", where: [["Code to Give"], ["Wordification"], ["Schaeffler", "go"], ["Capstone"]], w: 176, tilt: 2, kraft: 35, eyes: [50], dr: 4 },
  { skill: "Agents", since: "since 2026", tools: "Claude Code · Agent workflows · Context engineering", where: [["DoorDash", "go"], ["This site", "go"]], w: 162, tilt: -0.5, kraft: 95, eyes: [18, 82], dr: -3 },
  { skill: "Models", since: "since 2025", tools: "PyTorch · Transformers · Fine-tuning", where: [["Coursework"]], w: 150, tilt: -3, kraft: 55, eyes: [50], dr: 5, small: true },
  { skill: "Teaching", since: "since 2023", tools: "Java · Data structures · OOP", where: [["USC"]], w: 148, tilt: 2, kraft: 20, eyes: [16, 86], dr: -5, small: true },
  { skill: "Next", since: "now", fresh: true, tools: "Games · AI trading agents · 3D printing", where: [["Wordification", "ext"], ["TradeCorps", "ext"], ["Chess bot"]], w: 150, tilt: -1, kraft: 0, eyes: [50], dr: 3 },
];

window.tagHtml = (t) => {
  const eyes = t.eyes.map((x) => `<span class="eye" style="left:${x}%"></span>`).join("");
  const where = t.where
    .map(([name, go], i) => `<span class="st${go ? " " + go : ""}" style="--sr:${i % 2 ? 1.5 : -1}deg">${name}</span>`)
    .join("");
  return `<div class="t${t.eyes.length > 1 ? " two" : ""}${t.fresh ? " fresh" : ""}" data-paper style="width:${t.w}px;--tilt:${t.tilt}deg;--kraft:${t.kraft}%">
    ${eyes}
    <div class="row"><p class="sk${t.small ? " sm" : ""}">${t.skill}</p></div>
    <p class="tools">${t.tools.split(" · ").map((x) => `<span>${x}</span>`).join("")}</p>
    <span class="date${t.fresh ? " fresh" : ""}" style="--dr:${t.dr}deg;margin-top:10px">${t.since}</span>
    <div class="where">${where}</div>
  </div>`;
};
