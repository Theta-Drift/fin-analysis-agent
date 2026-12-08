import json
import sys
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

MODEL_ID = "ProsusAI/finbert"


def main() -> None:
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_ID,
        device_map="auto",
    ).eval()

    id2label = model.config.id2label
  
    for line in sys.stdin:
        req = json.loads(line)
        inputs = tokenizer(
            req["text"],
            return_tensors="pt",
            truncation=True,
            max_length=512,
        ).to(model.device)

        with torch.no_grad():
            probs = torch.softmax(model(**inputs).logits[0], dim=-1).tolist()

        print(
            json.dumps({id2label[i]: p for i, p in enumerate(probs)}),
            flush=True,
        )


if __name__ == "__main__":
    main()
