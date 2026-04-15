const sections = [...document.querySelectorAll(".module-card")];
const links = [...document.querySelectorAll(".anchor-link")];
const radioGroups = [...document.querySelectorAll(".radio-group")];
const saveBtn = document.querySelector("#saveBtn");
const refreshBtn = document.querySelector("#refreshBtn");
const pairSettingsBtn = document.querySelector("#pairSettingsBtn");
const toast = document.querySelector("#toast");

function setActiveLink(id) {
  links.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("active", isActive);
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  },
  { rootMargin: "-25% 0px -60% 0px", threshold: 0.1 },
);

sections.forEach((section) => observer.observe(section));

radioGroups.forEach((group) => {
  group.addEventListener("click", (event) => {
    const target = event.target.closest(".radio-option");
    if (!target) {
      return;
    }
    group.querySelectorAll(".radio-option").forEach((button) => button.classList.remove("active"));
    target.classList.add("active");
  });
});

let toastTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 1800);
}

saveBtn.addEventListener("click", () => {
  showToast("Prototype payload saved.");
});

refreshBtn.addEventListener("click", () => {
  showToast("Fields refreshed from demo state.");
});

pairSettingsBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast("Jumped to header actions.");
});
