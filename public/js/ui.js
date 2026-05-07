import { state } from "./state.js";
import { escapeHtml } from "./utils.js";

let renderApp = () => {};

export function setRenderer(fn) {
  renderApp = fn;
}

export function renderFlash() {
  if (!state.flash) return "";
  return `<div class="container"><div class="alert ${state.flash.type}">${escapeHtml(state.flash.message)}</div></div>`;
}

export function setFlash(message, type = "success") {
  state.flash = { message, type };
  renderApp();
  window.setTimeout(() => {
    state.flash = null;
    renderApp();
  }, 2200);
}

export function showFormAlert(message, type) {
  const target = document.getElementById("form-alert");
  if (!target) return;
  target.innerHTML = `<div class="alert ${type}">${escapeHtml(message)}</div>`;
}
