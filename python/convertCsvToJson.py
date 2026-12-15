from sys import argv

file = argv[1] if len(argv) == 2 else "../data/questions_avec_explications.csv"


def csvLineToJson(line: str):
    params = line.split("|")
    try:
        [question, level, p1, p2, p3, p4, value, explain] = params
        return f'{{"question": "{question}", "level": {level},"p1": "{p1}", "p2": "{p2}", "p3": "{p3}", "p4": "{p4}", "value": "{value}", "explain": "{explain}"}}'
    except:
        print(line)


def readCsv():
    with open(file, "r", encoding="utf-8") as fluxR:
        lines = list(map(lambda l: l[:-1].replace('"', '\\"'), fluxR.readlines()[1:]))
        lines = filter(lambda l: l != "" and len(l) > 0, lines)
    return "[" + (",".join([csvLineToJson(x) for x in lines])) + "]"


formattedLines = readCsv()
with open("../data/questions.json", "w", encoding="utf-8") as fluxW:
    fluxW.write(formattedLines)

print("recopie done")
