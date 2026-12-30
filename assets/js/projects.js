/* ==========================================================================
   GeetTech Solutions — Projects Renderer & Lightbox
   ========================================================================== */

const PROJECT_WHATSAPP = "917666050253";

function openLightbox(src, altText = "Project screenshot") {
  let box = document.getElementById("img-lightbox");
  if (!box) {
    box = document.createElement("div");
    box.id = "img-lightbox";
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Screenshot preview");
    box.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="Close preview">&times;</button>
      <img id="lightbox-img" alt="">
    `;
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.closest(".lightbox-close")) {
        box.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") box.classList.remove("open");
    });
    document.body.appendChild(box);
  }
  const img = document.getElementById("lightbox-img");
  img.src = src;
  img.alt = altText;
  box.classList.add("open");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildProjectCard(p, showGallery = true) {
  const card = document.createElement("article");
  card.className = "card card-hover project-card";

  const shots = Array.isArray(p.screenshots) && p.screenshots.length ? p.screenshots : [p.mainImage];
  const mainSrc = p.mainImage || shots[0] || "";
  const title = escapeHtml(p.title);
  const badge = escapeHtml(p.badge || p.category);
  const summary = escapeHtml(p.summary);
  const status = p.status ? escapeHtml(p.status) : "";

  const waText = encodeURIComponent(`Hello GeetTech Solutions, I would like to know more about "${p.title}".`);

  card.innerHTML = `
    <div class="project-media">
      ${mainSrc ? `<img class="project-main-img" src="${escapeHtml(mainSrc)}" alt="${title}" loading="lazy">` : ""}
      ${status ? `<span class="project-status-badge">${status}</span>` : ""}
    </div>
    <div class="project-body">
      <div class="project-meta-top">
        <span class="tag-pill">${badge}</span>
      </div>
      <h3>${title}</h3>
      <p>${summary}</p>
      ${showGallery && shots.length > 1 ? `
        <div class="thumb-strip" role="group" aria-label="${title} screenshots">
          ${shots.map((src, i) => `
            <img src="${escapeHtml(src)}" alt="${title} screenshot ${i + 1}" class="${i === 0 ? "active" : ""}" loading="lazy">
          `).join("")}
        </div>
      ` : ""}
      ${Array.isArray(p.features) && p.features.length ? `
        <ul class="feature-list">
          ${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
        </ul>
      ` : ""}
      <div class="stack-tags">
        ${(p.stack || []).map((s) => `<span>${escapeHtml(s)}</span>`).join("")}
      </div>
      <div class="project-actions">
        ${p.github ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(p.github)}" target="_blank" rel="noopener">GitHub</a>` : ""}
        ${p.demo ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(p.demo)}" target="_blank" rel="noopener">Live Demo</a>` : ""}
        <a class="btn btn-whatsapp btn-sm" href="https://wa.me/${PROJECT_WHATSAPP}?text=${waText}" target="_blank" rel="noopener">Enquire</a>
      </div>
    </div>
  `;

  const mainImg = card.querySelector(".project-main-img");
  if (mainImg) {
    mainImg.addEventListener("click", () => openLightbox(mainImg.src, p.title));
  }

  card.querySelectorAll(".thumb-strip img").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      if (mainImg) mainImg.src = thumb.src;
      card.querySelectorAll(".thumb-strip img").forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
    });
  });

  return card;
}

async function initProjects() {
  const featuredEl = document.getElementById("featured-projects");
  const listEl = document.getElementById("projects-list");
  if (!featuredEl && !listEl) return;

  try {
    const res = await fetch("data/projects.json");
    if (!res.ok) throw new Error("Failed to load projects");
    const projects = await res.json();

    if (featuredEl) {
      featuredEl.innerHTML = "";
      projects.filter((p) => p.featured).slice(0, 4).forEach((p) => {
        featuredEl.appendChild(buildProjectCard(p, true));
      });
    }

    if (listEl) {
      const render = (cat) => {
        listEl.innerHTML = "";
        const filtered = cat === "all" ? projects : projects.filter((p) => p.category === cat);
        if (!filtered.length) {
          listEl.innerHTML = `<p style="text-align:center;color:var(--muted);">No projects found in this category yet.</p>`;
          return;
        }
        filtered.forEach((p) => listEl.appendChild(buildProjectCard(p, true)));
      };

      render("all");

      document.querySelectorAll("[data-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          render(btn.getAttribute("data-filter"));
        });
      });
    }
  } catch (err) {
    const target = listEl || featuredEl;
    if (target) {
      target.innerHTML = `<p style="text-align:center;color:var(--muted);">Unable to load project data. Please run the site over a local HTTP server (e.g. <code>python3 -m http.server</code>).</p>`;
    }
  }
}

document.addEventListener("DOMContentLoaded", initProjects);
