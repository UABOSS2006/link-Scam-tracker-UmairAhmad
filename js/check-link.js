// The link form, result card and Link X-ray.
(() => {
  const titles = {"#1a8a4a": "Listed address", "#c62828": "Likely a copy", "#d98200": "Be careful", "#2b6cb0": "Known address, still take care", "#889": "Not confirmed"};
  // Link X-ray: highlight the part of the address that decides who owns it
  const xray = text => {
    $("xray").replaceChildren();
    let host;
    try { host = new URL(text.includes("://") ? text.trim() : "https://" + text.trim()).hostname; } catch { return; }
    const parts = host.split(".");
    if (parts.length < 2 || /^[\d.]+$|^\[/.test(host)) return;
    const n = parts.length > 2 && parts.at(-1).length === 2 && ["com","co","edu","gov","org","net"].includes(parts.at(-2)) ? 3 : 2;
    const code = document.createElement("code"), mark = document.createElement("mark"), note = document.createElement("p");
    const before = parts.slice(0, -n).join(".");
    mark.textContent = parts.slice(-n).join(".");
    code.append(before ? before + "." : "", mark);
    note.textContent = "Link X-ray: the highlighted part is the main domain. Words before it can say anything.";
    $("xray").append(code, note);
  };
  document.querySelectorAll("[data-try]").forEach(b => b.onclick = () => {
    $("link").value = b.dataset.try;
    $("checkForm").requestSubmit();
  });
  $("link").onfocus = $("new").onfocus = load;
  $("checkForm").onsubmit = async e => {
    e.preventDefault();
    const text = $("link").value;
    $("go").disabled = true;
    $("go").textContent = "Checking";
    $("out").style.setProperty("--c", "var(--line)");
    $("out").textContent = "Loading the checker data. The first check can take longer.";
    const ready = await load();
    const [color, message] = check(text), title = document.createElement("strong");
    title.textContent = titles[color];
    $("out").style.setProperty("--c", color);
    $("out").replaceChildren(title, message);
    const advice = {"#1a8a4a": "Next: confirm the spelling. A listed address does not guarantee every message about it is genuine.", "#c62828": "Next: do not sign in or pay. Open the official app or address yourself.", "#d98200": "Next: do not enter passwords or codes until you have confirmed it another way.", "#2b6cb0": "Next: ask who sent the link and why before entering anything.", "#889": "Next: look for the address on the organisation’s official material."}, tip = document.createElement("p");
    tip.textContent = advice[color];
    $("out").append(tip);
    xray(text);
    if (ready || color !== "#889") recordCheck(text, color, titles[color]);
    $("go").disabled = false;
    $("go").textContent = "Check";
  };
})();
