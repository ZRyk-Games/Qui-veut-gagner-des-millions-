/**
 *
 * @param {string} msg
 * @param {string} title
 * @param {() => void} fun
 */
function modaleMsg(msg, title, fun) {
  const modale = document.createElement("dialog");
  modale.classList.add("dialog");
  modale.setAttribute("aria-labelledby", "dialog-title");
  modale.innerHTML = `
    <h2>${title}</h2>
    <p>${msg}</p>
    <form method="dialog">
        <button id="confirm" value="confirm">J'ai lu</button>
    </form>
  `;
  document.body.appendChild(modale);
  modale.showModal();
  modale.addEventListener(
    "close",
    () => {
      window["isModalActive"] = false;
      dialog.remove();
    },
    { once: true },
  );
  document.getElementById("confirm").addEventListener("click", function () {
    fun();
    dialog.remove();
  });
}
