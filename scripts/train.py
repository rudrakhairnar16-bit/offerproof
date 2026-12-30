import json
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_recall_fscore_support, confusion_matrix

ROOT = Path(__file__).resolve().parent.parent
FIX = ROOT / "tests" / "fixtures" / "cases.json"
OUT = ROOT / "src" / "model" / "weights.json"

def load():
    data = json.loads(FIX.read_text(encoding="utf-8"))
    tune = [d for d in data if d["split"] == "tuning"]
    unseen = [d for d in data if d["split"] == "unseen"]
    return tune, unseen

def main():
    tune, unseen = load()
    Xtr = [d["text"] for d in tune]
    ytr = [1 if d["label"] == "scam" else 0 for d in tune]
    Xte = [d["text"] for d in unseen]
    yte = [1 if d["label"] == "scam" else 0 for d in unseen]

    vec = TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True, lowercase=True, norm="l2")
    Xtrv = vec.fit_transform(Xtr)
    Xtev = vec.transform(Xte)

    clf = LogisticRegression(C=1.0, max_iter=1000, class_weight="balanced")
    clf.fit(Xtrv, ytr)

    pred = clf.predict(Xtev)
    p, r, f1, _ = precision_recall_fscore_support(yte, pred, average="binary", zero_division=0)
    cm = confusion_matrix(yte, pred).tolist()
    fp = int(sum(1 for a, b in zip(yte, pred) if a == 0 and b == 1))

    vocab = {term: int(idx) for term, idx in vec.vocabulary_.items()}
    idf = [float(x) for x in vec.idf_]
    coef = [float(x) for x in clf.coef_[0]]
    intercept = float(clf.intercept_[0])
    payload = {"vocab": vocab, "idf": idf, "coef": coef, "intercept": intercept, "classes": ["genuine", "scam"]}
    OUT.write_text(json.dumps(payload), encoding="utf-8")

    print(json.dumps({
        "train_n": len(tune), "unseen_n": len(unseen),
        "model_precision": round(float(p), 4), "model_recall": round(float(r), 4),
        "model_f1": round(float(f1), 4), "model_false_positives": fp,
        "confusion_matrix": cm, "vocab_size": len(vocab),
    }, indent=2))

if __name__ == "__main__":
    main()