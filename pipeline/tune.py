"""Small random search over matching weights, scored with eval.py.

Only a handful of knobs are tuned, on a coarse grid, to avoid fitting the
16 hand-written test cases too closely.

Usage: python tune.py [iterations]
"""
import random
import sys

from eval import evaluate
from similarity import DEFAULT_WEIGHTS, load

GRID = {
    "intensity": [0.5, 1, 1.5, 2, 3],
    "green": [1, 1.5, 2.5, 4],
    "water": [0.3, 0.7, 1, 1.5],
    "landmark": [0.5, 1, 2],
    "history": [0.5, 1, 2],
    "hotel": [0.25, 0.5, 1],
    "fashion": [0.5, 1],
    "daily": [0.25, 0.5, 1],
    "family": [0.25, 0.5, 1],
    "_ctx": [0.5, 1, 1.5, 2],
}


def score(r):
    return r["mrr@5"] + 0.5 * r["hit@3"]


def main(iters=400, seed=1):
    home, target = load("budapest"), load("london")
    base = dict(DEFAULT_WEIGHTS)
    best_w, best = base, evaluate(base, home, target)
    print("baseline", {k: round(v, 3) for k, v in best.items()})
    rnd = random.Random(seed)
    for _ in range(iters):
        w = dict(best_w)
        for k in rnd.sample(list(GRID), 3):  # mutate a few knobs at a time
            w[k] = rnd.choice(GRID[k])
        r = evaluate(w, home, target)
        if score(r) > score(best) + 1e-9:
            best_w, best = w, r
            print({k: round(v, 3) for k, v in r.items()}, {k: w[k] for k in GRID if k in w})
    print("\nBEST", {k: round(v, 3) for k, v in best.items()})
    print("weights", best_w)


if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 400)
