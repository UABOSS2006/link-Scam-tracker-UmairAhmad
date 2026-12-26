// History, bookmarks, summary cards and charts.
(() => {
  let log = [], only = false, filter = "", key = "time", dir = -1;
  try {
    const s = JSON.parse(localStorage.getItem("history") || "[]");
    log = s.filter(r => r && typeof r.host === "string" && typeof r.result === "string" && typeof r.time === "number");
  } catch { $("dashNote").textContent = "Saved history could not be read. New checks will start a fresh list."; }
  const store = () => {
    try { localStorage.setItem("history", JSON.stringify(log)); }
    catch { $("dashNote").textContent = "This browser is not saving history. It will be lost when you close the page."; }
  };
  const rows = () => {
    const q = $("find").value.toLowerCase();
    const list = log.filter(r => (!filter || r.result === filter) && (!only || r.star) && (r.host + " " + r.result).toLowerCase().includes(q))
      .sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * dir);
    $("rows").replaceChildren(...list.map(r => {
      const tr = el("tr");
      tr.append(el("td", r.host), el("td", r.result), el("td", new Date(r.time).toLocaleString()));
      const cell = el("td"), mark = el("button", r.star ? "★ Bookmarked" : "☆ Bookmark"), again = el("button", "Check again");
      mark.type = again.type = "button";
      mark.setAttribute("aria-pressed", !!r.star);
      mark.setAttribute("aria-label", "Bookmark " + r.host);
      mark.onclick = () => { const i = log.indexOf(r); r.star = !r.star; store(); rows(); $("rows").querySelector("[aria-label='Bookmark " + CSS.escape(r.host) + "']")?.focus(); };
      again.onclick = () => { $("link").value = r.host; $("link").scrollIntoView({block: "center"}); $("link").focus(); $("checkForm").requestSubmit(); };
      cell.append(mark, " ", again);
      tr.append(cell);
      return tr;
    }));
    if (!list.length) {
      const td = el("td", log.length ? "No matching checks." : "No checks yet. Try a link at the top of the page.");
      td.colSpan = 4;
      $("rows").append(el("tr")); $("rows").firstChild.append(td);
    }
  };
  const draw = () => {
    const card = (label, n) => { const d = el("div", "", "card"); d.append(el("b", n.toLocaleString()), label); return d; };
    $("cards").replaceChildren(card("Checks recorded", log.length),
      card("Copy or caution results", log.filter(r => r.result === "Likely a copy" || r.result === "Be careful").length),
      card("Popular addresses in list", 986818));
    const count = {};
    log.forEach(r => count[r.result] = (count[r.result] || 0) + 1);
    $("bars").replaceChildren(...Object.entries(count).map(([name, n]) => {
      const b = el("button", "", "bar"), line = el("i");
      line.style.width = 100 * n / log.length + "%";
      b.type = "button";
      b.setAttribute("aria-pressed", filter === name);
      b.append(el("span", name), line, el("span", n));
      b.onclick = () => { filter = filter === name ? "" : name; draw(); };
      return b;
    }));
    if (!log.length) $("bars").append(el("p", "No data yet."));
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
    const totals = days.map(d => log.filter(r => new Date(r.time).toDateString() === d.toDateString()).length);
    const max = Math.max(1, ...totals);
    $("days").replaceChildren(...days.map((d, i) => {
      const box = el("div", "", "day"), line = el("i");
      line.style.height = 4 + 80 * totals[i] / max + "px";
      box.append(el("div", totals[i]), line, el("div", d.toLocaleDateString(undefined, {weekday: "short"})));
      return box;
    }));
    rows();
  };
  window.recordCheck = (text, color, result) => {
    let host;
    try { host = new URL(text.includes("://") ? text.trim() : "https://" + text.trim()).hostname; } catch { return; }
    if (!host.includes(".")) return;
    const star = log.some(r => r.host === host && r.star);
    log = [{host, result, time: Date.now(), star}, ...log].filter((r, i) => i < 500 || r.star);
    store(); draw();
  };
  $("find").oninput = rows;
  $("only").onclick = () => { only = !only; $("only").setAttribute("aria-pressed", only); rows(); };
  document.querySelectorAll("th button").forEach(b => b.onclick = () => {
    dir = key === b.dataset.k ? -dir : 1; key = b.dataset.k;
    document.querySelectorAll("th").forEach(h => h.removeAttribute("aria-sort"));
    b.parentElement.setAttribute("aria-sort", dir > 0 ? "ascending" : "descending");
    rows();
  });
  $("clear").onblur = () => $("clear").textContent = "Clear history";
  $("clear").onclick = () => {
    if ($("clear").textContent === "Clear history") { $("clear").textContent = "Press again to clear"; return; }
    log = log.filter(r => r.star); filter = ""; store(); draw(); $("clear").textContent = "Clear history";
  };
  const root = document.documentElement, label = () => $("theme").textContent = root.dataset.theme === "dark" ? "Light theme" : "Dark theme";
  $("theme").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    label();
  };
  label(); draw();
})();
