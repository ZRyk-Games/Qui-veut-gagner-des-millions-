from sys import argv

file = argv[1] if len(argv) >= 2 else "../data/questions_avec_explications.csv"
pout = argv[2] if len(argv) == 3 else "questions"
outfile = f"../data/{pout}.json"


def csvLineToJson(line: str, indexes: list[int]):
    params = line.split("|")
    try:
        subarray = []
        for i in indexes:
            subarray.append(params[indexes[i]])
        [question, level, p1, p2, p3, p4, value, explain] = subarray
        return f'\t{{"question": "{question}", "level": {level},"p1": "{p1}", "p2": "{p2}", "p3": "{p3}", "p4": "{p4}", "value": "{value}", "explain": "{explain}"}}'
    except:
        print(line)


def readCsv():
    with open(file, "r", encoding="utf-8") as fluxR:
        lines = list(map(lambda l: l[:-1].replace('"', '\\"'), fluxR.readlines()))
        header = lines[0].replace("\ufeff", "").split("|")
        lines = filter(lambda l: l != "" and len(l) > 0, lines[1:])
    indexes = [
        header.index(i)
        for i in ["question", "level", "p1", "p2", "p3", "p4", "value", "explain"]
    ]
    return ",\n".join([csvLineToJson(x, indexes) for x in lines])


formattedLines = ["["]
formattedLines.append(readCsv())
formattedLines.append("]")
with open(outfile, "w", encoding="utf-8") as fluxW:
    for line in formattedLines:
        fluxW.write(f"{line}\n")

print("\033[31m> recopie done\033[0m")
