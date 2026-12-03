(function () {
  const root = document.documentElement;
  let stored = null;
  try {
    stored = localStorage.getItem("theme");
  } catch (e) {
    console.error(e);
  }

  const prefersLight =
    window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches;

  root.dataset.theme = stored || (prefersLight ? "light" : "dark");

  document.addEventListener("DOMContentLoaded", function () {
    const button = document.querySelector("button.theme");
    if (!button) return;

    button.addEventListener("click", function () {
      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";

      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch (e) {
        console.error(e);
      }
    });
  });
})();
