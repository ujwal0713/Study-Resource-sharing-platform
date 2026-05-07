import { state } from "./state.js";
import { typeLabels } from "./config.js";
import { clearSession, api, reloadData, saveSession } from "./api.js";
import { setFlash, showFormAlert } from "./ui.js";

function resetFilters(render) {
  state.filters = { query: "", subject: "all", type: "all", sort: "newest" };
  location.hash = "#/browse";
  render();
}

function toggleProfileMenu(forceOpen) {
  const toggle = document.querySelector("[data-action='toggle-profile-menu']");
  const menu = document.querySelector("[data-profile-menu]");
  if (!toggle || !menu) return;
  const open = typeof forceOpen === "boolean" ? forceOpen : menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !open);
  toggle.setAttribute("aria-expanded", String(open));
}

function closeProfileMenu() {
  toggleProfileMenu(false);
}

function logoutUser() {
  clearSession();
  setFlash("Signed out successfully.");
  location.hash = "#/";
}

async function submitLogin(form) {
  const data = await api("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(Object.fromEntries(new FormData(form)))
  });
  saveSession(data.user);
  await reloadData();
  setFlash("Welcome back.");
  location.hash = "#/browse";
}

async function submitSignup(form) {
  const values = Object.fromEntries(new FormData(form));
  if (values.password !== values.confirmPassword) {
    throw new Error("Passwords do not match.");
  }
  const data = await api("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      name: values.name,
      email: values.email,
      phone: values.phone,
      department: values.department,
      password: values.password
    })
  });
  saveSession(data.user);
  await reloadData();
  setFlash("Account created successfully.");
  location.hash = "#/browse";
}

async function submitProfile(form) {
  const data = await api(`/api/users/${state.currentUser.id}`, {
    method: "PATCH",
    body: JSON.stringify(Object.fromEntries(new FormData(form)))
  });
  saveSession(data.user);
  await reloadData();
  showFormAlert("Profile updated successfully.", "success");
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function submitUpload(form) {
  const values = Object.fromEntries(new FormData(form));
  const payload = {
    title: String(values.title || "").trim(),
    subject: String(values.subject || "").trim(),
    description: String(values.description || "").trim(),
    type: state.uploadType,
    url: "",
    fileName: "",
    fileSize: "",
    fileData: "",
    userId: state.currentUser.id
  };
  if (!payload.title || !payload.subject || !payload.description) throw new Error("Title, subject, and description are required.");
  if (state.uploadType === "link") {
    payload.url = String(values.url || "").trim();
    if (!payload.url) throw new Error("Please provide a valid URL.");
  } else {
    const file = document.getElementById("upload-file")?.files?.[0];
    if (!file) throw new Error("Please choose a file to upload.");
    payload.fileName = file.name;
    payload.fileSize = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    payload.fileData = await fileToDataUrl(file);
  }
  await api("/api/resources", { method: "POST", body: JSON.stringify(payload) });
  await reloadData();
  state.uploadType = "pdf";
  setFlash("Resource submitted. It is now waiting for admin approval.");
  location.hash = "#/my-uploads";
}

async function handleFormSubmit(form) {
  const handlers = {
    "login-form": submitLogin,
    "signup-form": submitSignup,
    "profile-form": submitProfile,
    "upload-form": submitUpload
  };
  const submit = handlers[form.id];
  if (!submit) return;
  try {
    await submit(form);
  } catch (error) {
    showFormAlert(error.message, "error");
  }
}

function downloadFallback(resource) {
  const blob = new Blob(
    [`${resource.title}\n\nSubject: ${resource.subject}\nType: ${typeLabels[resource.type]}\nShared by: ${resource.userName}\n\n${resource.description}`],
    { type: "text/plain" }
  );
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = `${resource.title.replace(/\s+/g, "_")}.txt`;
  anchor.click();
}

async function handleResourceAction(action, resourceId, render) {
  const resource = state.resources.find((item) => item.id === resourceId);
  if (!resource) return;

  if (action === "download") {
    await api(`/api/resources/${resource.id}/download`, { method: "POST" });
    await reloadData();
    if (resource.type === "link" && resource.url) {
      window.open(resource.url, "_blank", "noopener,noreferrer");
    } else if (resource.fileData) {
      const anchor = document.createElement("a");
      anchor.href = resource.fileData;
      anchor.download = resource.fileName || "resource";
      anchor.click();
    } else {
      downloadFallback(resource);
    }
    setFlash(resource.type === "link" ? "External resource opened." : "Download started.");
    render();
    return;
  }

  if (action === "delete" && !window.confirm("Delete this resource permanently?")) return;
  if (action === "reject" && !window.confirm("Reject and remove this pending resource?")) return;

  const requests = {
    delete: { path: `/api/resources/${resourceId}`, options: { method: "DELETE" }, message: "Resource deleted." },
    approve: { path: `/api/resources/${resourceId}`, options: { method: "PATCH", body: JSON.stringify({ approved: true }) }, message: "Resource approved." },
    reject: { path: `/api/resources/${resourceId}`, options: { method: "DELETE" }, message: "Pending resource rejected and removed." }
  };

  const request = requests[action];
  if (!request) return;
  await api(request.path, request.options);
  await reloadData();
  setFlash(request.message);
  render();
}

export function bindPageEvents(render) {
  if (bindPageEvents.bound) return;
  bindPageEvents.bound = true;

  document.addEventListener("click", async (event) => {
    const target = event.target;
    const actionNode = target.closest("[data-action]");
    const menu = document.querySelector("[data-profile-menu]");
    const menuToggle = target.closest("[data-action='toggle-profile-menu']");

    if (menu && !target.closest(".profile-menu-wrap")) closeProfileMenu();
    if (menuToggle) {
      event.stopPropagation();
      toggleProfileMenu();
      return;
    }
    if (target.closest("[data-profile-menu]")) event.stopPropagation();
    if (!actionNode) return;

    const { action, resourceId } = actionNode.dataset;
    if (action === "logout") return logoutUser();
    if (action === "clear-filters") return resetFilters(render);
    if (action === "download-resource") return handleResourceAction("download", resourceId, render);
    if (action === "delete-resource") return handleResourceAction("delete", resourceId, render);
    if (action === "approve-resource") return handleResourceAction("approve", resourceId, render);
    if (action === "reject-resource") return handleResourceAction("reject", resourceId, render);
  });

  document.addEventListener("input", (event) => {
    const input = event.target.closest("[data-filter='query']");
    if (!input) return;
    state.filters.query = input.value;
    render();
  });

  document.addEventListener("click", (event) => {
    const filterType = event.target.closest("[data-filter-type]");
    const filterSort = event.target.closest("[data-filter-sort]");
    const filterSubject = event.target.closest("[data-filter-subject]");
    const uploadType = event.target.closest("[data-upload-type]");
    if (filterType) state.filters.type = filterType.dataset.filterType;
    if (filterSort) state.filters.sort = filterSort.dataset.filterSort;
    if (filterSubject) state.filters.subject = filterSubject.dataset.filterSubject;
    if (uploadType) state.uploadType = uploadType.dataset.uploadType;
    if (filterType || filterSort || filterSubject || uploadType) render();
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("form");
    if (!form) return;
    event.preventDefault();
    await handleFormSubmit(form);
  });
}
