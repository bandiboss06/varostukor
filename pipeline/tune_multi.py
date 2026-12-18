"""Tune weights on several cities at once, then check cities held out of tuning.

Usage: python tune_multi.py train=london,paris,rome test=berlin,barcelona [iters] [seed]
Prints train/test scores for the current DEFAULT_WEIGHTS and for the best weights found.
A new weight set is only worth adopting if the held-out cities improve too.
"""
import random
import sys

from eval import evaluate
from similarity import DEFAULT_WEIGHTS, load
from tune import GRID, score


def mean_score(w, home, cities):
    rs = [evaluate(w, home, t, city=c) for c, t in cities.items()]
    return sum(score(r) for r in rs) / len(rs), rs


def main():
    args = dict(a.split("=") for a in sys.argv[1:] if "=" in a)
    rest = [a for a in sys.argv[1:] if "=" not in a]
    iters = int(rest[0]) if rest else 300
    seed = int(rest[1]) if len(rest) > 1 else 1
    home = load("budapest")
    train = {c: load(c) for c in args["train"].split(",")}
    test = {c: load(c) for c in args["test"].split(",")}
    base = dict(DEFAULT_WEIGHTS)
    best_w, (best, _) = base, mean_score(base, home, train)
    print(f"baseline train {best:.3f}  test {mean_score(base, home, test)[0]:.3f}")
    rnd = random.Random(seed)
    for _ in range(iters):
        w = dict(best_w)
        for k in rnd.sample(list(GRID), 3):
            w[k] = rnd.choice(GRID[k])
        s, _ = mean_score(w, home, train)
        if s > best + 1e-9:
            best_w, best = w, s
    t, rs = mean_score(best_w, home, test)
    print(f"best     train {best:.3f}  test {t:.3f}")
    print("weights", {k: best_w[k] for k in GRID if k in best_w})


if __name__ == "__main__":
    main()
