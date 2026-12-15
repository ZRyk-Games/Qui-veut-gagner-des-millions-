/**
 *
 * @param {string} msg
 * @param {string} title
 * @param {string} validation
 * @param {() => void} fun
 */
function modalize(msg, title, validation, withCancel, fun) {
  const modale = document.createElement("dialog");
  modale.classList.add("dialog");
  modale.setAttribute("aria-labelledby", "dialog-title");
  modale.innerHTML = `
    <h2 class="dialog_title">${title}</h2>
    <p class="dialog_body">${msg}</p>
    <form method="dialog">
        <button id="confirm" class="dialog_confirm" value="confirm">${validation}</button>
        ${withCancel ? `<button id="cancel" class="dialog_cancel" value="confirm">Annuler</button>` : ""}
    </form>
  `;
  document.body.appendChild(modale);
  modale.showModal();
  modale.addEventListener(
    "close",
    () => {
      window["isModalActive"] = false;
      modale.remove();
    },
    { once: true },
  );
  document.getElementById("confirm").addEventListener("click", function () {
    fun();
    modale.remove();
  });

  const cancel = document.getElementById("cancel");
  if (cancel) {
    cancel.addEventListener("click", function () {
      modale.remove();
    });
  }
}

/**
 *
 * @param {string} msg
 * @param {string} title
 * @param {() => void} fun
 * @param {boolean} withCancel
 */
function modaleMsg(msg, title, withCancel, fun) {
  modalize(msg, title, "Relancer une partie", withCancel, fun);
}

/**
 *
 * @param {string} nbSous
 * @param {() => void} fun
 * @param {boolean} withCancel
 */
function exitModale(nbSous, fun) {
  modalize(`Voulez-vous partir avec ${nbSous} ?`, "Départ", "Oui", true, fun);
}
