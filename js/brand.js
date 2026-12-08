/* brand.html: rang namunalari haqiqiy CSS o'zgaruvchilaridan olinadi (mavzu almashganda yangilanadi). */
(function () {
  "use strict";
  function paint() {
    var cs = getComputedStyle(document.documentElement);
    document.querySelectorAll("#bkSw [data-v]").forEach(function (i) {
      var v = cs.getPropertyValue(i.dataset.v).trim(); i.style.background = v; i.parentNode.querySelector("code").textContent = v;
    });
  }
  window.addEventListener("pc-theme", paint); window.addEventListener("load", paint); paint();
})();
