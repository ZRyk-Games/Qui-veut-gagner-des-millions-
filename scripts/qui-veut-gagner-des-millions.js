async function loadQuestions(file = "./data/questions.json") {
  const response = await fetch(file);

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
  const isMobileViewport =
    window.matchMedia("(max-width: 768px)").matches ||
    document.body.offsetHeight > document.body.offsetWidth;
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
  const quizz = Question.start();
  quizz.forEach(({ availableQuestions }, index) => {
    const el = availableQuestions[0];
    const div = el.display();
    if (index > 0) {
      div.classList.add("inactive");
    }
    blocQuestion.appendChild(div);
  });
  const itemScaleTitle = document.createElement("span");
  itemScaleTitle.classList.add("circuit_item_title");
  itemScaleTitle.textContent = "Echelle des gains";
  const blocMontant = document.createElement("div");
  blocMontant.classList.add("circuit_item_montants");
  blocCircuit.appendChild(itemScaleTitle);
  blocCircuit.appendChild(blocMontant);
  if (isMobileViewport) {
    blocMontant.classList.add("mobile");
  }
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
    blocMontant.appendChild(itemScale);
  });

  const blocMax = document.createElement("div");
  blocMax.classList.add("score_max");
  const value = localStorage.getItem("maximum") ?? "0 €";
  blocMax.innerHTML = `<span>Maximum atteint : ${value}</span>`;
  document.body.firstElementChild.appendChild(blocMax);
}

window.onload = async function () {
  await init();
};
