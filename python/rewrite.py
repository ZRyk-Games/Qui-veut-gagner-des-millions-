from sys import argv

params = argv[1:]
try:
    [file, enièmeColumn] = params
    enièmeColumn = int(enièmeColumn)
except:
    file = params[0]
    enièmeColumn = int(input("Colonne à supprimer : "))


def rewrite(col: int, file: str):
    result = []
    with open(file, "r", encoding="utf-8") as flux:
        lines = flux.read().splitlines()
        for i, line in enumerate(lines):
            cols = line.split("|")
            res = cols[:col]
            res.extend(cols[col + 1 :])
            result.append("|".join(res))

    with open(file, "w", encoding="utf-8") as flux:
        for i in result:
            flux.write(i)
            flux.write("\n")


rewrite(enièmeColumn, file)
