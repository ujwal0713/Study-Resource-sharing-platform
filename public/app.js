import { bootstrap } from "./js/api.js";
import { routeView } from "./js/pages.js";
import { bindPageEvents } from "./js/handlers.js";
import { setRenderer } from "./js/ui.js";
import { escapeHtml } from "./js/utils.js";

function render() {
  document.getElementById("app").innerHTML = routeView();
  bindPageEvents(render);
}

setRenderer(render);

window.addEventListener("hashchange", render);

bootstrap()
  .then(() => {
    if (!location.hash) {
      location.hash = "#/";
      return;
    }
    render();
  })
  .catch((error) => {
    document.getElementById("app").innerHTML = `
      <section class="container" style="padding-top: 40px;">
        <div class="empty-state">
          <h3>Unable to start the app</h3>
          <p class="muted">${escapeHtml(error.message)}</p>
        </div>
      </section>
    `;
  });
