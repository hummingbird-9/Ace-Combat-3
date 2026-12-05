(() => {
  "use strict";

  const DATA = "https://cdn.emulatorjs.org/stable/data/";
  const CDN = "https://cdn.humming6ird-9.workers.dev/";

  // EmulatorJS aborts downloads after 30 seconds by default. The USA disc is
  // 645 MB, so let this one asset finish even on slower connections.
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.includes("/Ace-Combat-3-USA.bin") && init && init.signal) {
      const options = { ...init };
      delete options.signal;
      return nativeFetch(input, options);
    }
    return nativeFetch(input, init);
  };

  window.EJS_player = "#game";
  window.EJS_core = "psx";
  window.EJS_gameUrl = CDN + "Ace-Combat-3-USA.cue";
  window.EJS_gameName = "Ace Combat 3";
  window.EJS_gameID = 972;
  window.EJS_pathtodata = DATA;
  window.EJS_language = "en-US";
  window.EJS_biosUrl = "";
  window.EJS_startOnLoaded = true;

  // The CUE describes the disc; the BIN contains its actual data sectors.
  // Preload the BIN into the emulator's filesystem at the CUE's referenced path.
  window.EJS_externalFiles = {
    "/Ace-Combat-3-USA.bin": CDN + "Ace-Combat-3-USA.bin"
  };

  const loader = document.createElement("script");
  loader.src = DATA + "loader.js";
  loader.crossOrigin = "anonymous";
  loader.async = true;
  document.body.appendChild(loader);
})();
