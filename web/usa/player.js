(() => {
  "use strict";

  const DATA = "https://cdn.emulatorjs.org/stable/data/";
  const CDN = "https://cdn.humming6ird-9.workers.dev/";

  window.EJS_player = "#game";
  window.EJS_core = "psx";
  window.EJS_gameUrl = CDN + "Ace-Combat-3-USA.cue";
  window.EJS_gameName = "Ace Combat 3";
  window.EJS_gameID = 972;
  window.EJS_pathtodata = DATA;
  window.EJS_language = "en-US";
  window.EJS_biosUrl = "";
  window.EJS_startOnLoaded = true;

  // A CUE file describes the disc layout, while the BIN contains the actual
  // sectors. Preload the BIN at the exact path referenced by the CUE.
  window.EJS_externalFiles = {
    "/Ace-Combat-3-USA.bin": CDN + "Ace-Combat-3-USA.bin"
  };

  const loader = document.createElement("script");
  loader.src = DATA + "loader.js";
  loader.crossOrigin = "anonymous";
  loader.async = true;
  document.body.appendChild(loader);
})();
