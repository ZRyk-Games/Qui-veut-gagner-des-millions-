import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Utilitaire pour créer de faux éléments HTML
function createMockElement() {
  const classes = new Set();
  return {
    style: {},
    parentElement: { style: {} },
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
  };
}

let context;
let domElements;
let modalCalls;
let storageData;

beforeEach(() => {
  domElements = {};
  modalCalls = [];
  storageData = {};

  // 1. Préparation de l'environnement global simulé
  context = {
    console,
    // Fonctions d'encodage utilisées par Question
    utf8ToBase64: (str) => Buffer.from(str, "utf8").toString("base64"),
    base64ToUtf8: (b64) => Buffer.from(b64, "base64").toString("utf8"),

    // Paliers du jeu (à adapter selon vos vraies valeurs)
    SCALE: {
      1: { value: 100, isPalier: false },
      2: { value: 1000, isPalier: true },
      3: { value: 1000000, isPalier: true },
    },
    current: { value: 100, isPalier: false },

    // Mocks des services externes
    localStorage: {
      setItem: (key, val) => {
        storageData[key] = val;
      },
      getItem: (key) => storageData[key],
    },
    Mixer: {
      playSuccess: async () => {},
      playError: async () => {},
    },
    modaleMsg: (...args) => {
      modalCalls.push(args);
    },
    window: { location: { reload: () => {} } },
    document: {
      getElementById: (id) => {
        if (!domElements[id]) domElements[id] = createMockElement();
        return domElements[id];
      },
    },
  };

  vm.createContext(context);

  // 2. Chargement du fichier JS natif
  let code = fs.readFileSync(new URL("../question.js", import.meta.url), "utf8");

  // Astuce : en node:vm, "class Question" n'est pas attachée automatiquement à `context`
  // On l'expose explicitement à la fin du script exécuté en mémoire
  code += "\nthis.Question = Question;";
  vm.runInContext(code, context);
});

test("Bonne réponse : passe au palier suivant et met le fond en vert", async () => {
  const q = new context.Question(
    "Capitale ?",
    100,
    "Paris",
    "Lyon",
    "Marseille",
    "Nice",
    "A",
    "C est Paris",
  );
  const divProps = createMockElement();

  await q.eventProposition(
    q.propositions[0],
    q.reponse,
    "C est Paris",
    true,
    divProps,
  );

  // Vérifications
  assert.equal(divProps.parentElement.style.background, "green");
  assert.equal(divProps.style.pointerEvents, "auto");
  assert.equal(context.current.value, 1000); // Est passé au palier 2
  assert.equal(domElements["scale_100"].classList.contains("active"), false);
  assert.equal(domElements["scale_1000"].classList.contains("active"), true);
});

test("Mauvaise réponse : affiche la modale de défaite et sauvegarde le gain", async () => {
  context.current = { value: 1000, isPalier: true }; // Le joueur est au palier 1000 €
  const q = new context.Question(
    "Capitale ?",
    1000,
    "Paris",
    "Lyon",
    "Marseille",
    "Nice",
    "A",
    "Explication",
  );
  const divProps = createMockElement();

  // Simule le clic sur "Lyon" (index 1) alors que la réponse est "Paris" (index 0)
  await q.eventProposition(
    q.propositions[1],
    q.reponse,
    "Explication",
    false,
    divProps,
  );

  assert.equal(divProps.parentElement.style.background, "red");
  assert.equal(storageData["maximum"], "0\u00A0€"); // Aucun palier précédent atteint
  assert.equal(modalCalls.length, 1);
  assert.match(
    modalCalls[0][0],
    /la bonne réponse était "Paris" et non pas "Lyon"/,
  );
  assert.equal(modalCalls[0][1], "Vous avez perdu");
});

test("Dernier palier réussi : affiche la modale de victoire", async () => {
  context.current = { value: 1000000, isPalier: true };
  const q = new context.Question(
    "Question finale",
    1000000,
    "Oui",
    "Non",
    "Peut-être",
    "Jamais",
    "A",
    "Bravo",
  );
  const divProps = createMockElement();

  await q.eventProposition(
    q.propositions[0],
    q.reponse,
    "Bravo",
    true,
    divProps,
  );

  assert.equal(modalCalls.length, 1);
  assert.match(modalCalls[0][0], /Bravo, vous remportez 1.*000.*000 €/);
});
