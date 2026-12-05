(() => {
  "use strict";

  const DATA = "https://cdn.emulatorjs.org/stable/data/";

  window.EJS_player = "#game";
  window.EJS_core = "pcsx_rearmed";
  window.EJS_gameUrl = "https://cdn.humming6ird-9.workers.dev/Ace-Combat-3-USA.cue";
  window.EJS_gameName = "Ace Combat 3";
  window.EJS_pathtodata = DATA;
  window.EJS_language = "en-US";
  window.EJS_biosUrl = "";
  window.EJS_startOnLoaded = true;

  const loader = document.createElement("script");
  loader.src = DATA + "loader.js";
  loader.crossOrigin = "anonymous";
  loader.async = true;
  document.body.appendChild(loader);
})();
