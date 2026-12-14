(() => {
  const root = document.documentElement;
  const languageButton = document.querySelector("[data-language-toggle]");
  const themeButton = document.querySelector("[data-theme-toggle]");
  const setLanguage = (lang) => {
    const value = lang === "en" ? "en" : "zh";
    root.dataset.lang = value;
    root.lang = value === "en" ? "en" : "zh-CN";
    if (languageButton) languageButton.textContent = value === "en" ? "中" : "EN";
    try { localStorage.setItem("lingoflow-site-language", value); } catch {}
  };
  const setTheme = (theme) => {
    const value = theme === "dark" ? "dark" : "light";
    root.dataset.theme = value;
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(value === "dark"));
      themeButton.textContent = value === "dark" ? "☼" : "◐";
    }
    try { localStorage.setItem("lingoflow-site-theme", value); } catch {}
  };

  try {
    setLanguage(localStorage.getItem("lingoflow-site-language") || root.dataset.lang);
    setTheme(localStorage.getItem("lingoflow-site-theme") || root.dataset.theme);
  } catch {}
  languageButton?.addEventListener("click", () => setLanguage(root.dataset.lang === "en" ? "zh" : "en"));
  themeButton?.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

  const article = document.querySelector("[data-demo-article]");
  const selectionBubble = document.querySelector("[data-selection-bubble]");
  const styleButtons = [...document.querySelectorAll("[data-translation-style]")];
  styleButtons.forEach((button) => button.addEventListener("click", () => {
    article?.setAttribute("data-translation-style", button.dataset.translationStyle);
    styleButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  }));
  document.querySelector("[data-translation-toggle]")?.addEventListener("click", (event) => {
    const visible = article?.classList.toggle("show-translations");
    event.currentTarget.setAttribute("aria-pressed", String(Boolean(visible)));
  });
  document.querySelector("[data-demo-reset]")?.addEventListener("click", () => {
    article?.classList.add("show-translations");
    article?.setAttribute("data-translation-style", "underline");
    styleButtons.forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.translationStyle === "underline")));
    if (selectionBubble) selectionBubble.hidden = true;
  });
  document.addEventListener("mouseup", (event) => {
    if (!selectionBubble || !article?.contains(window.getSelection()?.anchorNode)) return;
    const selected = window.getSelection()?.toString().trim();
    if (!selected) return;
    const selectedLabel = selectionBubble.querySelector("b");
    if (selectedLabel) selectedLabel.textContent = selected;
    const selection = window.getSelection();
    const rect = selection.rangeCount ? selection.getRangeAt(0).getBoundingClientRect() : null;
    selectionBubble.hidden = false;
    selectionBubble.style.left = `${Math.max(12, Math.min((rect?.left || event.clientX) + window.scrollX, window.scrollX + innerWidth - 260))}px`;
    selectionBubble.style.top = `${Math.max(12, (rect?.bottom || event.clientY) + window.scrollY + 12)}px`;
  });
  document.addEventListener("mousedown", (event) => {
    if (selectionBubble && !selectionBubble.contains(event.target)) selectionBubble.hidden = true;
  });
  document.querySelector("[data-sample-lookup]")?.addEventListener("click", (event) => {
    const detail = document.querySelector("[data-lookup-detail]");
    if (!detail) return;
    detail.hidden = !detail.hidden;
    event.currentTarget.setAttribute("aria-pressed", String(!detail.hidden));
  });
})();
