from sys import argv


class Doublons:
    def __init__(self, question: str, reponse: str, montant: int, index: int):
        self.question = question
        self.reponse = reponse
        self.montant = montant
        self.index = index

    def __repr__(self):
        return f"[Ligne {self.index} - \033[32m{self.montant} €\033[0m] : {self.question} | {self.reponse}"


def analyse(file):
    dicoWords: dict[str, list[Doublons]] = dict()

    with open(file, "r", encoding="utf-8") as fluxW:
        lines = fluxW.read().splitlines()
        for i, line in enumerate(lines):
            if i == 0:
                continue
            # Analyse de chaque ligne pour trouver les doublons
            dataLine = line.split("|")
            question = dataLine[0]
            reponse = dataLine[6]
            responses = "ABCD"
            montant = dataLine[1]

            index = responses.index(reponse)
            realReponse = dataLine[2 + index]

            # On filtre les lignes qui topent la même réponse
            if realReponse in dicoWords:
                dicoWords[realReponse].append(
                    Doublons(question, realReponse, montant, i + 1)
                )
            else:
                dicoWords[realReponse] = [
                    Doublons(question, realReponse, montant, i + 1)
                ]

    for resp in dicoWords:
        if len(dicoWords[resp]) > 1:
            dubbles = dicoWords[resp]
            print("\033[31m", resp, " :\033[0m")
            for dub in dubbles:
                print("\t", dub)


file = argv[1] if len(argv) == 2 else "../data/questions_avec_explications.csv"
print(f"Analyse du fichier \033[1;34m{file}\033[0m ...")
analyse(file)
