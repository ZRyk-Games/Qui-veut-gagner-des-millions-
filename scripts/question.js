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

  /**
   *
   * @param {number | string} valueToSave
   */
  static saveScore(valueToSave) {
    if (!valueToSave) {
      return;
    }
    const valueInt = parseInt(valueToSave);
    const currentMax = localStorage.getItem("maximum");

    if (!currentMax) {
      localStorage.setItem("maximum", valueInt);
      return;
    }
    if (valueInt > parseInt(currentMax)) {
      localStorage.setItem("maximum", valueInt);
    }
  }

  get currentScale() {
    const scale = Object.values(SCALE);
    const index = scale.findIndex((el) => el.value === this.level);
    return index === -1 ? 0 : scale[index - 1] ? scale[index - 1].value : 0;
  }

  get currentPalier() {
    const scale = Object.values(SCALE);
    const index = scale.findLastIndex(
      (el) => el.isPalier && el.value <= this.level,
    );
    return index === -1 ? 0 : scale[index] ? scale[index].value : 0;
  }

  get previousPalier() {
    const scale = Object.values(SCALE);
    const index = scale.findLastIndex(
      (el) => el.isPalier && el.value < this.level,
    );
    return index === -1 ? 0 : scale[index] ? scale[index].value : 0;
  }

  exit() {
    const value = this.currentScale;
    exitModale(`${value.toLocaleString("fr-FR")} €`, () => {
      Question.saveScore(value);
      window.location.reload();
    });
  }

  /**
   *
   * @param {string} rep
   * @param {string} exp
   * @param {boolean} isGoodAnswer
   * @param {HTMLElement} divProps
   * @returns
   */
  async eventProposition(rep, exp, isGoodAnswer, divProps) {
    const valuePalier = Object.values(SCALE);
    const currentPalier = valuePalier.findIndex(
      (el) => el.value === current.value,
    );
    const isLastPalier = valuePalier[currentPalier + 1] === undefined;
    const valueLastPalier = isGoodAnswer
      ? this.currentPalier
      : this.previousPalier;

    const msg = `Dommage, la bonne réponse était "${base64ToUtf8(rep)}".
          <br/>
          <br/>
          ${exp}
          <br/>
          <br/>
        Vous repartez avec  ${valueLastPalier ? valueLastPalier.toLocaleString("fr-FR") : 0} €`;

    if (isLastPalier) {
      if (isGoodAnswer) {
        modaleMsg(
          `Bravo, vous remportez ${valueLastPalier.value.toLocaleString("fr-FR")} € !<br/>Voulez-vous rejouer ?`,
          true,
          () => window.location.reload(),
        );
      } else {
        modaleMsg(msg, "Vous avez perdu", false, () =>
          window.location.reload(),
        );
      }
      return;
    }
    const palier = document.getElementById(
      "scale_" + valuePalier[currentPalier].value,
    );
    const nextPalier = document.getElementById(
      "scale_" + valuePalier[currentPalier + 1].value,
    );

    const questPalier = Array.from(
      document.getElementsByClassName(
        "quest_" + valuePalier[currentPalier].value,
      ),
    );
    const nextQuestPalier = document.getElementById(
      "quest_" + valuePalier[currentPalier + 1].value + "_0",
    );

    if (isGoodAnswer) {
      divProps.style.pointerEvents = "none";
      divProps.parentElement.style.background = "green";
      await Mixer.playSuccess();
      Question.saveScore(this.currentPalier);
      divProps.style.pointerEvents = "auto";
      if (palier) {
        palier.classList.remove("active");
      }
      if (nextPalier) {
        nextPalier.classList.add("active");
      }
      if (questPalier.length > 0) {
        questPalier.forEach((qp) => qp.classList.add("inactive"));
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
      modaleMsg(msg, "Vous avez perdu", false, () => window.location.reload());
    }
  }

  /**
   *
   * @param {string} classname
   */
  removeJoker(classname) {
    Array.from(document.getElementsByClassName(classname)).forEach((el) => {
      const parent = el.parentElement;
      el.remove();
      if (parent.children.length === 0) {
        parent.remove();
      }
    });
  }

  joker50() {
    this.removeJoker("joker_50");

    const props = "ABCD"
      .split("")
      .map((el) => document.getElementById(el + "/" + this.question))
      .filter((el) => !!el)
      .filter((el) => el.children[1].textContent != base64ToUtf8(this.reponse));

    if (props.length !== 3) {
      throw new Error("3 propositions sont attendues comme erronées");
    }
    Tools.multiShuffle(10, props);
    props[0].remove();
    props[1].remove();
  }

  _switch() {
    this.removeJoker("switch");

    const elements = document.getElementsByClassName(`quest_${this.level}`);
    const [active, inactive] = Array.from(elements);
    active.classList.add("inactive");
    inactive.classList.remove("inactive");
  }

  initOptions() {
    const opt = document.createElement("div");
    opt.classList.add("question_options");

    const joker50 = document.createElement("span");
    joker50.classList.add("joker_50");
    joker50.textContent = "50 / 50";
    joker50.title = "Enlève 2 mauvaises réponses";
    joker50.addEventListener("click", () => this.joker50());
    opt.appendChild(joker50);

    const _switch = document.createElement("span");
    _switch.classList.add("switch");
    _switch.title = "Change la question en cours";
    _switch.addEventListener("click", () => this._switch());
    opt.appendChild(_switch);

    if (this.currentScale) {
      const exit = document.createElement("span");
      exit.title = `Partir avec ${this.currentScale.toLocaleString("fr-FR")} €`;
      exit.classList.add("exit");
      exit.addEventListener("click", () => this.exit());
      opt.appendChild(exit);
    }
    return opt;
  }

  /**
   *
   * @param {number} index
   * @returns
   */
  display(index) {
    const divQuestion = document.createElement("div");
    divQuestion.classList.add("question", `quest_${this.level}`);
    divQuestion.id = `quest_${this.level}_${index}`;

    const divOptions = this.initOptions();

    const div = document.createElement("div");
    div.classList.add("question_card");

    const titleQuest = document.createElement("span");
    const titleMontant = document.createElement("span");
    titleMontant.classList.add("question_montant");
    titleMontant.textContent = `${this.level.toLocaleString("fr-FR")}\u00A0€`;
    titleQuest.classList.add("question_title");
    titleQuest.textContent = base64ToUtf8(this.question);
    const divProps = document.createElement("div");
    divProps.classList.add("question_props");
    Tools.multiShuffle(5, this.propositions);
    this.propositions.forEach((el, index) => {
      const proposition = document.createElement("button");
      proposition.id = this.LETTERS.at(index) + "/" + this.question;
      proposition.classList.add("question_props_item");
      const spanLetter = document.createElement("span");
      const spanProps = document.createElement("span");
      spanLetter.textContent = this.LETTERS.at(index) + ") ";
      spanProps.textContent = base64ToUtf8(el);
      proposition.appendChild(spanLetter);
      proposition.appendChild(spanProps);
      divProps.appendChild(proposition);
      const rep = this.reponse;
      const exp = base64ToUtf8(this.explain);
      const isGoodAnswer = rep === el;
      const _super = this;
      proposition.addEventListener("click", async function () {
        await _super.eventProposition(rep, exp, isGoodAnswer, divProps);
      });
    });

    div.appendChild(titleMontant);
    div.appendChild(titleQuest);
    div.appendChild(divProps);
    divQuestion.appendChild(divOptions);
    divQuestion.appendChild(div);
    return divQuestion;
  }

  static start() {
    const array = Question.all;
    Tools.multiShuffle(50, array);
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
