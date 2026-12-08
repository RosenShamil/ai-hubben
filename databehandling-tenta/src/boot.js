/* ===================== Start ===================== */
const setTop = () => document.documentElement.style.setProperty("--toph", $(".top").offsetHeight + "px");
setTop(); window.addEventListener("resize", setTop);
buildTopics(); enhanceCode(); buildSearch(); buildStart(); buildGloss(); refreshProgress();
window.addEventListener('hashchange', route);
route();
