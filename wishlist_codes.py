import json

from encryption import normalize

# prints the CODES script property for apps-script/Code.gs:
# each person's edit code is the last four characters of their reveal code
if __name__ == "__main__":
    codes = {}
    with open("codes.txt") as file:
        for line in file:
            if ":" in line:
                name, code = line.split(":", 1)
                codes[name.strip()] = normalize(code.strip())[-4:]

    print(json.dumps(codes))
