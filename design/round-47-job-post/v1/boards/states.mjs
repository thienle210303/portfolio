// The four states, as markup for the built notepad (its own classes: ask-sheet.tsx, globals.css).
// The post is made up. Every ring is one the tested matcher really draws (../README.md).
const RING = `<i class="jp-pen" aria-hidden="true"></i>`;
const ring = (words, on) => `<button type="button" class="jp-ring"${on ? ' aria-pressed="true"' : ""}>${words}${RING}</button>`;

const css = `
.jp-post { position: relative; margin: 14px 6px 10px 2px; padding: 20px 18px 16px; rotate: -.4deg;
  background: var(--ground); color: var(--fg); box-shadow: 0 1px 1px rgb(30 40 35 / .1), 0 5px 10px -5px rgb(30 40 35 / .32); }
.jp-post h4 { font: 700 16px/1.3 var(--font-mono); margin: 0 0 4px; }
.jp-post h5 { font: 700 13px/1.3 var(--font-mono); margin: 12px 0 0; color: var(--fg-muted); }
.jp-post p, .jp-post li { font: 400 14px/2.05 var(--font-mono); }
.jp-post ul { list-style: none; margin: 0; padding: 0; } .jp-post li { padding-left: 14px; text-indent: -14px; } .jp-post li::before { content: "- "; }
.jp-ring { position: relative; display: inline; margin-inline: 5px; padding: 3px 1px; border: 0; background: none; font: inherit; font-weight: 700; color: var(--fg); white-space: nowrap; cursor: pointer; text-indent: 0; }
.jp-pen { position: absolute; inset: -2px calc(-6px - 4%) -3px; background: var(--accent); mask: url(/scenery/pen-ring.svg) no-repeat 0 0 / 100% 100%; pointer-events: none; }
.jp-ring[aria-pressed] { background: color-mix(in srgb, var(--accent) 16%, transparent); }
.jp-foot { padding-top: 6px; }
.jp-step { display: flex; align-items: center; justify-content: space-between; font: 400 12px var(--font-mono); color: var(--fg-muted); }
.jp-step button, .jp-quiet { min-height: 44px; padding: 0 2px; border: 0; background: none; font: 400 13px var(--font-mono); color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
.jp-bring { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; border: 0; background: none; padding: 0; text-align: left; font: 700 14px var(--font-mono); color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
.jp-bring i { position: relative; flex: none; width: 20px; height: 25px; background: var(--ground); border: 1.5px solid var(--fg); clip-path: polygon(0 0, 65% 0, 100% 28%, 100% 100%, 0 100%); }
.jp-bring i::after { content: ""; position: absolute; inset: 9px 3px 4px; background: repeating-linear-gradient(var(--fg-muted) 0 1px, transparent 1px 4px); }
.jp-area { width: 100%; height: 168px; resize: none; padding: 10px 12px; border: 1.5px solid var(--fg); border-radius: 2px; background: var(--ground); color: var(--fg); font: 400 16px/1.5 var(--font-mono); }
.jp-row { display: flex; align-items: center; justify-content: space-between; }
`;

const post = `<div class="jp-post"><span class="ask-tape"></span>
<h4>Software Engineer, Data Platform</h4>
<h5>What you'll need</h5><ul>
<li>A degree in <span style="white-space:nowrap">${ring("computer science")},</span> or the same by experience</li>
<li>3+ years of ${ring("backend")} work</li>
<li>Strong ${ring("Python")} and ${ring("SQL")}</li>
<li>${ring("Web scraping", true)} at scale, ${ring("Playwright")} or similar</li>
<li>${ring("Docker")} and Kubernetes</li></ul>
<h5>Nice to have</h5><ul>
<li>Go or ${ring("Rust")}</li>
<li>Hands-on work with ${ring("AI agents")}</li></ul></div>`;

const slip = (n) => `<div class="flex justify-end"><div class="ask-slip-lift"><p class="ask-slip flex min-w-0 bg-ground"><span class="ask-slip-stub font-mono text-[12px] leading-[1.15] text-fg-muted">No.<br>01</span><span class="flex min-w-0 flex-col py-2 pr-4 pl-3"><span class="font-mono text-[12px] tracking-(--tracking-caps) text-fg-muted uppercase">you brought</span><span class="font-serif text-[17px] leading-snug italic">a job post, ${n} lines</span></span></p></div></div>`;
const said = (did) => `<div class="mt-2 flex flex-wrap items-baseline gap-x-2.5"><p class="font-mono text-[12px] text-accent">I said</p><span class="font-mono text-[12px] text-fg-muted">${did}</span></div>`;
const line = (t) => `<p class="ask-lined mt-1 font-serif text-[17px] text-fg italic">${t}</p>`;

export const STATES = {
  "1-idle": { css, bring: true },
  "2-paste": { css, paste: true },
  "3-marked": {
    css, open: true, found: true,
    log: slip(8) + said("read your post, circled 9 things") + line("These I've worked with. The rest I haven't written about here, so ask me.") + post,
    foot: `<div class="jp-foot"><div class="jp-step"><span>5 of 9: Web scraping</span><button type="button">Next ring</button></div>
      <div class="ask-clip relative min-w-0 bg-ground px-3.5 pt-4 pb-3"><span class="ask-tape"></span>
      <p class="text-[15px] leading-[1.5] text-fg">Built a multi-agent AI scraping platform supporting <span class="ask-figure">264</span> production scrapers across <span class="ask-figure">88</span> retailers. It finds data sources, gets past bot checks, writes the code and validates it.</p>
      <p class="mt-2 font-mono text-[12px] leading-[1.45] text-fg-muted"><span class="ask-ink">From</span> Software Engineer, DoorDash, Inc.</p>
      <a class="ask-clip-tab" href="#work"><span class="ask-clip-tab-paper">Moon, take me there</span></a></div></div>`,
  },
  "4-none": {
    css, open: true, found: false,
    log: slip(4) + said("read your post, circled nothing") + line("Nothing in it is something I've written about here. Ask me anyway.")
      + `<div class="jp-post"><span class="ask-tape"></span><h4>Licensed Electrician</h4><h5>What you'll need</h5><ul><li>A state journeyman license</li><li>Your own hand tools</li><li>Work at heights</li></ul></div>`,
  },
};
