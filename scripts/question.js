class Question {
  /**
   * @type {Question[]}
   */
  static all = [];

  /**
   *
   * @param {number} level
   * @param {string} question
   * @param {string} prop1
   * @param {string} prop2
   * @param {string} prop3
   * @param {string} prop4
   * @param {'A' | 'B' | 'C' | 'D'} reponse
   * @param {string} explain
   */
  constructor(question, level, prop1, prop2, prop3, prop4, reponse, explain) {
    this.question = utf8ToBase64(question);
    this.LETTERS = "ABCD".split("");
    const indexResponse = this.LETTERS.findIndex((el) => el === reponse);
    const propositions = [prop1, prop2, prop3, prop4].map((el) =>
      utf8ToBase64(el),
    );
    this.propositions = propositions;
    this.reponse = propositions[indexResponse];
    this.level = level;
    this.explain = utf8ToBase64(explain);
    Question.all.push(this);
  }

  display() {
    const div = document.createElement("div");
    div.id = "quest_" + this.level;
    div.classList.add("question_card");
    const titleQuest = document.createElement("span");
    const titleMontant = document.createElement("span");
    titleMontant.classList.add("question_montant");
    titleMontant.textContent = `${this.level.toLocaleString("fr-FR")}\u00A0€`;
    titleQuest.classList.add("question_title");
    titleQuest.textContent = base64ToUtf8(this.question);
    const divProps = document.createElement("div");
    divProps.classList.add("question_props");
    Tools.shuffle(this.propositions);
    this.propositions.forEach((el, index) => {
      const props = document.createElement("button");
      props.classList.add("question_props_item");
      const spanLetter = document.createElement("span");
      const spanProps = document.createElement("span");
      spanLetter.textContent = this.LETTERS.at(index) + ") ";
      spanProps.textContent = base64ToUtf8(el);
      props.appendChild(spanLetter);
      props.appendChild(spanProps);
      divProps.appendChild(props);
      const rep = this.reponse;
      const exp = base64ToUtf8(this.explain);
      const isGoodAnswer = rep === el;
      props.addEventListener("click", async function () {
        const valuePalier = Object.values(SCALE);
        const currentPalier = valuePalier.findIndex(
          (el) => el.value === current.value,
        );
        const isLastPalier = valuePalier[currentPalier + 1] === undefined;
        const valueLastPalier = isGoodAnswer
          ? valuePalier.findLast((el) => el.isPalier)
          : valuePalier.findLast(
              (el, index) => el.isPalier && index < currentPalier,
            );

        const msg = `Dommage, la bonne réponse était "${base64ToUtf8(rep)}" et non pas "${base64ToUtf8(el)}".
          <br/>
          <br/>
          ${exp}
          <br/>
          <br/>
        Vous repartez avec  ${valueLastPalier ? valueLastPalier.value.toLocaleString("fr-FR") : 0} €`;

        localStorage.setItem(
          "maximum",
          (valueLastPalier
            ? valueLastPalier.value.toLocaleString("fr-FR")
            : 0) + "\u00A0€",
        );

        if (isLastPalier) {
          if (isGoodAnswer) {
            modaleMsg(
              `Bravo, vous remportez ${valueLastPalier.value.toLocaleString("fr-FR")} € !<br/>Voulez-vous rejouer ?`,
              () => window.location.reload(),
            );
          } else {
            modaleMsg(msg, "Vous avez perdu", () => window.location.reload());
          }
          return;
        }
        const palier = document.getElementById(
          "scale_" + valuePalier[currentPalier].value,
        );
        const nextPalier = document.getElementById(
          "scale_" + valuePalier[currentPalier + 1].value,
        );

        const questPalier = document.getElementById(
          "quest_" + valuePalier[currentPalier].value,
        );
        const nextQuestPalier = document.getElementById(
          "quest_" + valuePalier[currentPalier + 1].value,
        );

        if (isGoodAnswer) {
          divProps.style.pointerEvents = "none";
          divProps.parentElement.style.background = "green";
          await Mixer.playSuccess();
          divProps.style.pointerEvents = "auto";
          if (palier) {
            palier.classList.remove("active");
          }
          if (nextPalier) {
            nextPalier.classList.add("active");
          }
          if (questPalier) {
            questPalier.classList.add("inactive");
          }
          if (nextQuestPalier) {
            nextQuestPalier.classList.remove("inactive");
          }
          current = valuePalier[currentPalier + 1];
        } else {
          divProps.style.pointerEvents = "none";
          divProps.parentElement.style.background = "red";
          await Mixer.playError();
          divProps.style.pointerEvents = "auto";
          modaleMsg(msg, "Vous avez perdu", () => window.location.reload());
        }
      });
    });

    div.appendChild(titleMontant);
    div.appendChild(titleQuest);
    div.appendChild(divProps);

    return div;
  }

  static start() {
    const array = Question.all;
    Tools.shuffle(array);
    const scaleToUse = Object.values(SCALE);
    const quizz = scaleToUse
      .map((el) => {
        let value1 = array.find((v) => v.level === el.value);
        let value2 = array.find((v) => v.level === el.value && v != value1);
        while (!value1) {
          value1 = array.find((v) => v.level === el.value);
        }
        while (!value2) {
          value2 = array.find((v) => v.level === el.value && v != value1);
        }

        return { availableQuestions: [value1, value2] };
      })
      .sort(({ availableQuestions }) => {
        const [a0, b0] = availableQuestions;
        return a0.level - b0.level;
      });
    return quizz;
  }
}
