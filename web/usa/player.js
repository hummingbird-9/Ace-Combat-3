(() => {
  "use strict";

  const CDN = "https://cdn.humming6ird-9.workers.dev/";
  const DATA = "https://cdn.emulatorjs.org/stable/data/";
  const CUE = CDN + "Ace-Combat-3-USA.cue";
  const status = document.getElementById("status");
  const dot = document.getElementById("status-dot");
  const details = document.getElementById("details");
  const placeholder = document.getElementById("placeholder");
  const gameFrame = document.getElementById("game-frame");

  function setStatus(message, state = "") {
    status.textContent = message;
    dot.className = "status-dot" + (state ? " " + state : "");
  }

  async function boot() {
    try {
      const response = await fetch(CUE, { method: "HEAD", cache: "no-store" });
      if (!response.ok) {
        throw new Error(response.status === 404
          ? "The USA disc has not been published to the CDN yet. From your local Ace-Combat-3 repository, run: bash scripts/upload-usa-disc.sh \"/path/to/Ace Combat 3_ Electrosphere.zip\""
          : "The CDN returned HTTP " + response.status + " while checking the disc.");
      }

      setStatus("USA disc found. Loading the PlayStation emulator…", "ok");
      details.textContent = "Loading PCSX-ReARMed and the English USA disc.";
      window.EJS_player = "#game";
      window.EJS_core = "psx";
      window.EJS_gameUrl = CUE;
      window.EJS_gameName = "Ace Combat 3 - Electrosphere (USA)";
      window.EJS_pathtodata = DATA;
      window.EJS_language = "en-US";
      window.EJS_biosUrl = "";
      window.EJS_startOnLoaded = false;
      window.EJS_color = "#9fb8dd";
      window.EJS_ready = () => {
        setStatus("Emulator ready. Use the on-screen Play button or a controller.", "ok");
        placeholder.hidden = true;
      };
      window.EJS_onGameStart = () => {
        setStatus("Running · Ace Combat 3: Electrosphere (USA)", "ok");
        placeholder.hidden = true;
      };

      const loader = document.createElement("script");
      loader.src = DATA + "loader.js";
      loader.crossOrigin = "anonymous";
      loader.async = true;
      loader.onerror = () => {
        setStatus("Could not load the EmulatorJS runtime from its CDN.", "error");
        details.textContent = "Check the network connection and refresh the page.";
        placeholder.hidden = false;
      };
      document.body.appendChild(loader);
    } catch (error) {
      setStatus("USA game data is not available yet.", "error");
      details.textContent = error && error.message ? error.message : String(error);
      placeholder.hidden = false;
    }
  }

  document.getElementById("fullscreen").addEventListener("click", () => {
    if (!document.fullscreenElement) gameFrame.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  window.addEventListener("error", event => {
    if (event.message) setStatus("Emulator error: " + event.message, "error");
  });

  boot();
})();
