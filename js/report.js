// Opens a pre-filled GitHub issue. Nothing changes until the owner reviews it.
(() => {
  $("reportForm").onsubmit = e => {
    e.preventDefault();
    if (!$("site").value.trim()) { $("site").value = ""; $("site").reportValidity(); return; }
    const q = new URLSearchParams({title: $("kind").value + ": " + $("site").value, body: "Why do you think so?"});
    window.open("https://github.com/UABOSS2006/link-Scam-tracker-UmairAhmad/issues/new?" + q, "_blank", "noopener");
  };
})();
