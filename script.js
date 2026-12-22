const toggle = document.querySelector("#toggle");
const menu = document.querySelector("#menu");
const dialog = document.querySelector("dialog");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}

document.addEventListener("click", (event) => {
  setMenu(toggle.contains(event.target) && !menu.classList.contains("open"));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});

if (dialog) {
  const sections = [...document.querySelectorAll("main section")];
  const links = [...menu.querySelectorAll("a")];
  function markSection() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd
      ? sections.at(-1)
      : sections
          .filter(
            (section) =>
              section.getBoundingClientRect().top <= document.querySelector("header").offsetHeight + 4,
          )
          .pop();
    for (const link of links) {
      const active = link.hash === "#" + current?.id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  markSection();
  window.addEventListener("scroll", markSection, { passive: true });
  window.addEventListener("resize", markSection);

  const gallery = dialog.querySelector(".gallery");
  const [previous, next] = dialog.querySelectorAll(".controls button");
  function updateControls() {
    previous.disabled = gallery.scrollLeft < 1;
    next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
  }
  function slide(direction) {
    const distance = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
    gallery.scrollBy({ left: direction * distance });
  }
  previous.onclick = () => slide(-1);
  next.onclick = () => slide(1);
  gallery.addEventListener("scroll", updateControls);
  gallery.addEventListener("load", updateControls, true);
  new ResizeObserver(updateControls).observe(gallery);
  dialog.querySelector("#close").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog && !dialog.matches(":hover")) dialog.close();
  };
  for (const card of document.querySelectorAll("article")) {
    const game = card.dataset.game;
    const title = card.querySelector("h3").textContent;
    const stores = card.querySelector(".stores");
    const actions = document.createElement("div");
    actions.className = "actions";
    const details = document.createElement("button");
    details.textContent = "İncele →";
    details.setAttribute("aria-label", title + " oyununu incele");
    details.setAttribute("aria-haspopup", "dialog");
    actions.append(details);
    card.insertBefore(actions, stores);
    details.onclick = () => {
      dialog.querySelector("h2").textContent = title;
      dialog.querySelector(".stores").replaceWith(stores.cloneNode(true));
      gallery.classList.toggle("wide", game === "skat");
      gallery.replaceChildren(
        ...[3, 5, 7, 9, 11].map((id, index) => {
          const img = new Image();
          img.src = "images/" + game + id + ".webp";
          img.alt = title + " ekran görüntüsü " + (index + 1);
          return img;
        }),
      );
      dialog.showModal();
      gallery.scrollLeft = 0;
      updateControls();
    };
  }
}
