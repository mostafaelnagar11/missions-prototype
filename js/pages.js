/* The pages that change in place. Every piece comes from a screen drawn in Figma: a row, a card or a line is taken
   from the screen that shows that state. Where Figma shows no result, the control does nothing. */
const FAMILY = {
  "1.1": "start", "2.1": "brief", "2.2": "brief", "2.3": "brief", "2.4": "brief", "2.6": "brief", "2.7": "brief",
  "3.3": "check", "3.4": "check", "3.5": "check", "3.6": "check",
  "4.3": "queue", "4.4": "queue", "4.5": "queue", "4.6": "queue", "4.7": "queue", "4.8": "queue",
  "4.12": "run", "5.2": "results", "5.3a": "results", "5.3b": "results", "5.3c": "results",
};
/* Pages as tall as what is on them */
const GROWS = ["brief", "check", "run", "results"];

/* ---------- what has been done so far ---------- */
const fresh = () => ({
  brief: { answered: false, note: "", example: false, open: "" },
  check: { limit: false, send: "", signals: true, more: false, change: false },
  queue: { at: "queue", done: [], sel: "maya", note: "", bounced: false, sent: "" },
  phone: false,
});
/* The state each numbered screen is drawn in */
function preset(id) {
  const s = fresh(), { brief: b, check: c, queue: q } = s;
  if (!/^1|^2.[1267]$/.test(id)) b.answered = true;
  if (!/^1|^2.[12367]$/.test(id)) b.note = NOTES.brief;
  if (id === "2.2") b.open = "ask";
  if (id === "2.6") b.open = "goal";
  if (id === "2.7") b.example = true;
  if (["3.4", "3.5"].includes(id)) Object.assign(c, { limit: true, send: "auto", more: id === "3.4" });
  if (id === "3.6") Object.assign(c, { limit: true, send: "ask", more: true });
  if (["4.1", "4.2"].includes(id)) q.at = id;
  if (["4.4", "4.8"].includes(id)) Object.assign(q, { done: ["maya"], sel: "priya", bounced: id === "4.8", sent: id === "4.4" ? "Maya Chen" : "" });
  if (id === "4.5") q.sel = "five";
  if (id === "4.6") q.note = NOTES.queue;
  if (id === "4.7") q.sel = "jonas";
  if (/^4.9$|^4.1[3-6]$|^5/.test(id)) q.done = ["maya", "priya", "five", "jonas"];
  return s;
}
/* What a move from one page to another settles */
function enter(id) {
  if (under !== id && FAMILY[under] === "brief" && !PANELS[id]) S.brief.open = "";
  if (id === "2.1") { S.brief = fresh().brief; opened = {}; }
  if (id === "3.6") S.check = preset("3.6").check;
  if (now === "3.2" && id === "4.1") Object.assign(S, { queue: preset(id).queue, check: fresh().check });
  if (now === "4.1" && id === "4.2") S.queue.at = id;
  if (now === "4.2" && id === "4.3") S.queue = fresh().queue;
}
let kept = {}, opened = {};
function forget() { kept = {}; opened = {}; }

/* ---------- 2 · the brief ---------- */
const ROWS = { goal: "Goal", who: "Who", may: "What it may do", ask: "Ask me first", set: "Set for you" };
const rowOf = (root, words) => $$('[data-c="Brief row"]', root).find(r => text(r).startsWith(words));
const sub = row => $$("[data-t]", row).at(-1);
function briefId() {
  const b = S.brief;
  if (b.example) return "2.7";
  if (b.open && b.open !== "ask") return "2.6";
  return b.note ? "2.4" : b.answered ? "2.3" : b.open ? "2.2" : "2.1";
}
function buildBrief() {
  const b = S.brief, base = b.example ? "2.7" : b.note ? "2.4" : b.answered ? "2.3" : "2.1";
  const root = draw(base);
  if (b.answered !== ["2.3", "2.4"].includes(base)) answer(root);
  if (b.note && b.note !== NOTES.brief) $$("[data-t]", root).filter(e => text(e).includes(NOTES.brief)).forEach(e => e.textContent = e.textContent.replace(NOTES.brief, b.note));
  return root;
}
/* The parts of the page her one answer changes */
function answer(root) {
  const src = draw(S.brief.answered ? "2.3" : "2.1");
  const head = r => $$("[data-t]", r).find(e => /^Drafted from the template/.test(text(e)));
  rowOf(root, ROWS.ask).replaceWith(rowOf(src, ROWS.ask));
  head(root).textContent = head(src).textContent;
  $('[data-n="Footer"]', root).replaceWith($('[data-n="Footer"]', src));
}
function readyBrief(root) {
  Object.keys(ROWS).forEach(key => foldBrief(root, key));
  if (S.brief.open) {
    const row = rowOf(root, ROWS[S.brief.open]);
    row.show(true, false);
    reveal(row, row.drawer, false);
  }
  if (S.brief.example) return;
  if (S.brief.note) $$('[data-t]', root).filter(e => ["Undo", "Remove"].includes(text(e))).forEach(e => act(e, () => { S.brief.note = ""; again(); }));
  else note(root, NOTES.brief, words => { S.brief.note = words; again(); });
}
/* The brief again, in its new state, at the same place on the page */
function again() {
  const id = briefId();
  history.pushState({ id, S: structuredClone(S) }, "", "#" + id);
  page(id); now = id; bar();
}
function foldBrief(root, key) {
  const row = rowOf(root, ROWS[key]);
  fold(row, () => opened[key] ||= inside(key), () => openRow(root, S.brief.open === key ? "" : key));
  if (opened[key]) say(row, key);
}
function openRow(root, key) {
  const was = S.brief.open;
  S.brief.open = key;
  if (was) { const row = rowOf(root, ROWS[was]); row.show(false); say(row, was); }
  if (key) rowOf(root, ROWS[key]).show(true);
  mark(briefId());
}
/* What a row holds when open: 2.2 for the answer, 2.6 for the rest */
function inside(key) {
  const box = document.createElement("div"), src = draw(key === "ask" ? "2.2" : "2.6");
  let next = rowOf(src, ROWS[key]).nextElementSibling;
  while (next) { const e = next; next = next.nextElementSibling; box.append(e); }
  wire(box, LINKS["2.6"]);
  act(button(box, "Done"), () => openRow(screen, ""));
  act(button(box, "Confirm"), confirm);
  return box;
}
function confirm() {
  if (S.brief.answered) return openRow(screen, "");
  S.brief.answered = true; S.brief.open = "";
  const old = rowOf(screen, ROWS.ask), box = old.drawer;
  answer(screen);
  const row = rowOf(screen, ROWS.ask);
  wire($('[data-n="Footer"]', screen), LINKS.brief);
  foldBrief(screen, "ask");
  row.drawer = box;
  row.show(false);
  mark(briefId(), true);
}
/* The closed row says what is inside it, in the same words as the drawing */
const and = (a, last = " and ") => a.length > 1 ? a.slice(0, -1).join(", ") + last + a.at(-1) : a.join("");
const on = (root, words) => $$("[aria-checked=true]", root).some(e => text(e).startsWith(words));
function say(row, key) {
  const box = opened[key], line = sub(row);
  if (!box) return;
  if (key === "goal") {
    const [days, ...wait] = $$("input", box), left = wait.filter(e => !e.value.trim()).length, badge = $('[data-c="Badge"]', row);
    line.textContent = `Upgrade to a paid plan before the ${days.value.trim() || 14}-day trial ends`;
    badge.style.visibility = left ? "" : "hidden";
    if (left) $("[data-t]", badge).textContent = `${left} can wait`;
  }
  if (key === "who") line.textContent = line.textContent.replace(/one run per \w+/, `one run per ${on(box, "Person") ? "person" : "company"}`);
  if (key === "may") {
    const names = { "Send email": "email", "Message in": "messages in your app", "WhatsApp": "WhatsApp", "Text message": "SMS", "Phone": "calls", "Book": "meetings", "Send a gift": "gifts", "Dinner": "event invites" };
    const state = $$('[data-c="Channel row"]', box).map(r => [names[Object.keys(names).find(k => text(r).startsWith(k))], $("[role=switch]", r).getAttribute("aria-checked") === "true"]);
    const yes = Object.values(names).filter(n => state.some(([m, v]) => m === n && v)), no = Object.values(names).filter(n => n !== "event invites" && !yes.includes(n));
    const words = [and(yes), no.length ? `${and(no)} ${no.length > 1 || /s$|app$/.test(no[0]) ? "are" : "is"} off` : ""].filter(Boolean).join(" · ");
    line.textContent = words[0].toUpperCase() + words.slice(1);
  }
  if (key === "ask" && S.brief.answered) {
    const own = $('[data-c="Input"]', box), list = [["Offers a discount", "a discount"], ["Offers a longer trial", "a longer trial"], ["Sends a price", "a price or a quote"]].filter(([w]) => on(box, w)).map(([, w]) => w);
    if (own.parentElement.querySelector('[data-c="Checkbox"][aria-checked=true]') && $("input", own).value.trim()) list.push($("input", own).value.trim());
    line.textContent = `Every message until you let it send · always before ${and([...list, "writing to anyone else"], " or ")}`;
  }
}

/* ---------- 3 · the go-live check ---------- */
const checkId = () => S.check.limit && S.check.send ? "3.4" : "3.3";
const HEADS = { limit: /^The monthly limit/, send: /^(Choose how approvals work|Messages will send|You approve every)/ };
const checkRow = (root, key) => {
  const line = $$('[data-n="Body"] [data-t]', root).find(e => HEADS[key].test(text(e)));
  let row = line; while (!$(":scope>[data-c]", row.parentElement) || row.parentElement.children.length < 5) row = row.parentElement;
  return row;
};
function buildCheck(id) {
  const c = S.check, root = draw(id);
  if (id === "3.3" && c.limit) checkRow(root, "limit").replaceWith(checkRow(draw("3.4"), "limit"));
  const drawn = { "3.3": "", "3.4": "auto", "3.5": "auto", "3.6": "ask" }[id];
  if (c.change) checkRow(root, "send").replaceWith(checkRow(draw("3.3"), "send"));
  else if (c.send !== drawn) checkRow(root, "send").replaceWith(checkRow(draw(c.send === "ask" ? "3.6" : "3.4"), "send"));
  if (id === "3.3" && (c.limit || c.send)) $$("[data-t]", root).forEach(e => {
    if (/^2 to settle/.test(text(e))) e.textContent = e.textContent.replace("2 to", "1 to");
    if (text(e) === "2 things to settle first") e.textContent = "1 thing to settle first";
  });
  /* Rows below start closed; what was drawn open is opened again on arrival */
  if (id === "3.4" || id === "3.6") rowOf(root, "What changes").nextElementSibling.remove();
  if (id === "3.5") rowOf(root, "2 of 4").nextElementSibling.remove();
  counts(root);
  return root;
}
function readyCheck(root, id) {
  const c = S.check, redo = () => { const to = id === "3.3" ? checkId() : id; if (to === "3.4" && id === "3.3") c.more = true; page(to); to === id ? mark(to) : mark(to, true); };
  act(button(root, "Raise to 10,000 credits"), () => { c.limit = true; redo(); });
  const send = checkRow(root, "send"), cards = $$('[data-c="Choice card"]', send);
  cards.forEach((e, i) => {
    if (c.change) e.setAttribute("aria-checked", (i === 1) === (c.send === "auto"));
    e.addEventListener("chosen", () => setTimeout(() => { c.send = i ? "auto" : "ask"; c.change = false; if (screen.contains(e)) redo(); }, calm.matches ? 0 : 250));
  });
  if (!cards.length) act($$("[data-t]", send).find(e => text(e) === "Change"), () => { c.change = true; redo(); });

  const more = rowOf(root, "What changes"), line = sub(more), closed = text(sub(rowOf(draw("3.3"), "What changes"))), open = text(sub(rowOf(draw("3.4"), "What changes")));
  const flip = (row, key, words) => {
    row.set = (move = true) => { words?.(c[key]); row.show(c[key], move); };
    return () => { c[key] = !c[key]; row.set(); mark(id); };
  };
  fold(more, () => {
    const box = document.createElement("div");
    box.append(rowOf(draw(id === "3.6" ? "3.6" : "3.4"), "What changes").nextElementSibling);
    if (c.send === "ask") {
      const welcome = r => $$("[data-t]", r).find(e => /^Each gets a welcome/.test(text(e)));
      welcome(box).textContent = welcome(draw("3.6")).textContent;
    }
    wire(box);
    return box;
  }, flip(more, "more", is => line.textContent = is ? open : closed));
  more.set(false);
  const two = rowOf(root, "2 of 4");
  if (two) {
    fold(two, () => { const box = document.createElement("div"); box.append(rowOf(draw("3.5"), "2 of 4").nextElementSibling); return box; }, flip(two, "signals"));
    two.set(false);
  }
}

/* ---------- 4 · needs you ---------- */
const ITEMS = {
  maya: { name: "Maya Chen", n: 1 }, priya: { name: "Priya Nair", n: 1 }, five: { name: "5 check-ins", n: 5 }, jonas: { name: "Jonas Weber", n: 1 },
};
const KEYS = Object.keys(ITEMS);
const waiting = () => S.queue.done.length === KEYS.length ? 0 : 12 - S.queue.done.reduce((n, k) => n + ITEMS[k].n, 0);
function queueId() {
  const q = S.queue;
  if (q.at !== "queue") return q.at;
  if (q.done.length === KEYS.length) return "4.9";
  return { maya: q.note ? "4.6" : "4.3", priya: q.bounced ? "4.8" : "4.4", five: "4.5", jonas: "4.7" }[q.sel];
}
const listOf = root => $('[data-c="Queue header"]', root).parentElement;
const keyOf = item => KEYS.find(k => text(item).includes(ITEMS[k].name));
function buildQueue(id) {
  const q = S.queue, root = draw(id), list = listOf(draw("4.3")), items = () => $$('[data-c="Queue item"]', list);
  const chosen = items()[0].className, plain = items()[1].className;
  if (q.bounced) {
    items()[1].remove();
    const back = [...listOf(draw("4.8")).children].slice(1, 3);
    list.firstElementChild.after(...back);
  }
  let at = 0, start = 0, end = 0;
  items().forEach(e => {
    const key = keyOf(e);
    if (q.done.includes(key)) return e.remove();
    const mine = key === q.sel, n = ITEMS[key]?.n || 1;
    e.className = mine ? chosen : plain;
    e.dataset.v = e.dataset.v.replace(/State=\w+/, mine ? "State=Selected" : "State=Default");
    if (mine) { e.setAttribute("aria-current", "true"); start = at + 1; end = at + n; }
    at += n;
  });
  const total = waiting(), group = { "Approve a message": 0, "Answer a question": 0 };
  items().forEach(e => {
    let head = e; while (head.dataset.c !== "Queue group" && head.previousElementSibling) head = head.previousElementSibling;
    const name = text($("[data-t]", head)); if (name in group) group[name] += ITEMS[keyOf(e)]?.n || 1;
  });
  $$('[data-c="Queue group"]', list).forEach(e => { const [name, n] = $$("[data-t]", e); n.textContent = group[text(name)]; });
  $("[data-t]", list).textContent = `${total} waiting for you`;
  const old = listOf(root), pane = old.nextElementSibling;
  old.replaceWith(list);
  $$('[data-t]', root).filter(e => /runs do not need you now$/.test(text(e))).forEach(e => e.textContent = `${40 - total} runs do not need you now`);
  counts(root);

  /* The green line: what was just sent */
  if (id === "4.4") pane.firstElementChild.remove();
  const first = !kept[id];
  if (first) kept[id] = pane; else pane.remove();
  const live = kept[id];
  $(".sent", live)?.remove();
  if (q.sent) {
    const strip = listOf(draw("4.4")).nextElementSibling.firstElementChild, [words, run] = $$("[data-t]", strip);
    strip.classList.add("sent");
    words.textContent = `Sent to ${q.sent}.`;
    q.sent === ITEMS.maya.name ? link(run, "4.12") : run.remove();
    live.prepend(strip);
  }
  if (first && id === "4.6" && q.note !== NOTES.queue) $$("[data-t]", live).filter(e => text(e) === NOTES.queue).forEach(e => e.textContent = q.note);
  const pager = $('[data-c="Pager"]', live), look = draw("4.3"), [no, yes] = $$('[data-c="Pager"] [data-c="Icon button"]', look).map(e => e.className);
  $("[data-t]", pager).textContent = `${end > start ? `${start} to ${end}` : start} of ${total}`;
  $$('[data-c="Icon button"]', pager).forEach((e, i) => { const off = i ? end === total : start === 1; e.className = off ? no : yes; e.setAttribute("aria-disabled", off); });
  return root;
}
function readyQueue(root, id) {
  const list = listOf(root), first = !!list.nextElementSibling, pane = kept[id];
  if (!first) list.after(pane);
  $$('[data-c="Queue item"]', list).forEach(e => { const key = keyOf(e); if (key) act(e, () => pickOne(key)); });
  if (!first) return;
  $$('[data-c="Icon button"]', pane).forEach((e, i) => { act(e, () => turn(i ? 1 : -1)); e.setAttribute("aria-label", i ? "Next" : "Previous"); });
  if (["4.3", "4.6"].includes(id)) link(button(pane, "Open run"), "4.12");
  if (id === "4.3") note(pane, NOTES.queue, words => { S.queue.note = words; delete kept["4.6"]; go("queue"); });
  const people = () => $$('[data-c="Person row"][aria-checked=true]', pane).length;
  act(button(pane, "Approve and send"), () => decide(id === "4.5" ? `${people()} ${people() === 1 ? "person" : "people"}` : ITEMS[S.queue.sel].name));
  act(button(pane, "Send in the app"), () => decide(ITEMS.priya.name));
  act(button(pane, "Send answer"), () => decide(""));
  act(button(pane, "Don’t send"), () => decide(null));
  act(button(pane, "Later"), () => { S.queue.sent = ""; const to = follow(S.queue.sel); S.queue.sel = to; go("queue"); });
}
const pickOne = key => { if (key === S.queue.sel) return; S.queue.sel = key; S.queue.sent = ""; go("queue"); };
const turn = way => {
  const keys = $$('[data-c="Queue item"]', listOf(screen)).map(keyOf).filter(Boolean), to = keys[keys.indexOf(S.queue.sel) + way];
  if (to) pickOne(to);
};
/* The next one she can open */
const follow = key => { const left = KEYS.filter(k => !S.queue.done.includes(k)); return left.find(k => KEYS.indexOf(k) > KEYS.indexOf(key)) || left[0] || key; };
/* It sends, says so, and the next one opens. Priya’s first message is the one that comes back. */
function decide(sent) {
  const q = S.queue, key = q.sel;
  q.at = "queue";
  if (key === "priya" && sent && !q.bounced) { q.bounced = true; q.sent = ""; return go("queue"); }
  q.done.push(key);
  if (key === "priya") q.bounced = false;
  q.sent = sent || "";
  q.sel = follow(key);
  go("queue");
}
/* The number that need her, wherever it is shown on day 3 */
function counts(root) {
  if (S.queue.at !== "queue") return;
  const n = waiting();
  const spots = [...$$('[data-c="Tab"] [data-c="Count"]', root), ...$$('[data-c="Mission mark"] [data-t]', root).map(e => e.parentElement),
    ...$$('[data-n="Sidebar"] [data-t]', root).filter(e => /^\d+$/.test(text(e))).map(e => e.parentElement)];
  spots.forEach(e => n ? $("[data-t]", e).textContent = n : e.remove());
}
/* Someone already dealt with no longer says so in the list */
function buildRuns() {
  const root = draw("4.11"), badge = $$('[data-c="Run row"]', root).map(r => $('[data-c="Badge"]', r)).find(b => text(b) === "Waiting for a reply");
  counts(root);
  if (S.queue.at === "queue") $$('[data-c="Run row"]', root).forEach(row => {
    const key = keyOf(row) || (text(row).includes("Amara Okoye") ? "five" : "");
    if (!S.queue.done.includes(key)) return;
    $('[data-c="Badge"]', row).replaceWith(badge.cloneNode(true));
    const line = $$("[data-t]", row).find(e => /ready/.test(text(e)));
    if (line) line.textContent = line.textContent.replace(" ready to send", " sent").replace(" ready", " sent");
    $$("[data-t]", row).find(e => /^Waiting \d+/.test(text(e)))?.remove();
  });
  return root;
}
function buildRun() {
  const root = draw("4.12");
  counts(root);
  /* The message box stays at the bottom of the window; what has happened scrolls behind it */
  const holder = document.createElement("div"), box = $('[data-n="Main"]>[data-n="Body"]', root).lastElementChild;
  holder.className = "composer";
  box.replaceWith(holder);
  holder.append(box);
  if (S.queue.done.includes("maya")) {
    const card = $('[data-c="Email card"]', root).parentElement.parentElement, head = $('[data-n="Header"]', root);
    card.remove();
    $('[data-c="Badge"]', head).remove();
    $$("[data-t]", head).find(e => /that need you$/.test(text(e))).remove();
  } else {
    const settle = sent => { Object.assign(S.queue, { at: "queue", sel: "maya" }); decide(sent); };
    act(button(root, "Approve and send"), () => settle(ITEMS.maya.name));
    act(button(root, "Don’t send"), () => settle(null));
  }
  return root;
}
const buildCounted = id => { const root = draw(id); counts(root); return root; };

/* ---------- 4 · on a phone ---------- */
function buildPhone() {
  const root = draw("4.14");
  if (!S.phone) return root;
  $('[data-c="Queue item"]', root).remove();
  $$("[data-t]", root).forEach(e => {
    const was = text(e);
    if (was === "5") e.textContent = "4";
    if (was === "4") e.textContent = "3";
    if (was.startsWith("5 waiting")) e.textContent = "4 waiting for you · oldest 15 hours";
  });
  return root;
}
function buildDecision() {
  const root = draw("4.15"), done = () => { S.phone = true; go("4.14"); };
  act(button(root, "Approve and send"), done);
  act(button(root, "Don’t send"), done);
  return root;
}

/* ---------- 5 · results: one card, five verdicts ---------- */
const VERDICTS = { "5.3a": "Working", "5.3b": "No better than before", "5.3c": "Nothing to compare with" };
function buildResults(id) {
  const root = draw("5.2");
  if (!VERDICTS[id]) return root;
  const body = $('[data-n="Body"]', root), card = body.firstElementChild;
  const one = $$('[data-c="Verdict panel"]', draw("5.3")).find(e => text(e).startsWith(VERDICTS[id]));
  const foot = one.nextElementSibling;
  one.className = card.firstElementChild.className;
  card.replaceChildren(one, foot);
  /* The figures below belong to the Dec 22 read */
  $('[data-c="Metric card"]', body).parentElement.remove();
  if (id !== "5.3c") { $('[data-c="Comparison row"]', body).parentElement.parentElement.remove(); $('[data-c="Disclosure row"]', body).parentElement.remove(); }
  act(button(card, "See what to change"), () => {
    const to = $$("[data-t]", screen).find(e => text(e) === "What to change").parentElement.parentElement;
    to.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
  });
  return root;
}

const BUILD = {
  brief: buildBrief, check: buildCheck, queue: buildQueue, results: buildResults,
  "4.11": buildRuns, "4.12": buildRun, "4.14": buildPhone, "4.15": buildDecision,
};
const READY = { brief: readyBrief, check: readyCheck, queue: readyQueue };
