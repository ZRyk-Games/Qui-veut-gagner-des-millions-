class Tools {
  /**
   * Mélange un tableau
   * @param {any[]} array
   */
  static shuffle(array) {
    let currentIndex = array.length;

    while (currentIndex != 0) {
      let randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex],
        array[currentIndex],
      ];
    }
  }
}

const SCALE = Object.freeze({
  100: { value: 100, isPalier: false },
  200: { value: 200, isPalier: false },
  400: { value: 400, isPalier: false },
  800: { value: 800, isPalier: false },
  1_600: { value: 1_600, isPalier: true },
  3_000: { value: 3_000, isPalier: false },
  6_000: { value: 6_000, isPalier: false },
  12_000: { value: 12_000, isPalier: false },
  24_000: { value: 24_000, isPalier: false },
  48_000: { value: 48_000, isPalier: true },
  72_000: { value: 72_000, isPalier: false },
  96_000: { value: 96_000, isPalier: false },
  150_000: { value: 150_000, isPalier: false },
  300_000: { value: 300_000, isPalier: false },
  600_000: { value: 600_000, isPalier: false },
  1_000_000: { value: 1_000_000, isPalier: true },
});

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
    this.question = btoa(question);
    this.LETTERS = "ABCD".split("");
    const indexResponse = this.LETTERS.findIndex((el) => el === reponse);
    const propositions = [prop1, prop2, prop3, prop4].map((el) => btoa(el));
    this.propositions = propositions;
    this.reponse = propositions[indexResponse];
    this.level = level;
    this.explain = explain;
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
    titleQuest.textContent = atob(this.question);
    const divProps = document.createElement("div");
    divProps.classList.add("question_props");
    Tools.shuffle(this.propositions);
    this.propositions.forEach((el, index) => {
      const props = document.createElement("button");
      props.classList.add("question_props_item");
      const spanLetter = document.createElement("span");
      const spanProps = document.createElement("span");
      spanLetter.textContent = this.LETTERS.at(index) + ") ";
      spanProps.textContent = atob(el);
      props.appendChild(spanLetter);
      props.appendChild(spanProps);
      divProps.appendChild(props);
      const rep = this.reponse;
      const exp = this.explain;
      const isGoodAnswer = rep === el;
      props.addEventListener("click", function () {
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

        const msg = `Dommage, la bonne réponse était "${atob(rep)}" et non pas "${atob(el)}".

${exp}

Vous repartez avec  ${valueLastPalier ? valueLastPalier.value.toLocaleString("fr-FR") : 0} €`;

        if (isLastPalier) {
          if (isGoodAnswer) {
            const replay = confirm(
              `Bravo, vous remportez ${valueLastPalier.value.toLocaleString("fr-FR")} € !

Voulez-vous rejouer ?`,
            );
            if (replay) {
              window.location.reload();
            }
          } else {
            alert(msg);
            window.location.reload();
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
          alert(msg);
          window.location.reload();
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
        return array.find((v) => v.level === el.value);
      })
      .filter((el) => el != null)
      .sort((a, b) => a - b);
    Question.all = quizz;
  }
}

class QuestionJson {
  /**
   *
   * @param {string} question
   * @param {number} level
   * @param {string} p1
   * @param {string} p2
   * @param {string} p3
   * @param {string} p4
   * @param {'A' | 'B' | 'C' | 'D'} value
   * @param {string} explain
   */
  constructor(question, level, p1, p2, p3, p4, value, explain) {
    this.question = question;
    this.level = level;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
    this.p4 = p4;
    this.value = value;
    this.explain = explain;
  }

  /**
   * @returns {Question}
   */
  mapToQuestion() {
    return new Question(
      this.question,
      this.level,
      this.p1,
      this.p2,
      this.p3,
      this.p4,
      this.value,
      this.explain,
    );
  }

  /**
   *
   * @param {QuestionJson} q
   */
  static from(q) {
    return new QuestionJson(
      q.question,
      q.level,
      q.p1,
      q.p2,
      q.p3,
      q.p4,
      q.value,
      q.explain,
    );
  }
}

async function loadQuestions() {
  const response = await fetch("./data/questions.json");

  /**
   * @type {QuestionJson[]}
   */
  let questions = await response.json();
  questions = questions.map((el) => QuestionJson.from(el));

  const levels = questions
    .map((el) => `${el.level}\u00A0€`)
    .reduce((prev, curr) => {
      if (prev.has(curr)) {
        prev.set(curr, prev.get(curr) + 1);
      } else {
        prev.set(curr, 1);
      }
      return prev;
    }, new Map());
  console.table(
    new Map(
      [...levels].sort(
        (a, b) =>
          parseInt(a[0].split("\u00A0€")[0]) -
          parseInt(b[0].split("\u00A0€")[0]),
      ),
    ),
  );

  questions.map((el) => {
    try {
      return el.mapToQuestion();
    } catch (e) {
      console.warn(el, e);
    }
  });
}

let current = SCALE[100];

async function init() {
  const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;
  window.isMobileViewport = isMobileViewport;
  await loadQuestions();
  const container = document.createElement("div");
  container.classList.add("main_container");
  const blocQuestion = document.createElement("div");
  blocQuestion.classList.add("container_quest");
  const blocCircuit = document.createElement("div");
  blocCircuit.classList.add("container_circuit");
  document.body.appendChild(container);
  container.appendChild(blocQuestion);
  container.appendChild(blocCircuit);
  if (isMobileViewport) {
    document.body.classList.add("mobile");
    container.classList.add("mobile");
    blocQuestion.classList.add("mobile");
    blocCircuit.classList.add("mobile");
  }
  Question.start();
  Question.all.forEach((el, index) => {
    const div = el.display();
    if (index > 0) {
      div.classList.add("inactive");
    }
    blocQuestion.appendChild(div);
  });
  const itemScaleTitle = document.createElement("span");
  itemScaleTitle.classList.add("circuit_item_title");
  itemScaleTitle.textContent = "Echelle des gains";
  blocCircuit.appendChild(itemScaleTitle);
  Object.values(SCALE).forEach((el) => {
    const itemScale = document.createElement("span");
    itemScale.id = "scale_" + el.value;
    itemScale.classList.add("circuit_item");
    if (el.isPalier) {
      itemScale.classList.add("palier");
    }
    if (el.value === current.value) {
      itemScale.classList.add("active");
    }
    itemScale.textContent = el.value.toLocaleString("fr-FR");
    blocCircuit.appendChild(itemScale);
  });
}

window.onload = init();
