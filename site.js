const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Moscow",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const rows = [...document.querySelectorAll("[data-start]")];
const buttons = [...document.querySelectorAll("[data-day]")];
const priceNote = document.querySelector("#price-note");
const nextSession = document.querySelector("#next-session");

function renderTariff(day) {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.day === day));
  }
  for (const cell of document.querySelectorAll("td[data-weekday]")) {
    cell.textContent = cell.dataset[day];
  }
  priceNote.textContent = day === "weekday" ? "Будни · цена в рублях" : "Выходные · цена в рублях";
}

function updateNextSession() {
  const time = Object.fromEntries(clock.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const next = rows.find((row) => row.dataset.start > time.hour + ":" + time.minute);
  for (const row of rows) row.classList.toggle("is-next", row === next);
  nextSession.textContent = "По расписанию " + (next ? "сегодня · " : "завтра · ") +
    (next || rows[0]).cells[0].textContent;
  nextSession.hidden = false;
  return time.weekday;
}

for (const button of buttons) {
  button.addEventListener("click", () => renderTariff(button.dataset.day));
}
const weekday = updateNextSession();
renderTariff(["Sat", "Sun"].includes(weekday) ? "weekend" : "weekday");
document.querySelector(".day-switch").hidden = false;
setInterval(updateNextSession, 30_000);

const dialog = document.querySelector("#photo-dialog");
const largePhoto = dialog.querySelector("img");
const caption = dialog.querySelector("p");
const assetBase = document.querySelector('link[rel="stylesheet"]').href;

if (typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-photo]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const label = link.closest("figure")?.querySelector("figcaption")?.textContent ||
        link.textContent.replace("↗", "").trim();
      largePhoto.alt = link.querySelector("img")?.alt || label;
      largePhoto.src = new URL(link.getAttribute("href"), assetBase).href;
      caption.textContent = label;
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => largePhoto.removeAttribute("src"));
}
