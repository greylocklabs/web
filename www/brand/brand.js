// draws a card per theme from callie.json (click to copy colors)
(function () {
  const holder = document.querySelector(".palettes");
  if (!holder) return;

  const ansi = [
    "black",
    "red",
    "green",
    "yellow",
    "blue",
    "magenta",
    "cyan",
    "white",
  ];

  const groups = [
    [
      "App",
      "colors",
      "app",
      [
        "background",
        "surface",
        "surface-alt",
        "border",
        "text",
        "text-muted",
        "text-faint",
        "accent",
        "accent-edge",
        "danger",
      ],
      "",
    ],
    ["Terminal", "terminal", "terminal", ansi, ""],
    ["Terminal, bright", "terminal", "terminal", ansi, "bright-"],
  ];

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function swatch(name, color) {
    const button = el("button", "swatch");
    button.type = "button";
    button.style.setProperty("--chip", color);
    button.setAttribute("aria-label", "Copy " + name + ", " + color);
    const chip = el("span", "chip");
    const hex = el("span", "hex", color);
    button.append(chip, el("span", "", name), hex);
    button.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(color).then(function () {
        button.classList.add("copied");
        hex.textContent = "copied";
        setTimeout(function () {
          button.classList.remove("copied");
          hex.textContent = color;
        }, 1200);
      });
    });
    return button;
  }

  // copy button on each code block
  function addCopy(pre) {
    if (!navigator.clipboard || pre.parentNode.classList.contains("code"))
      return;
    const button = el("button", "sticker copy", "Copy");
    button.type = "button";
    button.addEventListener("click", function () {
      navigator.clipboard
        .writeText(pre.querySelector("code").textContent)
        .then(function () {
          button.textContent = "Copied";
          setTimeout(function () {
            button.textContent = "Copy";
          }, 1200);
        });
    });

    const wrap = el("div", "code");
    pre.replaceWith(wrap);
    wrap.append(pre, button);
  }
  document
    .querySelectorAll(".installs pre:not(.slack):not(.fetched)")
    .forEach(addCopy);

  const search = document.querySelector(".search");
  search.hidden = false;
  search.addEventListener("input", function () {
    const query = search.value.trim().toLowerCase();
    document.querySelectorAll(".installs details").forEach(function (d) {
      d.hidden = !d
        .querySelector("summary")
        .textContent.toLowerCase()
        .includes(query);
    });
  });

  document.querySelectorAll("pre.fetched").forEach(function (pre) {
    fetch(pre.dataset.src)
      .then(function (response) {
        return response.text();
      })
      .then(function (text) {
        pre.querySelector("code").textContent = text
          .replace(/^\/\* Generated[^\n]*\n/, "")
          .trim();
        addCopy(pre);
      })
      .catch(function () {
        pre.querySelector("code").textContent =
          "Could not load it; download it from " + pre.dataset.src;
      });
  });

  function card(theme) {
    const section = el("section", "palette");
    section.style.setProperty("--card-bg", theme.colors.background);
    section.style.setProperty("--card-fg", theme.colors.text);
    section.style.setProperty("--card-border", theme.colors.border);
    section.append(el("h3", "", theme.name));
    groups.forEach(function (group) {
      section.append(el("h4", "", group[0]));
      const grid = el("div", "swatches " + group[2]);
      group[3].forEach(function (key) {
        const color = theme[group[1]][group[4] + key];
        if (color) grid.append(swatch(key, color));
      });
      section.append(grid);
    });
    return section;
  }

  fetch(holder.dataset.src)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      ["callie", "callie-light"].forEach(function (name) {
        if (data[name]) holder.append(card(data[name]));
      });
      document.querySelectorAll("pre.slack").forEach(function (pre) {
        const theme = data[pre.dataset.themeName];
        if (theme) pre.querySelector("code").textContent = theme.slack;
        addCopy(pre);
      });
    })
    .catch(function () {
      holder.append(
        el("p", "", "The colors could not be loaded; they are in callie.json."),
      );
    });
})();
