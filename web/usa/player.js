(() => {
  "use strict";

  const DATA = "https://cdn.emulatorjs.org/stable/data/";
  const CDN = "https://cdn.humming6ird-9.workers.dev/";
  const discBinUrl = CDN + "Ace-Combat-3-USA.bin";

  // EmulatorJS' downloader uses a 30-second AbortController timeout.
  // The 645 MB disc image needs a longer window on slower connections.
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const requestUrl = typeof input === "string"
      ? input
      : (input && typeof input.url === "string" ? input.url : "");

    if (requestUrl === discBinUrl || requestUrl.startsWith(discBinUrl + "?")) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 20 * 60 * 1000);
      return nativeFetch(input, { ...init, signal: controller.signal })
        .finally(() => window.clearTimeout(timeout));
    }

    return nativeFetch(input, init);
  };

  window.EJS_player = "#game";
  window.EJS_core = "psx";
  window.EJS_gameUrl = CDN + "Ace-Combat-3-USA.cue";
  window.EJS_gameParentUrl = discBinUrl;
  window.EJS_gameName = "Ace Combat 3";
  window.EJS_gameID = 972;
  window.EJS_pathtodata = DATA;
  window.EJS_language = "en";
  window.EJS_biosUrl = "";
  window.EJS_startOnLoaded = true;

  const loader = document.createElement("script");
  loader.src = DATA + "loader.js";
  loader.crossOrigin = "anonymous";
  loader.async = true;
  document.body.appendChild(loader);
})();
