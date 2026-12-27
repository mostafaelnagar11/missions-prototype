/* Moving around, the top bar, and the controls every page shares */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const draw = id => $(`template[id="${id}"]`).content.firstElementChild.cloneNode(true);
const screen = $("#screen"), pick = $("#pick"), later = $("#later");
const order = $$("option", pick).map(o => o.value);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const SHAPE = { "4.13": "mail", "4.14": "phone", "4.15": "phone" };
/* Side panels slide over the page they were opened from */
const PANELS = {
  "1.2": ["1.1", "start"], "1.3": ["1.1", "start", "brief"],
  "2.5": ["brief", "brief"], "3.1": ["brief", "brief"], "3.2": ["brief", "brief"],
};
const SHEET = '[data-n="Sheet"]:not(.out)';
let S, now = null, under = null, from = null;

/* ---------- moving ---------- */
const place = id => ({ brief: briefId, check: checkId, queue: queueId }[id]?.() || id);
/* A click inside the pages: everything done so far stays */
function go(id) {
  id = id === "close" ? (now === "1.3" && from === "1.2" ? "1.2" : under) : place(id);
  if (id === now) return;
  enter(id);
  history.pushState({ id, S: structuredClone(S) }, "", "#" + id);
  render(id);
}
/* The menu, the arrows and Restart: the page as drawn */
function jump(id) {
  S = preset(id); forget(); under = null;
  history.pushState({ id, S: structuredClone(S) }, "", "#" + id);
  render(id);
}
/* The page changed in place: keep its number in step */
function mark(id, push) {
  now = under = id;
  history[push ? "pushState" : "replaceState"]({ id, S: structuredClone(S) }, "", "#" + id);
  bar();
}
function load() {
  let id = decodeURIComponent(location.hash.slice(1)), was = history.state;
  if (id === "5.3") id = "5.3a";
  if (!order.includes(id)) id = order[0];
  if (id === now) return;
  if (was?.id === id) S = structuredClone(was.S); else { S = preset(id); forget(); under = null; }
  render(id);
}
function render(id) {
  const panel = PANELS[id];
  if (!panel) id === under && $(SHEET, screen) ? shut() : page(id);
  else {
    if (!panel.slice(1).includes(FAMILY[under])) page(place(panel[0]));
    slide(id);
  }
  from = now; now = id;
  bar();
}
function page(id) {
  const kin = FAMILY[id] && FAMILY[id] === FAMILY[under], y = scrollY;
  const root = (BUILD[FAMILY[id]] || BUILD[id] || draw)(id);
  under = id;
  screen.replaceChildren(root);
  const drawn = $(`template[id="${id}"]`);
  screen.style.setProperty("--w", (drawn?.dataset.w || 1440) + "px");
  screen.style.setProperty("--h", (GROWS.includes(FAMILY[id]) ? 0 : drawn.dataset.h) + "px");
  document.documentElement.classList.remove("lock");
  document.body.classList.remove("mail", "phone", "grow", "show");
  if (SHAPE[id]) document.body.classList.add(SHAPE[id]);
  if (GROWS.includes(FAMILY[id])) document.body.classList.add("grow");
  fit();
  wire(root, LINKS[FAMILY[id]] || LINKS[id]);
  $$('[data-n="Breadcrumb"] [data-t]', root).slice(0, -1).forEach(e => CRUMBS[text(e)] && link(e, CRUMBS[text(e)]));
  $$('[data-n="Sidebar"] [data-t]', root).filter(e => text(e) === "Missions").forEach(e => link(e.parentElement.parentElement, "1.1"));
  scrollTo(0, 0);
  READY[FAMILY[id]]?.(root, id);
  if (kin) scrollTo(0, y);
  if (now) screen.focus({ preventScroll: true });
}

/* ---------- side panels ---------- */
function slide(id) {
  $$(".out", screen).forEach(e => e.remove());
  const old = $(SHEET, screen), root = screen.firstElementChild, src = draw(id);
  const sheet = $('[data-n="Sheet"]', src);
  if (old) old.replaceWith(sheet);
  else {
    const shade = $('[data-n="Overlay"]', src);
    root.append(shade, sheet);
    if (now) { shade.classList.add("in"); sheet.classList.add("in"); }
    $$('[data-n="Sidebar"],[data-n="Main"]', root).forEach(e => e.inert = true);
    document.documentElement.classList.add("lock");
  }
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-label", $(`template[id="${id}"]`).dataset.name);
  sheet.tabIndex = -1;
  dock(sheet);
  wire(sheet, LINKS[id]);
  sheet.focus({ preventScroll: true });
}
function shut() {
  const gone = $$('[data-n="Overlay"],[data-n="Sheet"]', screen);
  $$("[inert]", screen).forEach(e => e.inert = false);
  document.documentElement.classList.remove("lock");
  gone.forEach(e => { e.classList.remove("in"); e.classList.add("out"); });
  setTimeout(() => gone.forEach(e => e.remove()), calm.matches ? 0 : 160);
  screen.focus({ preventScroll: true });
}
/* The message box stays put above the footer; the rest of the panel scrolls */
function dock(sheet) {
  const box = $(':scope>div:nth-child(2)>[data-c="Input"]', sheet);
  if (!box) return;
  const holder = document.createElement("div");
  holder.className = "dock";
  box.parentElement.after(holder);
  holder.append(box);
}

/* ---------- rows that open in place ---------- */
const arrow = { up: '[data-n="Icon/chevron-up"]', down: '[data-n="Icon/chevron-down"]' };
function fold(row, inside, toggle) {
  act(row, toggle);
  row.show = (on, move = true) => {
    const look = on && move;
    move &&= !calm.matches;
    const icon = $(on ? arrow.down : arrow.up, row);
    if (icon) icon.replaceWith($(on ? arrow.up : arrow.down, $(`template[id="${on ? "2.2" : "2.1"}"]`).content).cloneNode(true));
    row.setAttribute("aria-expanded", on);
    clearTimeout(row.timer);
    const box = row.drawer ||= Object.assign(document.createElement("div"), { className: "drawer" });
    if (!box.firstChild) box.append(inside());
    if (on && !box.isConnected) { box.classList.toggle("shut", move); row.after(box); box.offsetHeight; }
    box.classList.toggle("shut", !on);
    if (!on) move ? row.timer = setTimeout(() => box.remove(), 200) : box.remove();
    if (look) reveal(row, box, move);
  };
  row.setAttribute("aria-expanded", false);
}
/* Bring what just opened into view without losing its title */
function reveal(row, box, move) {
  const look = () => {
    const top = row.getBoundingClientRect().top, end = box.getBoundingClientRect().bottom;
    const sticky = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z"));
    const over = end - (innerHeight - 76 * sticky), room = top - (40 + 160 * sticky);
    if (room < 0) scrollBy({ top: room, behavior: move ? "smooth" : "auto" });
    else if (over > 0) scrollBy({ top: Math.min(over, room), behavior: move ? "smooth" : "auto" });
  };
  move ? setTimeout(look, 200) : look();
}

/* ---------- making the controls work ---------- */
function press(el, role, run) {
  el.setAttribute("role", role);
  el.tabIndex = 0;
  el.addEventListener("click", e => { e.stopPropagation(); if (el.getAttribute("aria-disabled") !== "true") run(e); });
  el.addEventListener("keydown", e => {
    if (e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); if (el.getAttribute("aria-disabled") !== "true") run(e); }
  });
}
function link(el, to) {
  if (el.dataset.go) return;
  el.dataset.go = to;
  if (el.tagName === "svg") { el.removeAttribute("aria-hidden"); el.setAttribute("aria-label", /close/.test(el.dataset.n) ? "Close" : "Back"); }
  press(el, "link", () => go(to));
}
/* A control that changes the page it is on */
function act(el, run) {
  if (!el || el.dataset.go) return;
  el.dataset.go = "here";
  press(el, "button", run);
}
const button = (root, words) => $$('[data-c="Button"]', root).find(e => text(e).startsWith(words) && !/Disabled/.test(e.dataset.v));
/* Rows that open with an initial or a label before the name */
const LEAD = ["Queue item", "Run row", "Template card"];
function wire(root, links = []) {
  for (const [what, words, to, first] of links) {
    const found = what === "@" ? $$("[data-t], [data-t] span", root).filter(e => text(e) === words) : $$(`[data-c="${what}"],[data-n="${what}"]`, root)
      .filter(e => !/Disabled/.test(e.dataset.v) && (LEAD.includes(what) ? text(e).includes(words) : text(e).startsWith(words)));
    (first ? found.slice(0, 1) : found).forEach(e => link(e, to));
  }
  $$('[data-c="Button"][data-v*="Disabled"]', root).forEach(e => { e.setAttribute("role", "button"); e.setAttribute("aria-disabled", "true"); });
  boxes(root); switches(root); choices(root); fields(root); edits(root);
}

const tick = $$("template").map(t => $('[data-c="Checkbox"] svg', t.content)).find(Boolean);
function boxes(root) {
  $$('[data-c="Checkbox"]', root).forEach(box => {
    if (/Always/.test(box.dataset.v)) return;
    const row = box.closest('[data-c="Checkbox option"],[data-c="Checkbox card"],[data-c="Person row"]') || ($('[data-c="Input"]', box.parentElement) ? box : box.parentElement);
    if (!$("svg", box)) box.append(tick.cloneNode(true));
    row.setAttribute("aria-checked", /State=On/.test(box.dataset.v));
    if (row === box) box.setAttribute("aria-label", "Something else");
    press(row, "checkbox", () => { row.setAttribute("aria-checked", row.getAttribute("aria-checked") !== "true"); if (row.dataset.c === "Person row") left(row); });
  });
}
/* Leaving someone out of a batch changes the numbers */
function left(row) {
  const pane = row.closest('[data-n="Body"]');
  const out = $$('[data-c="Person row"][aria-checked=false]', pane).length;
  $$("[data-t]", pane).filter(e => /^Approve and send \d+$/.test(text(e)) || /^\d+ of \d+ · untick/.test(text(e))).forEach(e => {
    const send = /^Approve/.test(text(e)), n = e.dataset.all ||= text(e).match(/\d+/)[0];
    e.textContent = text(e).replace(/\d+/, n - out);
    if (send) e.parentElement.setAttribute("aria-disabled", n - out === 0);
  });
}
function switches(root) {
  $$('[data-c="Switch"]', root).forEach(s => {
    s.innerHTML = '<div class="knob"></div>';
    s.setAttribute("aria-checked", /State=On/.test(s.dataset.v));
    const name = s.closest('[data-c="Channel row"]'); if (name) s.setAttribute("aria-label", text($("[data-t]", name)));
    press(s, "switch", () => s.setAttribute("aria-checked", s.getAttribute("aria-checked") !== "true"));
  });
}
function choices(root) {
  for (const kind of ["Choice card", "Option"]) {
    const all = $$(`[data-c="${kind}"]`, root);
    /* Two ways to add people, and a paused question: the other choice is not drawn */
    if (all.some(e => /Size=Regular/.test(e.dataset.v)) || kind === "Option" && !all.some(e => /Selected/.test(e.dataset.v))) continue;
    const check = all.map(e => $('[data-n="Icon/check"]', e)).find(Boolean)?.outerHTML;
    const next = all.map(e => $('[data-n="Icon/chevron-right"]', e)).find(Boolean)?.outerHTML;
    const set = (e, on) => {
      e.setAttribute("aria-checked", on);
      const icon = $("svg", e); if (icon && check && next) icon.outerHTML = on ? check : next;
    };
    all.forEach(e => {
      set(e, /Selected/.test(e.dataset.v));
      press(e, "radio", () => { all.forEach(o => set(o, o === e)); e.dispatchEvent(new CustomEvent("chosen", { bubbles: true })); });
    });
  }
}
function fields(root) {
  $$('[data-c="Input"]', root).forEach(box => {
    const old = $("[data-t]", box), input = document.createElement("input"), unit = /unit/i.test(box.dataset.v);
    const gap = [...box.children].find(e => e.tagName === "DIV" && !("t" in e.dataset));
    if (unit) {
      const filled = /^\d/.test(text(old));
      input.className = "s304 field";
      input.inputMode = "decimal";
      input.setAttribute("aria-label", text($("[data-t]", box.parentElement)));
      if (filled) { input.value = text(old); old.remove(); }
      gap.replaceWith(input);
    } else {
      input.className = old.className + " field";
      input.placeholder = text(old);
      input.setAttribute("aria-label", text(old));
      gap?.remove();
      old.replaceWith(input);
    }
    box.addEventListener("click", e => { e.stopPropagation(); input.focus(); });
  });
}
/* A note to the agent: her usual words are filled in, and she can change them */
function note(root, words, send) {
  const box = $$('[data-c="Input"][data-v*="Type=Message"]', root).at(-1), input = $("input", box), icon = $("svg", box);
  const run = () => input.value.trim() ? send(input.value.trim()) : input.focus();
  input.addEventListener("focus", () => { if (!input.value) input.value = words; });
  input.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  act(icon, run);
  icon.removeAttribute("aria-hidden");
  icon.setAttribute("aria-label", "Send");
}
/* Edit, beside a draft: type straight into it */
function edits(root) {
  $$("[data-t]", root).filter(e => text(e) === "Edit").forEach(e => {
    let near = e.parentElement;
    while (near && !$('[data-c="Email card"]', near)) near = near === root ? null : near.parentElement;
    if (!near) return;
    const card = $('[data-c="Email card"]', near), body = card.lastElementChild;
    act(e, () => {
      body.contentEditable = "true";
      body.focus();
      getSelection().selectAllChildren(body);
      getSelection().collapseToEnd();
    });
    body.addEventListener("keydown", k => k.key === "Escape" && body.blur());
    body.addEventListener("blur", () => { body.contentEditable = "false"; });
  });
}

/* ---------- scale: drawn at 1440 wide, smaller windows scale it down, wider ones give it room ---------- */
function fit() {
  const w = document.documentElement.clientWidth, own = parseFloat(screen.style.getPropertyValue("--w"));
  const alone = !!SHAPE[under];
  const z = alone ? Math.min(1, w / own) : Math.min(1.15, Math.max(.5, w / 1440));
  const top = document.body.classList.contains("clean") ? 0 : 40;
  const s = document.documentElement.style;
  s.setProperty("--z", z);
  s.setProperty("--wide", (alone ? own : Math.max(1440, w / z)) + "px");
  s.setProperty("--top", top / z + "px");
  s.setProperty("--vh", (innerHeight - top) / z + "px");
}

/* ---------- top bar ---------- */
function bar() {
  const name = $(`option[value="${now}"]`, pick).textContent;
  pick.value = now;
  document.title = `${name} · Missions prototype`;
  screen.setAttribute("aria-label", name);
  $("#prev").disabled = now === order[0];
  $("#next").disabled = now === order.at(-1);
  later.hidden = !LATER[now];
  if (LATER[now]) later.textContent = `Skip ahead: ${LATER[now][0]}`;
}
const step = n => { const id = order[order.indexOf(now) + n]; if (id) jump(id); };
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#restart").onclick = () => jump(order[0]);
later.onclick = () => go(LATER[now][1]);
pick.onchange = () => jump(pick.value);

/* A click on something that leads nowhere shows what does */
let timer;
screen.addEventListener("click", () => {
  document.body.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => document.body.classList.remove("show"), 700);
});
addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "Escape" && $(SHEET, screen)) go("close");
  if (e.key.toLowerCase() === "h") { document.body.classList.toggle("clean"); fit(); }
});
addEventListener("resize", fit);
addEventListener("popstate", load);
load();
