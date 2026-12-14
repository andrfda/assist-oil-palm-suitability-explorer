(() => {
  const map = document.querySelector(".ketapang-map");
  if (!map) return;
  const paths = [...map.querySelectorAll(".district")];
  const buttons = [...document.querySelectorAll(".district-button")];
  const status = document.querySelector("#map-selection");
  let selected = null;
  function update(index) {
    const current = index === null ? null : paths.find(el => el.dataset.index === index);
    paths.forEach(el => el.classList.toggle("active", el.dataset.index === index));
    buttons.forEach(el => {
      el.classList.toggle("active", el.dataset.index === index);
      el.setAttribute("aria-pressed", String(el.dataset.index === selected));
    });
    status.textContent = current ? "Kecamatan " + current.dataset.name : "20 kecamatan · Ketapang";
  }
  function choose(index) {
    selected = selected === index ? null : index;
    update(selected);
  }
  [...paths, ...buttons].forEach(el => {
    el.addEventListener("mouseenter", () => update(el.dataset.index));
    el.addEventListener("mouseleave", () => update(selected));
    el.addEventListener("focus", () => update(el.dataset.index));
    el.addEventListener("blur", () => update(selected));
    el.addEventListener("click", () => choose(el.dataset.index));
  });
  paths.forEach(el => el.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(el.dataset.index);
    }
  }));
  document.querySelector(".map-reset")?.addEventListener("click", () => {
    selected = null;
    update(null);
  });
})();
