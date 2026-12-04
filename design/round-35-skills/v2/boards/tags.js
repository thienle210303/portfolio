// Round 35 v2: the six skill tags, each its own paper and ink drawing.
// Tools from `skillCategories`; the year from the earliest career entry that
// names one; the stamps from those entries (a Work sheet's stamp links to it,
// a live site's links out). Nothing here is a new fact, and no tag carries a
// number: the numbers live once, on Work.
const INK = {
  scraping: '<circle cx="14" cy="14" r="8.5"/><path d="M20.5 20.5 30 30"/><path d="M9.5 12.5h9M9.5 16h6"/>',
  fullstack: '<path d="M3 11 17 5l14 6-14 6z"/><path d="m3 17 14 6 14-6"/><path d="m3 23 14 6 14-6"/>',
  agents: '<circle cx="7" cy="8" r="3.5"/><circle cx="27" cy="9" r="3.5"/><circle cx="17" cy="27" r="3.5"/><path d="M10.5 8.5 23.5 9M9 11l6.5 13M25 12l-6.5 12"/>',
  models: '<path d="M13 4v9L5 28c-.6 1.2.2 2 1.4 2h21.2c1.2 0 2-.8 1.4-2l-8-15V4"/><path d="M11 4h12"/><path d="M8.5 22h17"/>',
  teaching: '<path d="M3 8c5-2 10-2 14 1 4-3 9-3 14-1v18c-5-2-10-2-14 1-4-3-9-3-14-1z"/><path d="M17 9v18"/>',
  next: '<path d="M17 31V16"/><path d="M17 19c-1.5-6-7.5-7.5-11-6.5 1 5 6 8.5 11 6.5z"/><path d="M17 16c2-6.5 8-8 12-7-1 5.5-6 9-12 7z"/>',
};

window.SKILL_TAGS = [
  { id: "scraping", skill: "Scraping", since: "since 2022", year: 2022, tools: ["Python", "Selenium", "Playwright"], where: [["USC research", "go"], ["DoorDash", "go"]], w: 176, tilt: -2, eyes: [30, 70], dr: -4 },
  { id: "fullstack", skill: "Full stack", since: "since 2023", year: 2023, tools: ["React", "TypeScript", "Java"], where: [["Code to Give"], ["Wordification"], ["Schaeffler", "go"], ["Capstone"]], w: 178, tilt: 1.5, eyes: [50], dr: 4 },
  { id: "agents", skill: "Agents", since: "since 2026", year: 2026, tools: ["Claude Code", "Agent workflows", "Context engineering"], where: [["DoorDash", "go"], ["This site", "go"]], w: 170, tilt: -1, eyes: [50], dr: -3 },
  { id: "models", skill: "Models", since: "since 2025", year: 2025, tools: ["PyTorch", "Transformers", "Fine-tuning"], where: [["Coursework"]], w: 156, tilt: 3, eyes: [50], dr: 5, no: "No. 04" },
  { id: "teaching", skill: "Teaching", since: "since 2023", year: 2023, tools: ["Java", "Data structures", "OOP"], where: [["USC"]], w: 164, tilt: -2.5, eyes: [24, 76], dr: -5 },
  { id: "next", skill: "Next", since: "now", year: 2026, tools: ["Games", "AI trading agents", "3D printing"], where: [["Wordification", "ext"], ["TradeCorps", "ext"], ["Chess bot"]], w: 200, tilt: 1, eyes: [50], dr: 3 },
];

window.tagHtml = (t, style = "") => {
  const eyes = t.eyes.map((x) => `<span class="eye" style="left:${x}%"></span>`).join("");
  const where = t.where.map(([name, go], i) => `<span class="st${go ? " " + go : ""}" style="--sr:${i % 2 ? 1.5 : -1}deg">${name}</span>`).join("");
  return `<div class="t k-${t.id}" data-paper data-skill="${t.id}" style="width:${t.w}px;--tilt:${t.tilt}deg;${style}">
    ${eyes}
    <div class="head-row"><p class="sk">${t.skill}</p><svg class="ink" viewBox="0 0 34 34" aria-hidden="true">${INK[t.id]}</svg></div>
    ${t.no ? `<p class="no">${t.no}</p>` : ""}
    <p class="tools">${t.tools.map((x) => `<span>${x}</span>`).join("")}</p>
    <span class="date" style="--dr:${t.dr}deg">${t.since}</span>
    <div class="where">${where}</div>
  </div>`;
};

// Strings: every eyelet of a tag is tied to the one point on its twig, so a
// two-eyelet tag hangs from a V, as real twine does.
window.tieStrings = (svg, vbW, vbH) => {
  const box = svg.getBoundingClientRect(), g = svg.querySelector("#strings");
  const sx = box.width / vbW, sy = box.height / vbH;
  for (const tag of document.querySelectorAll(".t[data-skill]")) {
    const tip = svg.querySelector(`[data-tie="${tag.dataset.skill}"]`);
    if (!tip) continue;
    const [tx, ty] = tip.getAttribute("data-at").split(",").map(Number);
    for (const eye of tag.querySelectorAll(".eye")) {
      const r = eye.getBoundingClientRect();
      const x = (r.left + r.width / 2 - box.left) / sx, y = (r.top + r.height / 2 - box.top) / sy;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("class", "twine");
      line.setAttribute("d", `M${tx} ${ty}Q${(tx + x) / 2} ${(ty + y) / 2 + 3} ${x} ${y}`);
      g.appendChild(line);
    }
  }
};
