(() => {
  const platform = new URLSearchParams(location.search).get("platform") === "edge" ? "Edge" : "Chrome";
  document.body.dataset.platform = platform.toLowerCase();
  for (const element of document.querySelectorAll("#platform-name, #platform-name-en, .platform-word")) {
    element.textContent = platform;
  }
})();
