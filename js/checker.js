// Decides the verdict for one address. Order: official list, lookalike, app store, saved, AI, popular list.
// Check each address yourself before trusting this list
const official = {"Easypaisa":"easypaisa.com.pk","JazzCash":"jazzcash.com.pk","HBL":"hbl.com","Meezan Bank":"meezanbank.com","Daraz":"daraz.pk","TCS":"tcsexpress.com"};

// The AI: logistic regression trained on real and malicious addresses
let weights = null;
function risk(host) {
  const s = "^" + host + "$", found = new Set();
  for (const k of [3, 4, 5])
    for (let i = 0; i + k <= s.length; i++) found.add(fnv(s.slice(i, i + k), 2166136261) % 65536);
  let total = 0;
  for (const i of found) total += weights[i];
  return 1 / (1 + Math.exp(-(total / Math.sqrt(found.size) + (-1.1864902383874858))));
}

// True if two words differ by at most one added, missing or changed letter
function differsByOneLetter(a, b) {
  if (b.length < 4 || Math.abs(a.length - b.length) > 1) return a === b;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return [[1,1],[1,0],[0,1]].some(([x,y]) => a.slice(i + x) === b.slice(i + y));
}

// Popular websites, packed into a compact "Bloom filter"
let popular = null, loading = null;
// Download the data only when someone starts typing
function load() {
  const get = f => fetch(f).then(r => r.ok ? r.arrayBuffer() : Promise.reject());
  return loading ||= Promise.all([get("popular.bin"), get("model.bin")])
    .then(([p, m]) => { popular = new Uint8Array(p); weights = new Float32Array(m); return true; })
    .catch(() => { loading = null; return false; });
}
function fnv(s, h) {
  for (const c of new TextEncoder().encode(s)) h = Math.imul(h ^ c, 16777619) >>> 0;
  return h;
}
function isPopular(host) {
  if (!popular) return false;
  const a = fnv(host, 2166136261), b = (fnv(host, 84696351) | 1) >>> 0;
  for (let i = 0; i < 11; i++) {
    const p = (a + i * b) % 16777216;
    if (!(popular[p >> 3] & (1 << (p & 7)))) return false;
  }
  return true;
}

let saved = [];
try { const s = JSON.parse(localStorage.getItem("saved")); if (Array.isArray(s)) saved = s; } catch {}

function check(text) {
  let host;
  try {
    const t = text.trim();
    host = new URL(t.includes("://") ? t : "https://" + t).hostname.replace(/^www\./, "").replace(/\.$/, "");
    if (/\s/.test(t)) host = "";
  } catch { host = ""; }
  if (!host.includes(".")) return ["#889", "Please paste a full web address."];
  const sites = Object.entries(official);
  for (const [name, d] of sites)
    if (host === d || host.endsWith("." + d)) return ["#1a8a4a", "This matches the listed address for " + name + "."];
  for (const [name, d] of sites) {
    const brand = d.split(".")[0];
    if ((brand.length > 3 && host.includes(brand)) || host.split(/[.-]/).some(w => differsByOneLetter(w, brand)))
      return ["#c62828", "This looks like " + name + " but is not its listed address: " + d];
  }
  if (host === "play.google.com" || host === "apps.apple.com")
    return ["#d98200", "This is a real app store, but the app may still be fake. Check the developer name on the company’s official website."];
  if (saved.includes(host)) return ["#2b6cb0", "You saved this address yourself. This is not an official check."];
  if (weights && risk(host) > 0.8) return ["#d98200", "The AI finds this address suspicious."];
  if (isPopular(host)) return ["#2b6cb0", "This is on a list of popular websites. Popular does not always mean safe."];
  if (!popular || !weights) return ["#889", "The checker data did not load. Check your connection and try again."];
  return ["#889", "I can’t confirm this website. That does not mean it is safe."];
}
