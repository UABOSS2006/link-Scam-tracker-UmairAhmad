// Urdu advice and the Share button under a result.
const URDU_ADVICE = {"#1a8a4a": "یہ پتہ ہماری فہرست میں ہے، پھر بھی ہر پیغام پر بھروسا نہ کریں۔", "#c62828": "خطرہ: یہ کسی اصل ویب سائٹ کی نقل لگتی ہے۔ لاگ اِن یا ادائیگی نہ کریں۔", "#d98200": "احتیاط کریں: تصدیق سے پہلے پاس ورڈ یا کوڈ نہ دیں۔", "#2b6cb0": "یہ جانا پہچانا پتہ ہے، پھر بھی احتیاط کریں۔", "#889": "اس پتے کی تصدیق نہیں ہو سکی۔ اسے محفوظ نہ سمجھیں۔"};
let showUrdu = false;
try { showUrdu = localStorage.getItem("urdu") === "1"; } catch {}
const urduLine = text => { const u = el("p", text); u.lang = "ur"; u.dir = "rtl"; u.className = "ur"; return u; };
// Add Urdu advice and a share button under each link result
const addResultExtras = () => {
  const out = $("out");
  $("urdu").setAttribute("aria-pressed", showUrdu);
  out.querySelectorAll(".ur").forEach(x => x.remove());
  if (!out.querySelector("strong")) return;
  if (showUrdu) out.append(urduLine(URDU_ADVICE[out.style.getPropertyValue("--c")]));
  if (!out.querySelector("button")) {
    const checked = $("link").value;
    const b = el("button", "Share result");
    b.type = "button";
    b.onclick = async () => {
      const text = "Link Scam Tracker: " + checked + " - " + out.querySelector("strong").textContent + ". This tool can be wrong. " + location.href.split("#")[0];
      try {
        if (navigator.share) await navigator.share({text});
        else { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
      } catch (e) { if (e.name !== "AbortError") b.textContent = "Could not share"; }
    };
    out.append(b);
  }
};
new MutationObserver(() => { if ($("out").querySelector("strong") && !$("out").querySelector("button")) addResultExtras(); }).observe($("out"), {childList: true});
$("urdu").onclick = () => { showUrdu = !showUrdu; try { localStorage.setItem("urdu", showUrdu ? "1" : "0"); } catch {} addResultExtras(); };
addResultExtras();
