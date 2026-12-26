// Real-or-fake practice questions.
(() => {
  const questions = [["daraz.pk", "ok", "It is on this site’s official list."], ["darazz.example", "no", "Look closely: there is an extra z."], ["jazzcash.com.pk.verify.example", "no", "The main domain is verify.example."], ["hbl.com", "ok", "It is on this site’s official list."], ["easypaisa-reward.example", "no", "Extra words copy a real brand."]];
  let n = 0;
  const ask = () => $("question").textContent = "Is this address real? " + questions[n][0];
  document.querySelectorAll("[data-a]").forEach(b => b.onclick = () => {
    const [, right, why] = questions[n];
    $("answer").textContent = (b.dataset.a === right ? "Correct. " : "Not quite. ") + why + " Here is the next one.";
    n = (n + 1) % questions.length;
    ask();
  });
  ask();
})();
