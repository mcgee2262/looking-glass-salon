// Look switcher, step 1: runs in <head> so the right look is on the page before anything paints.
// Looks: og (current site), a (Forest & Arch), b (Calm Gallery). Pick with the header switch or add ?look=a to any page link.
(function () {
  var d = document.documentElement, l = "og", m = /[?&]look=(og|a|b)(?:&|#|$)/.exec(location.search);
  try {
    if (m) { l = m[1]; localStorage.setItem("lgLook", l); }
    else { l = localStorage.getItem("lgLook") || "og"; }
  } catch (e) { if (m) l = m[1]; }
  if (l !== "og" && l !== "a" && l !== "b") l = "og";
  d.setAttribute("data-look", l);
})();
