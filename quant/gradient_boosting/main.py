import json
import sys


def main() -> None:
    for _ in sys.stdin:
        print(json.dumps({"message": "hi from gradient_boosting"}), flush=True)


if __name__ == "__main__":
    main()
