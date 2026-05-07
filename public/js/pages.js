import { state } from "./state.js";
import { menuIcons, subjectIcons, typeIcons, typeLabels } from "./config.js";
import { currentHash, escapeHtml, formatDate, initials } from "./utils.js";
import { renderFlash, setFlash } from "./ui.js";

function isActive(hashHref) {
  return currentHash() === hashHref;
}

function appShell(content, footer = true) {
  return `
    <div class="shell">
      ${renderTopbar()}
      <main class="page">${content}</main>
      ${footer ? `<footer class="footer"><div class="container">Study Share</div></footer>` : ""}
    </div>
  `;
}

function renderTopbar() {
  const user = state.currentUser;
  const links = [
    ["#/browse", "Browse"],
    ...(user ? [["#/my-uploads", "My Uploads"]] : []),
    ...(user && user.role === "admin" ? [["#/admin", "Admin"]] : [])
  ];

  return `
    <header class="topbar">
      <div class="container topbar-inner">
        <a class="brand" href="#/">
          <span class="brand-badge">📚</span>
          <span>Study Share</span>
        </a>
        <nav class="nav-links">
          ${links.map(([href, label]) => `<a href="${href}" class="${isActive(href) ? "active" : ""}">${label}</a>`).join("")}
        </nav>
        <div class="nav-actions">
          ${
            user
              ? `
                <a class="primary-btn" href="#/upload">Upload</a>
                <div class="profile-menu-wrap">
                  <button class="ghost-btn profile-chip" type="button" data-action="toggle-profile-menu" aria-expanded="false">
                    <span class="profile-chip-icon">${escapeHtml(user.avatar || initials(user.name))}</span>
                    <span class="profile-chip-caret">⌄</span>
                  </button>
                  <div class="profile-menu hidden" data-profile-menu>
                    <div class="profile-menu-head">
                      <strong>${escapeHtml(user.name)}</strong>
                      <span>${user.role === "admin" ? "Administrator" : "Student"}</span>
                    </div>
                    <div class="profile-menu-list">
                      <a href="#/profile" class="profile-menu-item">
                        <span class="profile-menu-symbol">${menuIcons.profile}</span>
                        <span>My Profile</span>
                      </a>
                      <a href="#/my-uploads" class="profile-menu-item">
                        <span class="profile-menu-symbol">${menuIcons.uploads}</span>
                        <span>My Uploads</span>
                      </a>
                    </div>
                    <div class="profile-menu-list profile-menu-list-danger">
                      <button class="profile-menu-item profile-menu-signout" type="button" data-action="logout">
                        <span class="profile-menu-symbol">${menuIcons.signout}</span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              `
              : `
                <a class="ghost-btn" href="#/login">Sign In</a>
                <a class="primary-btn" href="#/signup">Sign Up</a>
              `
          }
        </div>
      </div>
    </header>
  `;
}

function resourceCard(resource, compact = false) {
  return `
    <article class="card">
      <a href="#/resource/${resource.id}">
        <div class="card-cover">
          <img src="${escapeHtml(resource.coverImage)}" alt="${escapeHtml(resource.title)}" />
          <span class="pill pill-type">${typeIcons[resource.type]} ${typeLabels[resource.type]}</span>
        </div>
        <div class="card-body">
          <span class="pill pill-subject">${subjectIcons[resource.subject] || "📚"} ${escapeHtml(resource.subject)}</span>
          <h3 class="card-title">${escapeHtml(resource.title)}</h3>
          ${compact ? "" : `<p class="card-copy">${escapeHtml(resource.description.slice(0, 120))}${resource.description.length > 120 ? "..." : ""}</p>`}
          <div class="card-footer">
            <div class="inline-list">
              <div class="avatar">${initials(resource.userName)}</div>
              <div>
                <strong>${escapeHtml(resource.userName)}</strong><br />
                <span class="muted">${resource.downloads} downloads</span>
              </div>
            </div>
            <span class="text-btn">${resource.type === "link" ? "Open" : "View"}</span>
          </div>
        </div>
      </a>
    </article>
  `;
}

function filteredResources() {
  let list = state.resources.filter((item) => item.approved);
  const { query, subject, type, sort } = state.filters;
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q)
    );
  }
  if (subject !== "all") list = list.filter((item) => item.subject === subject);
  if (type !== "all") list = list.filter((item) => item.type === type);
  list.sort((a, b) => (sort === "popular" ? b.downloads - a.downloads : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  return list;
}

function landingPage() {
  const approved = state.resources.filter((item) => item.approved);
  const popular = [...approved].sort((a, b) => b.downloads - a.downloads).slice(0, 4);
  const totalDownloads = approved.reduce((sum, item) => sum + item.downloads, 0);
  const featuredSubjects = state.subjects.slice(0, 8);

  return appShell(`
    ${renderFlash()}
    <section class="container hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow">Student Study Materials Hub</div>
          <h1>Share knowledge. Study smarter. Grow together.</h1>
          <p>
            Study Share is a community-first resource hub where students can upload notes, discover practical material,
            and keep useful subject resources in one clean place.
          </p>
          <div class="hero-actions">
            <a class="primary-btn" href="#/browse">Browse Resources</a>
            <a class="ghost-btn" href="${state.currentUser ? "#/upload" : "#/signup"}">${state.currentUser ? "Upload Material" : "Join Free"}</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>${approved.length}</strong><span>Approved resources</span></div>
            <div class="hero-stat"><strong>${totalDownloads}</strong><span>Total downloads</span></div>
            <div class="hero-stat"><strong>${state.subjects.length}</strong><span>Subjects covered</span></div>
          </div>
        </div>
        <div class="hero-preview">
          <div class="preview-card">
            <h3>What students are downloading now</h3>
            ${popular.slice(0, 3).map((item) => `
              <a class="mini-resource" href="#/resource/${item.id}">
                <img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.title)}" />
                <div>
                  <strong>${escapeHtml(item.title)}</strong>
                  <div class="muted">${subjectIcons[item.subject] || "📚"} ${escapeHtml(item.subject)} · ${item.downloads} downloads</div>
                </div>
              </a>
            `).join("")}
          </div>
          <div class="preview-card">
            <h3>Why teams keep using it</h3>
            <p class="muted">Fast search, lightweight uploads, and a clean moderation flow for student communities.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow" style="color: var(--brand); background: rgba(22, 100, 216, 0.08); border-color: rgba(22, 100, 216, 0.12);">Browse by subject</div>
            <h2>Explore what your peers already shared</h2>
          </div>
          <a class="text-btn" href="#/browse">Open full catalog</a>
        </div>
        <div class="subject-grid">
          ${featuredSubjects.map((subject) => {
            const count = approved.filter((item) => item.subject === subject).length;
            return `
              <a class="subject-card" href="#/browse?subject=${encodeURIComponent(subject)}">
                <div class="emoji-badge">${subjectIcons[subject] || "📚"}</div>
                <div>
                  <strong>${escapeHtml(subject)}</strong>
                  <div class="muted">${count} resource${count === 1 ? "" : "s"}</div>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow" style="color: var(--brand); background: rgba(22, 100, 216, 0.08); border-color: rgba(22, 100, 216, 0.12);">How it works</div>
            <h2>A simple flow for sharing study material</h2>
          </div>
        </div>
        <div class="steps">
          <div class="step-card"><div class="step-number">1</div><h3 class="title-md">Upload resources</h3><p class="muted">Share PDFs, notes, or external links with subject and context so other students understand what they’re getting.</p></div>
          <div class="step-card"><div class="step-number">2</div><h3 class="title-md">Browse and filter</h3><p class="muted">Search by keywords, sort by popularity, and narrow everything by subject or material type.</p></div>
          <div class="step-card"><div class="step-number">3</div><h3 class="title-md">Moderate and publish</h3><p class="muted">Admins approve new uploads, keeping the shared library useful and easy to trust.</p></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow" style="color: var(--brand); background: rgba(22, 100, 216, 0.08); border-color: rgba(22, 100, 216, 0.12);">Community favorites</div>
            <h2>Most downloaded resources</h2>
          </div>
          <a class="text-btn" href="#/browse">View all</a>
        </div>
        <div class="card-grid">${popular.map((item) => resourceCard(item)).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-banner">
          <h2 class="title-lg">Ready to share your notes?</h2>
          <p>Every upload adds value to the next student trying to figure out the same topic under time pressure.</p>
          <div class="hero-actions">
            <a class="primary-btn" href="${state.currentUser ? "#/upload" : "#/signup"}">${state.currentUser ? "Upload a Resource" : "Create an Account"}</a>
            <a class="ghost-btn" href="#/browse">Explore the Library</a>
          </div>
        </div>
      </div>
    </section>
  `);
}

function browsePage() {
  syncSubjectFilterFromHash();
  const items = filteredResources();

  return appShell(`
    ${renderFlash()}
    <section class="container">
      <div class="panel" style="margin-bottom: 22px;">
        <div class="section-head" style="margin-bottom: 0;">
          <div><h2>Browse resources</h2><p>${items.length} approved resource${items.length === 1 ? "" : "s"} available right now.</p></div>
        </div>
      </div>
      <div class="browse-layout">
        <aside class="filter-panel">
          <div class="filter-group">
            <label for="browse-search">Search</label>
            <input id="browse-search" class="search-input" type="text" placeholder="Title, subject, description" value="${escapeHtml(state.filters.query)}" data-filter="query" />
          </div>
          <div class="filter-group">
            <label>Type</label>
            <div class="chip-stack">
              ${["all", "pdf", "notes", "link"].map((value) => `
                <button class="chip-btn ${state.filters.type === value ? "active" : ""}" data-filter-type="${value}">
                  ${value === "all" ? "All types" : `${typeIcons[value]} ${typeLabels[value]}`}
                </button>
              `).join("")}
            </div>
          </div>
          <div class="filter-group">
            <label>Sort</label>
            <div class="chip-stack">
              <button class="chip-btn ${state.filters.sort === "newest" ? "active" : ""}" data-filter-sort="newest">Newest first</button>
              <button class="chip-btn ${state.filters.sort === "popular" ? "active" : ""}" data-filter-sort="popular">Most downloaded</button>
            </div>
          </div>
          <div class="filter-group">
            <label>Subject</label>
            <div class="chip-stack">
              <button class="chip-btn ${state.filters.subject === "all" ? "active" : ""}" data-filter-subject="all">All subjects</button>
              ${state.subjects.map((subject) => `
                <button class="chip-btn ${state.filters.subject === subject ? "active" : ""}" data-filter-subject="${escapeHtml(subject)}">
                  ${subjectIcons[subject] || "📚"} ${escapeHtml(subject)}
                </button>
              `).join("")}
            </div>
          </div>
          <div class="filter-group"><button class="ghost-btn" data-action="clear-filters">Clear filters</button></div>
        </aside>
        <section>
          <div class="toolbar">
            <div class="result-count">${items.length} result${items.length === 1 ? "" : "s"}</div>
            ${state.filters.subject !== "all" ? `<div class="pill pill-subject">${subjectIcons[state.filters.subject] || "📚"} ${escapeHtml(state.filters.subject)}</div>` : ""}
          </div>
          ${items.length
            ? `<div class="card-grid">${items.map((item) => resourceCard(item)).join("")}</div>`
            : `<div class="empty-state"><div class="emoji-badge" style="margin: 0 auto;">🔎</div><h3>No resources found</h3><p class="muted">Try a different keyword or clear the active filters.</p><button class="primary-btn" data-action="clear-filters">Reset filters</button></div>`}
        </section>
      </div>
    </section>
  `);
}

function authPage(mode) {
  const isLogin = mode === "login";

  return appShell(`
    <section class="container auth-grid">
      <div class="auth-aside">
        <div class="eyebrow" style="color: var(--brand); background: rgba(22, 100, 216, 0.08); border-color: rgba(22, 100, 216, 0.12);">Student access</div>
        <h1 class="title-xl">${isLogin ? "Welcome back to the study library." : "Create your student sharing account."}</h1>
        <p class="muted">${isLogin ? "Sign in to download materials, upload your own resources, and manage your profile." : "Start sharing notes, links, and revision material with your class community."}</p>
        ${isLogin ? `<div class="panel"><strong>Demo accounts</strong><p class="muted">Student: priya@study.edu / student123<br />Admin: admin@study.edu / admin123</p></div>` : ""}
      </div>
      <div class="auth-card">
        <h2 class="title-lg">${isLogin ? "Sign in" : "Sign up"}</h2>
        <p class="muted">${isLogin ? "Use one of the seeded accounts or your own registered account." : "A student account lets you upload and manage your own resources."}</p>
        <form id="${isLogin ? "login-form" : "signup-form"}">
          <div id="form-alert"></div>
          ${
            isLogin
              ? `
                <div class="field-block"><label>Email</label><input class="field" name="email" type="email" placeholder="you@study.edu" required /></div>
                <div class="field-block"><label>Password</label><input class="field" name="password" type="password" placeholder="••••••••" required /></div>
                <div class="form-actions" style="margin-top: 20px;"><button class="primary-btn" type="submit">Sign In</button><a class="ghost-btn" href="#/signup">Create account</a></div>
              `
              : `
                <div class="form-row">
                  <div class="field-block"><label>Full name</label><input class="field" name="name" type="text" required /></div>
                  <div class="field-block"><label>Phone</label><input class="field" name="phone" type="tel" required /></div>
                </div>
                <div class="form-row">
                  <div class="field-block"><label>Email</label><input class="field" name="email" type="email" required /></div>
                  <div class="field-block"><label>Department</label><select class="select" name="department" required><option value="">Select department</option>${state.departments.map((department) => `<option value="${escapeHtml(department)}">${escapeHtml(department)}</option>`).join("")}</select></div>
                </div>
                <div class="form-row">
                  <div class="field-block"><label>Password</label><input class="field" name="password" type="password" minlength="6" required /></div>
                  <div class="field-block"><label>Confirm password</label><input class="field" name="confirmPassword" type="password" minlength="6" required /></div>
                </div>
                <div class="form-actions" style="margin-top: 20px;"><button class="primary-btn" type="submit">Create Account</button><a class="ghost-btn" href="#/login">Already have an account</a></div>
              `
          }
        </form>
      </div>
    </section>
  `, false);
}

function uploadPage() {
  const user = requireAuth();
  if (!user) return "";

  return appShell(`
    ${renderFlash()}
    <section class="container upload-layout">
      <div class="upload-card">
        <div class="section-head"><div><h2>Upload a new resource</h2><p>Share notes, PDFs, or useful links with your classmates. New uploads start in pending review.</p></div></div>
        <div class="type-choices">
          ${["pdf", "notes", "link"].map((type) => `
            <button class="type-choice ${state.uploadType === type ? "active" : ""}" data-upload-type="${type}">
              <div style="font-size: 1.6rem; margin-bottom: 8px;">${typeIcons[type]}</div>${typeLabels[type]}
            </button>
          `).join("")}
        </div>
        <form id="upload-form" style="margin-top: 24px;">
          <div id="form-alert"></div>
          <div class="upload-grid">
            <div class="field-block"><label>Title</label><input class="field" type="text" name="title" placeholder="Calculus complete notes" required /></div>
            <div class="field-block"><label>Subject</label><select class="select" name="subject" required><option value="">Select a subject</option>${state.subjects.map((subject) => `<option value="${escapeHtml(subject)}">${escapeHtml(subject)}</option>`).join("")}</select></div>
            <div class="field-block"><label>Description</label><textarea class="textarea" name="description" placeholder="Tell students what this covers, how detailed it is, and why it helps." required></textarea></div>
            <div class="field-block ${state.uploadType === "link" ? "" : "hidden"}" id="upload-url-block"><label>Resource URL</label><input class="field" type="url" name="url" placeholder="https://example.com/resource" /></div>
            <div class="field-block ${state.uploadType === "link" ? "hidden" : ""}" id="upload-file-block"><label>Upload file</label><div class="file-drop"><input class="field" type="file" id="upload-file" accept=".pdf,.doc,.docx,.txt" /><p class="helper" style="margin-bottom: 0;">The file is stored as a demo base64 payload so downloads still work in the plain JavaScript build.</p></div></div>
            <div class="notice">Admin approval is required before your upload appears in the public catalog.</div>
            <div class="form-actions"><button class="primary-btn" type="submit">Submit Resource</button><a class="ghost-btn" href="#/my-uploads">View My Uploads</a></div>
          </div>
        </form>
      </div>
    </section>
  `);
}

function resourceDetailPage(id) {
  const resource = state.resources.find((item) => item.id === id);
  if (!resource) {
    return appShell(`<section class="container"><div class="empty-state"><div class="emoji-badge" style="margin: 0 auto;">📭</div><h3>Resource not found</h3><p class="muted">This item no longer exists or was never published.</p><a class="primary-btn" href="#/browse">Back to browse</a></div></section>`);
  }

  const related = state.resources.filter((item) => item.approved && item.subject === resource.subject && item.id !== resource.id).slice(0, 4);

  return appShell(`
    ${renderFlash()}
    <section class="container">
      <a class="text-btn" href="#/browse">← Back to browse</a>
      <div class="detail-layout" style="margin-top: 18px;">
        <div>
          <div class="detail-card">
            <div class="detail-hero">
              <img src="${escapeHtml(resource.coverImage)}" alt="${escapeHtml(resource.title)}" />
              <div class="detail-hero-copy">
                <div class="status-row">
                  <span class="pill pill-type">${typeIcons[resource.type]} ${typeLabels[resource.type]}</span>
                  <span class="pill pill-subject">${subjectIcons[resource.subject] || "📚"} ${escapeHtml(resource.subject)}</span>
                </div>
                <h1 class="title-lg" style="margin-top: 16px;">${escapeHtml(resource.title)}</h1>
              </div>
            </div>
            <p class="muted">${escapeHtml(resource.description)}</p>
            <div class="meta-grid" style="margin-top: 22px;">
              <div class="meta-card"><span>Uploaded by</span><strong>${escapeHtml(resource.userName)}</strong></div>
              <div class="meta-card"><span>Date</span><strong>${formatDate(resource.createdAt)}</strong></div>
              <div class="meta-card"><span>Downloads</span><strong>${resource.downloads}</strong></div>
              <div class="meta-card"><span>Department</span><strong>${escapeHtml(resource.userDept)}</strong></div>
              ${resource.fileName ? `<div class="meta-card"><span>File name</span><strong>${escapeHtml(resource.fileName)}</strong></div>` : ""}
              ${resource.fileSize ? `<div class="meta-card"><span>File size</span><strong>${escapeHtml(resource.fileSize)}</strong></div>` : ""}
            </div>
          </div>
          ${related.length ? `<div class="section"><div class="section-head"><div><h2>More in ${escapeHtml(resource.subject)}</h2></div></div><div class="card-grid">${related.map((item) => resourceCard(item, true)).join("")}</div></div>` : ""}
        </div>
        <aside class="detail-card">
          <h3 class="title-md">Get this resource</h3>
          <p class="muted">${resource.type === "link" ? "Open the original link in a new tab." : "Download the resource directly from this plain JavaScript rebuild."}</p>
          ${state.currentUser ? `<button class="primary-btn" data-action="download-resource" data-resource-id="${resource.id}">${resource.type === "link" ? "Open Link" : "Download Resource"}</button>` : `<a class="primary-btn" href="#/login">Sign in to ${resource.type === "link" ? "open" : "download"}</a>`}
          <div class="panel" style="margin-top: 18px;"><div class="row-between"><div class="inline-list"><div class="avatar">${initials(resource.userName)}</div><div><strong>${escapeHtml(resource.userName)}</strong><br /><span class="muted">${escapeHtml(resource.userDept)}</span></div></div></div></div>
          ${resource.url ? `<div class="notice" style="margin-top: 16px;">${escapeHtml(resource.url)}</div>` : ""}
        </aside>
      </div>
    </section>
  `);
}

function profilePage() {
  const user = requireAuth();
  if (!user) return "";
  const myResources = state.resources.filter((item) => item.userId === user.id);
  const approvedCount = myResources.filter((item) => item.approved).length;
  const totalDownloads = myResources.reduce((sum, item) => sum + item.downloads, 0);

  return appShell(`
    ${renderFlash()}
    <section class="container">
      <div class="section-head"><div><h2>My profile</h2><p>Update your profile details and see how your uploads are performing.</p></div></div>
      <div class="profile-grid">
        <aside class="profile-card">
          <div class="avatar" style="width: 74px; height: 74px; border-radius: 24px; font-size: 1.4rem;">${escapeHtml(user.avatar)}</div>
          <h3 class="title-md" style="margin-top: 18px;">${escapeHtml(user.name)}</h3>
          <p class="muted">${user.role === "admin" ? "Administrator" : "Student"} · Joined ${formatDate(user.createdAt)}</p>
          <div class="panel" style="margin-top: 20px;"><strong>${escapeHtml(user.email)}</strong><p class="muted">${escapeHtml(user.phone)}<br />${escapeHtml(user.department)}</p></div>
          <div class="metrics-grid" style="margin-top: 18px;">
            <div class="metric-card"><h3>${myResources.length}</h3><p class="muted">Uploads</p></div>
            <div class="metric-card"><h3>${approvedCount}</h3><p class="muted">Approved</p></div>
            <div class="metric-card"><h3>${totalDownloads}</h3><p class="muted">Downloads</p></div>
          </div>
        </aside>
        <section class="profile-card">
          <h3 class="title-md">Edit details</h3>
          <form id="profile-form" style="margin-top: 20px;">
            <div id="form-alert"></div>
            <div class="form-row">
              <div class="field-block"><label>Full name</label><input class="field" name="name" value="${escapeHtml(user.name)}" required /></div>
              <div class="field-block"><label>Phone</label><input class="field" name="phone" value="${escapeHtml(user.phone)}" required /></div>
            </div>
            <div class="form-row">
              <div class="field-block"><label>Email address</label><input class="field" value="${escapeHtml(user.email)}" disabled /></div>
              <div class="field-block"><label>Department</label><select class="select" name="department" required>${state.departments.map((department) => `<option value="${escapeHtml(department)}" ${department === user.department ? "selected" : ""}>${escapeHtml(department)}</option>`).join("")}</select></div>
            </div>
            <div class="form-actions" style="margin-top: 20px;"><button class="primary-btn" type="submit">Save Changes</button></div>
          </form>
        </section>
      </div>
    </section>
  `);
}

function myUploadsPage() {
  const user = requireAuth();
  if (!user) return "";
  const uploads = state.resources.filter((item) => item.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const approvedCount = uploads.filter((item) => item.approved).length;
  const pendingCount = uploads.filter((item) => !item.approved).length;
  const totalDownloads = uploads.reduce((sum, item) => sum + item.downloads, 0);

  return appShell(`
    ${renderFlash()}
    <section class="container">
      <div class="section-head"><div><h2>My uploads</h2><p>Review everything you’ve shared and track pending approvals.</p></div><a class="primary-btn" href="#/upload">Upload New</a></div>
      <div class="stats-grid">
        <div class="stat-card"><h3>${uploads.length}</h3><p class="muted">Total uploads</p></div>
        <div class="stat-card"><h3>${approvedCount}</h3><p class="muted">Approved</p></div>
        <div class="stat-card"><h3>${pendingCount}</h3><p class="muted">Pending</p></div>
        <div class="stat-card"><h3>${totalDownloads}</h3><p class="muted">Downloads</p></div>
      </div>
      <div style="margin-top: 24px;">
        ${
          uploads.length
            ? `<div class="card-grid">${uploads.map((item) => `
                <article class="card">
                  <div class="card-cover"><img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.title)}" /><span class="pill pill-type">${typeIcons[item.type]} ${typeLabels[item.type]}</span></div>
                  <div class="card-body">
                    <div class="status-row"><span class="pill pill-subject">${subjectIcons[item.subject] || "📚"} ${escapeHtml(item.subject)}</span><span class="pill ${item.approved ? "pill-approved" : "pill-pending"}">${item.approved ? "Approved" : "Pending"}</span></div>
                    <h3 class="card-title">${escapeHtml(item.title)}</h3>
                    <p class="card-copy">${escapeHtml(item.description.slice(0, 100))}${item.description.length > 100 ? "..." : ""}</p>
                    <div class="row-between"><div class="muted">${item.downloads} downloads · ${formatDate(item.createdAt)}</div><div class="status-row">${item.approved ? `<a class="outline-btn" href="#/resource/${item.id}">View</a>` : ""}<button class="danger-btn" data-action="delete-resource" data-resource-id="${item.id}">Delete</button></div></div>
                  </div>
                </article>
              `).join("")}</div>`
            : `<div class="empty-state"><div class="emoji-badge" style="margin: 0 auto;">⬆️</div><h3>No uploads yet</h3><p class="muted">Start by sharing notes, a PDF, or a helpful study link.</p><a class="primary-btn" href="#/upload">Upload your first resource</a></div>`
        }
      </div>
    </section>
  `);
}

function adminPage() {
  const user = requireAuth("admin");
  if (!user) return "";
  const approved = state.resources.filter((item) => item.approved);
  const pending = state.resources.filter((item) => !item.approved);
  const totalDownloads = state.resources.reduce((sum, item) => sum + item.downloads, 0);

  return appShell(`
    ${renderFlash()}
    <section class="container">
      <div class="section-head"><div><h2>Admin panel</h2><p>Moderate new uploads and keep the resource library clean.</p></div></div>
      <div class="stats-grid">
        <div class="stat-card"><h3>${state.resources.length}</h3><p class="muted">Total resources</p></div>
        <div class="stat-card"><h3>${approved.length}</h3><p class="muted">Published</p></div>
        <div class="stat-card"><h3>${pending.length}</h3><p class="muted">Pending review</p></div>
        <div class="stat-card"><h3>${totalDownloads}</h3><p class="muted">Downloads</p></div>
      </div>
      <div class="dashboard-layout" style="margin-top: 24px;">
        <div class="panel">
          <div class="section-head"><div><h2>Pending uploads</h2></div></div>
          ${pending.length
            ? pending.map((item) => `
                <div class="card" style="margin-top: 14px;">
                  <div class="card-body">
                    <div class="status-row"><span class="pill pill-subject">${subjectIcons[item.subject] || "📚"} ${escapeHtml(item.subject)}</span><span class="pill pill-type">${typeIcons[item.type]} ${typeLabels[item.type]}</span></div>
                    <h3 class="card-title">${escapeHtml(item.title)}</h3>
                    <p class="card-copy">${escapeHtml(item.description)}</p>
                    <div class="row-between"><div class="muted">By ${escapeHtml(item.userName)} · ${formatDate(item.createdAt)}</div><div class="status-row"><button class="primary-btn" data-action="approve-resource" data-resource-id="${item.id}">Approve</button><button class="danger-btn" data-action="reject-resource" data-resource-id="${item.id}">Reject</button></div></div>
                  </div>
                </div>
              `).join("")
            : `<div class="empty-state"><h3>All caught up</h3><p class="muted">There are no resources waiting for approval.</p></div>`}
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Resource</th><th>Subject</th><th>Type</th><th>Uploader</th><th>Status</th><th>Downloads</th><th>Actions</th></tr></thead>
            <tbody>
              ${state.resources.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => `
                <tr>
                  <td><strong>${escapeHtml(item.title)}</strong><br /><span class="muted">${formatDate(item.createdAt)}</span></td>
                  <td>${escapeHtml(item.subject)}</td>
                  <td>${typeIcons[item.type]} ${typeLabels[item.type]}</td>
                  <td>${escapeHtml(item.userName)}</td>
                  <td><span class="pill ${item.approved ? "pill-approved" : "pill-pending"}">${item.approved ? "Published" : "Pending"}</span></td>
                  <td>${item.downloads}</td>
                  <td><div class="status-row">${item.approved ? `<a class="outline-btn" href="#/resource/${item.id}">View</a>` : `<button class="outline-btn" data-action="approve-resource" data-resource-id="${item.id}">Approve</button>`}<button class="danger-btn" data-action="delete-resource" data-resource-id="${item.id}">Delete</button></div></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `);
}

function notFoundPage() {
  return appShell(`<section class="container"><div class="empty-state"><div class="emoji-badge" style="margin: 0 auto;">🧭</div><h3>Page not found</h3><p class="muted">The route you tried doesn’t exist in the rebuilt vanilla app.</p><a class="primary-btn" href="#/">Back home</a></div></section>`);
}

function requireAuth(role) {
  if (!state.currentUser) {
    location.hash = "#/login";
    return null;
  }
  if (role === "admin" && state.currentUser.role !== "admin") {
    setFlash("Admin access is required for that page.", "error");
    location.hash = "#/browse";
    return null;
  }
  return state.currentUser;
}

function syncSubjectFilterFromHash() {
  const params = new URLSearchParams(currentHash().split("?")[1] || "");
  const subject = params.get("subject");
  if (subject && state.subjects.includes(subject)) {
    state.filters.subject = subject;
  }
}

function parseRoute() {
  const clean = currentHash().split("?")[0].replace(/^#/, "") || "/";
  const resourceMatch = clean.match(/^\/resource\/(.+)$/);
  return resourceMatch ? { name: "resource", id: resourceMatch[1] } : { name: clean };
}

export function routeView() {
  const route = parseRoute();
  const pages = {
    "/": landingPage,
    "/browse": browsePage,
    "/upload": uploadPage,
    "/profile": profilePage,
    "/my-uploads": myUploadsPage,
    "/admin": adminPage,
    "/login": () => authPage("login"),
    "/signup": () => authPage("signup")
  };
  return route.name === "resource" ? resourceDetailPage(route.id) : (pages[route.name] || notFoundPage)();
}
