// Finds links and warning words in a pasted message (simple WARNING_RULES, not AI).
(() => {
  const WARNING_RULES = [
    [/urgent|immediately|today only|expire|blocked|suspend|jaldi|foran|فوری|بند/i, "Tries to rush or frighten you"],
    [/prize|winner|you (have )?won|reward|lottery|inaam|انعام/i, "Promises a prize or reward"],
    [/\botp\b|\bpin\b|password|verification code|cnic|پاس ورڈ|کوڈ/i, "Mentions a code, password or ID"],
    [/\bfees?\b|send money|deposit|easy ?load|payment|رقم|فیس/i, "Mentions money or a payment"]
  ];
  $("msgForm").onsubmit = async e => {
    e.preventDefault();
    const text = $("msgText").value, box = $("msgOut");
    box.textContent = "Checking";
    const ready = await load();
    const signs = WARNING_RULES.filter(r => r[0].test(text)).map(r => r[1]);
    const links = [...new Set(text.match(/https?:\/\/\S+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/gi) || [])].slice(0, 5);
    const results = links.map(l => [l, ...check(l.replace(/[.,!?)]+$/, ""))]);
    const bad = results.some(r => r[1] === "#c62828") || signs.length >= 2;
    const care = bad || signs.length || results.some(r => r[1] === "#d98200");
    box.replaceChildren(el("h3", bad ? "High risk" : care ? "Be careful" : "No clear warning signs, but that does not mean it is safe"));
    if (showUrdu) box.append(urduLine(URDU_ADVICE[bad || care ? "#d98200" : "#889"]));
    const list = el("ul", "");
    signs.forEach(s => list.append(el("li", s)));
    results.forEach(([l, , m]) => list.append(el("li", l + ": " + m)));
    box.append(list);
    if (!ready) box.append(el("p", "The checker data did not load, so links were only partly checked."));
  };
})();
