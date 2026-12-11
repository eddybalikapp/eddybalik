"""Dixon-Coles futbol skor modeli (zaman ağırlıklı).

Her takım için hücum ve savunma gücü, ev sahibi avantajı ve düşük skor
düzeltmesi (rho) maksimum olabilirlik ile tahmin edilir.
"""
from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np
from scipy.optimize import minimize
from scipy.stats import poisson

MAX_GOALS = 10


@dataclass
class FittedModel:
    teams: list[str]
    attack: dict[str, float]
    defence: dict[str, float]
    home_adv: float
    rho: float

    def expected_goals(self, home: str, away: str) -> tuple[float, float]:
        a_h = self.attack.get(home, self._weak_attack())
        d_h = self.defence.get(home, self._weak_defence())
        a_a = self.attack.get(away, self._weak_attack())
        d_a = self.defence.get(away, self._weak_defence())
        lam = math.exp(a_h + d_a + self.home_adv)
        mu = math.exp(a_a + d_h)
        return lam, mu

    # Veride olmayan (yeni yükselen) takımlar için ligin alt çeyreği
    def _weak_attack(self) -> float:
        return float(np.percentile(list(self.attack.values()), 25))

    def _weak_defence(self) -> float:
        return float(np.percentile(list(self.defence.values()), 75))

    def score_matrix(self, home: str, away: str) -> np.ndarray:
        lam, mu = self.expected_goals(home, away)
        g = np.arange(MAX_GOALS + 1)
        m = np.outer(poisson.pmf(g, lam), poisson.pmf(g, mu))
        r = self.rho
        m[0, 0] *= max(1 - lam * mu * r, 1e-6)
        m[0, 1] *= max(1 + lam * r, 1e-6)
        m[1, 0] *= max(1 + mu * r, 1e-6)
        m[1, 1] *= max(1 - r, 1e-6)
        return m / m.sum()


def fit(home_idx, away_idx, hg, ag, weights, teams: list[str]) -> FittedModel:
    n = len(teams)
    home_idx = np.asarray(home_idx)
    away_idx = np.asarray(away_idx)
    hg = np.asarray(hg, dtype=float)
    ag = np.asarray(ag, dtype=float)
    w = np.asarray(weights, dtype=float)

    low00 = (hg == 0) & (ag == 0)
    low01 = (hg == 0) & (ag == 1)
    low10 = (hg == 1) & (ag == 0)
    low11 = (hg == 1) & (ag == 1)
    lg_h = np.array([math.lgamma(x + 1) for x in hg])
    lg_a = np.array([math.lgamma(x + 1) for x in ag])

    def unpack(p):
        att = p[:n] - p[:n].mean()
        dfn = p[n:2 * n] - p[n:2 * n].mean()
        return att, dfn, p[2 * n], p[2 * n + 1]

    def nll(p):
        att, dfn, home, rho = unpack(p)
        lam = np.exp(att[home_idx] + dfn[away_idx] + home)
        mu = np.exp(att[away_idx] + dfn[home_idx])
        ll = (hg * np.log(lam) - lam - lg_h) + (ag * np.log(mu) - mu - lg_a)
        tau = np.ones_like(lam)
        tau = np.where(low00, 1 - lam * mu * rho, tau)
        tau = np.where(low01, 1 + lam * rho, tau)
        tau = np.where(low10, 1 + mu * rho, tau)
        tau = np.where(low11, 1 - rho, tau)
        ll = ll + np.log(np.clip(tau, 1e-10, None))
        # Hafif düzenleme: az maçı olan takımların değerleri uçmasın
        # Takımları lig ortalamasına doğru çeker; az maçı olanlarda aşırı değerleri önler
        reg = 2.0 * (np.sum(att ** 2) + np.sum(dfn ** 2))
        return -np.sum(w * ll) + reg

    x0 = np.concatenate([np.zeros(n), np.zeros(n), [0.25, -0.05]])
    bounds = [(-3, 3)] * (2 * n) + [(-1, 1), (-0.2, 0.2)]
    res = minimize(nll, x0, method="L-BFGS-B", bounds=bounds,
                   options={"maxiter": 3000, "ftol": 1e-12, "gtol": 1e-7})
    att, dfn, home, rho = unpack(res.x)
    print(f"  model: {res.message} ({res.nit} adım)")
    return FittedModel(
        teams=teams,
        attack={t: float(att[i]) for i, t in enumerate(teams)},
        defence={t: float(dfn[i]) for i, t in enumerate(teams)},
        home_adv=float(home),
        rho=float(rho),
    )


def markets(m: np.ndarray) -> dict:
    """Skor matrisinden tüm tahmin oranlarını çıkarır."""
    home = float(np.tril(m, -1).sum())
    draw = float(np.trace(m))
    away = float(np.triu(m, 1).sum())
    g = np.arange(m.shape[0])
    total = g[:, None] + g[None, :]
    over = {k: float(m[total > k].sum()) for k in (1, 2, 3)}
    btts = float(m[1:, 1:].sum())
    flat = [((i, j), float(m[i, j])) for i in range(m.shape[0]) for j in range(m.shape[1])]
    flat.sort(key=lambda x: -x[1])
    top = [{"score": f"{i}-{j}", "p": round(p, 4)} for (i, j), p in flat[:5]]
    return {
        "pHome": round(home, 4), "pDraw": round(draw, 4), "pAway": round(away, 4),
        "over15": round(over[1], 4), "over25": round(over[2], 4), "over35": round(over[3], 4),
        "btts": round(btts, 4),
        "topScores": top,
    }
