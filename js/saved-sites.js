// "My saved sites": stored only in this browser.
(() => {
  const store = () => {
    try { localStorage.setItem("saved", JSON.stringify(saved)); return true; } catch { return false; }
  };
  const show = () => $("list").replaceChildren(...saved.map(host => {
    const li = document.createElement("li"), name = document.createElement("span"), del = document.createElement("button");
    name.textContent = host;
    del.setAttribute("aria-label", "Remove " + host);
    del.type = "button";
    del.textContent = "Remove";
    del.onclick = () => { saved = saved.filter(h => h !== host); store(); show(); };
    li.append(name, del);
    return li;
  }));
  $("saveForm").onsubmit = async e => {
    e.preventDefault();
    if (!await load()) { $("note").textContent = "Not saved: the checker data did not load."; return; }
    let host = "";
    try {
      const t = $("new").value.trim();
      host = new URL(t.includes("://") ? t : "https://" + t).hostname.replace(/^www\./, "");
    } catch {}
    const color = check(host)[0];
    if (!host.includes(".")) $("note").textContent = "Please enter a full web address.";
    else if (color === "#c62828" || color === "#d98200") $("note").textContent = "Not saved: this address has warning signs.";
    else {
      if (!saved.includes(host)) saved.push(host);
      $("note").textContent = store() ? "Saved." : "This browser could not save it permanently.";
      show();
    }
  };
  show();
})();
