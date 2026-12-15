from sys import argv


def analyse(file):
    with open(file, "r", encoding="utf-8") as fluxW:
        lines = fluxW.read().splitlines()
        for i, line in enumerate(lines):
            if i == 0:
                continue
            # Analyse de chaque ligne pour trouver les doublons
            dataLine = line.split("|")
            [
                question,
                level,
                niveauPropose,
                p1,
                p2,
                p3,
                p4,
                reponse,
                explain,
                justification,
            ] = dataLine
            responses = "ABCD"
            numeroLigne = i

            if reponse not in responses:
                print(f"value not found : {reponse}")
                exit(f"value not found : {reponse}")
            index = responses.index(reponse)
            realReponse = dataLine[3 + index]
            if level != niveauPropose:
                print(
                    f"{numeroLigne}) {question}\n\t[{p1},{p2},{p3},{p4}] : {realReponse}\n\t{level} => {niveauPropose}"
                )


file = argv[1] if len(argv) == 2 else "../data/questions_avec_explications.csv"
print(f"Analyse du fichier \033[1;34m{file}\033[0m ...")
analyse(file)
print("\033[31m> analyse done\033[0m")
