const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const text = el => el.textContent.replace(/\s+/g, " ").trim();
const screen = $("#screen"), pick = $("#pick"), later = $("#later");
const order = $$("template").map(t => t.id);
const shape = { "4.13": "mail", "4.14": "phone", "4.15": "phone", "2.6": "board", "5.3": "board" };
/* Steps on the same page: the scroll position stays */
const same = [["2.1", "2.2", "2.3", "2.4"], ["4.3", "4.4", "4.5", "4.6", "4.7", "4.8"]];
let now = null, before = null, stay = false, sent = false;

/* ---------- moving between screens ---------- */
function go(id) {
  if (id.startsWith("back:")) id = before && before[0] === "2" && before !== now ? before : id.slice(5);
  if (id === now) return scrollTo(0, 0);
  location.hash = id;
}
function show() {
  const id = order.includes(location.hash.slice(1)) ? location.hash.slice(1) : order[0];
  if (id === now) return;
  before = now; now = id;
  const t = $(`template[id="${id}"]`);
  screen.replaceChildren(t.content.cloneNode(true));
  screen.style.setProperty("--w", t.dataset.w + "px");
  screen.style.setProperty("--h", t.dataset.h + "px");
  document.body.classList.remove("mail", "phone", "board", "sheet", "show");
  if (shape[id]) document.body.classList.add(shape[id]);
  if ($('[data-n="Sheet"]', screen)) document.body.classList.add("sheet");
  document.title = `${id} ${t.dataset.name} · Missions prototype`;
  screen.setAttribute("aria-label", t.dataset.name);
  pick.value = id;
  $("#prev").disabled = id === order[0];
  $("#next").disabled = id === order.at(-1);
  later.hidden = !LATER[id];
  if (LATER[id]) later.textContent = `Skip ahead: ${LATER[id][0]}`;
  fit(); wire(id);
  if (id === "4.14" && sent) approved();
  scrollTo(0, stay && same.some(g => g.includes(id) && g.includes(before)) ? scrollY : 0);
  stay = false;
  if (id === "2.2") $$('[data-go="2.3"]', screen)[0].scrollIntoView({ block: "nearest" });
  if (before) screen.focus({ preventScroll: true });
}

/* Drawn at 1440 wide: smaller windows scale it down, wider ones give it room */
function fit() {
  const w = document.documentElement.clientWidth, own = parseFloat(screen.style.getPropertyValue("--w"));
  const alone = !!shape[now];
  const z = alone ? Math.min(1, w / own) : Math.min(1.15, Math.max(.5, w / 1440));
  const bar = document.body.classList.contains("clean") ? 0 : 40;
  const s = document.documentElement.style;
  s.setProperty("--z", z);
  s.setProperty("--wide", (alone ? own : Math.max(1440, w / z)) + "px");
  s.setProperty("--top", bar / z + "px");
  s.setProperty("--vh", (innerHeight - bar) / z + "px");
}

/* ---------- making the controls work ---------- */
function press(el, role, run) {
  el.setAttribute("role", role);
  el.tabIndex = 0;
  el.addEventListener("click", e => { e.stopPropagation(); run(); });
  el.addEventListener("keydown", e => {
    if (e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); run(); }
  });
}
function link(el, to) {
  if (el.dataset.go) return;
  el.dataset.go = to;
  if (el.tagName === "svg") { el.removeAttribute("aria-hidden"); el.setAttribute("aria-label", "Close"); }
  press(el, "link", () => {
    stay = true;
    if (now === "4.15" && /^Approve/.test(text(el))) sent = true;
    go(to);
  });
}
/* Rows that open with an initial or a label before the name */
const LEAD = ["Queue item", "Run row", "Template card"];
function wire(id) {
  for (const [what, words, to, first] of LINKS[id] || []) {
    const found = what === "@" ? $$("[data-t], [data-t] span", screen).filter(e => text(e) === words) : $$(`[data-c="${what}"],[data-n="${what}"]`, screen)
      .filter(e => !/Disabled/.test(e.dataset.v) && (LEAD.includes(what) ? text(e).includes(words) : text(e).startsWith(words)));
    (first ? found.slice(0, 1) : found).forEach(e => link(e, to));
  }
  $$('[data-c="Button"][data-v*="Disabled"]', screen).forEach(e => { e.setAttribute("role", "button"); e.setAttribute("aria-disabled", "true"); });
  boxes(); switches(); choices(id); fields(id); dock();
  if (document.body.classList.contains("sheet")) return $$('[data-n="Sidebar"],[data-n="Main"]', screen).forEach(e => e.inert = true);
  $$('[data-n="Breadcrumb"] [data-t]', screen).slice(0, -1).forEach(e => CRUMBS[text(e)] && link(e, CRUMBS[text(e)]));
  $$('[data-n="Sidebar"] [data-t]', screen).filter(e => text(e) === "Missions").forEach(e => link(e.parentElement.parentElement, "1.1"));
}

const tick = $$("template").map(t => $('[data-c="Checkbox"] svg', t.content)).find(Boolean);
function boxes() {
  $$('[data-c="Checkbox"]', screen).forEach(box => {
    if (/Always/.test(box.dataset.v)) return;
    const row = box.closest('[data-c="Checkbox option"],[data-c="Checkbox card"],[data-c="Person row"]') || ($('[data-c="Input"]', box.parentElement) ? box : box.parentElement);
    if (!$("svg", box)) box.append(tick.cloneNode(true));
    row.setAttribute("aria-checked", /State=On/.test(box.dataset.v));
    if (row === box) box.setAttribute("aria-label", "Something else");
    press(row, "checkbox", () => { row.setAttribute("aria-checked", row.getAttribute("aria-checked") !== "true"); count(); });
  });
}
/* Maya's quote was approved on the phone, so she leaves the list */
function approved() {
  $('[data-c="Queue item"]', screen).remove();
  $$("[data-t]", screen).forEach(e => {
    const was = text(e);
    if (was === "5") e.textContent = "4";
    if (was === "4") e.textContent = "3";
    if (was.startsWith("5 waiting")) e.textContent = "4 waiting for you · oldest 15 hours";
  });
}
/* Leaving someone out of a batch changes the numbers */
function count() {
  const out = $$('[data-c="Person row"][aria-checked=false]', screen).length;
  $$('[data-c="Button"] [data-t]', screen).filter(e => /^Approve and send \d+$/.test(text(e))).forEach(e => {
    e.dataset.all ||= text(e).match(/\d+$/)[0];
    e.textContent = `Approve and send ${e.dataset.all - out}`;
  });
  $$("[data-t]", screen).filter(e => /^\d+ of \d+ · untick/.test(text(e))).forEach(e => {
    e.dataset.all ||= text(e).match(/^\d+/)[0];
    e.textContent = text(e).replace(/^\d+/, e.dataset.all - out);
  });
}
function switches() {
  $$('[data-c="Switch"]', screen).forEach(s => {
    s.innerHTML = '<div class="knob"></div>';
    s.setAttribute("aria-checked", /State=On/.test(s.dataset.v));
    const name = s.previousElementSibling && text(s.previousElementSibling); if (name) s.setAttribute("aria-label", name);
    press(s, "switch", () => s.setAttribute("aria-checked", s.getAttribute("aria-checked") !== "true"));
  });
}
function choices(id) {
  if (["3.1", "3.2", "4.10"].includes(id)) return;
  for (const kind of ["Choice card", "Option"]) {
    const all = $$(`[data-c="${kind}"]`, screen);
    const check = kind === "Option" && all.map(e => $('[data-n="Icon/check"]', e)).find(Boolean)?.outerHTML;
    const arrow = kind === "Option" && all.map(e => $('[data-n="Icon/chevron-right"]', e)).find(Boolean)?.outerHTML;
    const set = (e, on) => {
      e.setAttribute("aria-checked", on);
      const icon = $("svg", e); if (icon && check && arrow) icon.outerHTML = on ? check : arrow;
    };
    all.forEach(e => {
      set(e, /Selected/.test(e.dataset.v));
      press(e, "radio", () => all.forEach(o => set(o, o === e)));
    });
  }
}
function fields(id) {
  $$('[data-c="Input"][data-v*="Type=Message"],[data-c="Input"][data-v*="Type=Text,"]', screen).forEach(box => {
    const old = $("[data-t]", box), input = document.createElement("input");
    input.className = old.className + " field";
    input.placeholder = text(old);
    input.setAttribute("aria-label", text(old));
    old.nextElementSibling?.tagName === "DIV" && old.nextElementSibling.remove();
    old.replaceWith(input);
    box.addEventListener("click", e => { e.stopPropagation(); input.focus(); });
    if (!NOTES[id]) return;
    const [note, to] = NOTES[id];
    box.dataset.go = to;
    input.addEventListener("focus", () => { if (!input.value) input.value = note; });
    input.addEventListener("keydown", e => { if (e.key === "Enter") go(to); });
    const send = $("svg", box); if (send) { link(send, to); send.setAttribute("aria-label", "Send"); }
  });
}

/* In a side panel the message box stays put above the footer; the rest scrolls */
function dock() {
  const box = $('[data-n="Sheet"]>div:nth-child(2)>[data-c="Input"]', screen);
  if (!box) return;
  const bar = document.createElement("div");
  bar.className = "dock";
  box.parentElement.after(bar);
  bar.append(box);
}

/* ---------- top bar ---------- */
const step = n => { const id = order[order.indexOf(now) + n]; if (id) go(id); };
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#restart").onclick = () => { sent = false; go(order[0]); };
later.onclick = () => go(LATER[now][1]);
pick.onchange = () => go(pick.value);

/* A click on something that leads nowhere shows what does */
let timer;
screen.addEventListener("click", () => {
  document.body.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => document.body.classList.remove("show"), 700);
});
addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
  if (e.key.toLowerCase() === "h") { document.body.classList.toggle("clean"); fit(); }
});
addEventListener("resize", fit);
addEventListener("hashchange", show);
show();
