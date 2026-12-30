const SUPPORTED_LANGS = ["mr", "en", "hi"];
let currentDict = {};

async function loadLang(lang) {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : "mr";
  localStorage.setItem("lang", safeLang);
  document.documentElement.lang = safeLang;

  const res = await fetch(`data/i18n/${safeLang}.json`);
  currentDict = await res.json();

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (currentDict[key]) el.textContent = currentDict[key];
  });

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === safeLang);
  });

  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: safeLang } }));
}

document.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("lang") || "mr";
  loadLang(saved);

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => loadLang(btn.getAttribute("data-lang-btn")));
  });
});