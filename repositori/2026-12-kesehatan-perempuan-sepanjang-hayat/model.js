// Browser version of expected() in R/07_simulation.R. Same yearly rules, same inputs. Tested against R in web/test_model.js.
function runModel(d, v, scr, access) {
  const p = d.p, AG = 91, J = [], now = [1, 1, 0, 0], neu = [1, 0, 1, 0], a = d.screened, b = scr;
  const g = [Math.min(a, b), Math.max(a - b, 0), Math.max(b - a, 0), 1 - Math.max(a, b)], pv = v * p.vaccine_efficacy;
  for (let pr = 0; pr < 2; pr++) for (let k = 0; k < 4; k++) J.push({ now: now[k], neu: neu[k], pr, w: g[k] * (pr ? pv : 1 - pv) });
  const f = access * p.fatality_treated + (1 - access) * p.fatality_untreated, T = [.35, .25, .20, .12, .08], cd = []; let cum = 0;
  for (const t of T) { cd.push(t * f / (1 - f * cum)); cum += t; }
  const lastYear = .25 * p.dw_last + .75 * p.dw_first, plan = [].concat(d.plan.ages); let cancers = 0, deaths = 0, hy = 0, cost = v * (p.cost_vaccine || 0);
  for (const j of J) { if (!j.w) continue;
    let S = 1, R = 0, C = [0, 0, 0, 0, 0]; const H = [new Float64Array(8), new Float64Array(8)], P = [new Float64Array(50), new Float64Array(50)];
    const sum = m => { let s = 0; for (const r of m) for (const x of r) s += x; return s; }, mul = (m, x) => { for (const r of m) for (let i = 0; i < r.length; i++) r[i] *= x; };
    for (let t = 0; t < AG; t++) { const age = 9 + t, dc = Math.pow(1.03, -t);
      if (j.now && plan.includes(age)) { const x = d.plan.sens * p.followup * d.plan.cure; S += sum(P) * x; mul(P, 1 - x); }
      if (j.neu && scr > 0 && (age === 35 || age === 45)) { const h = sum(H), q = sum(P), tr = (h + q) * p.hpv_test_sens * p.followup, x = p.hpv_test_sens * p.followup;
        cost += dc * j.w * ((S + h + q) * (p.cost_test || 0) + tr * (p.cost_ablation || 0));
        S += h * x * p.clear_after_treat + q * x * p.ablation; mul(H, 1 - x * p.clear_after_treat); mul(P, 1 - x * p.ablation); }
      const live = 1 - d.die[t], alive = S + R + sum(H) + sum(P) + C.reduce((s, x) => s + x, 0);
      S *= live; R *= live; mul(H, live); mul(P, live); let nd = 0; const C2 = C.map((x, i) => { x *= live; const k = x * cd[i]; nd += k; return x - k; });
      let newC = 0, cleared = 0, reg = 0; const toP = [0, 0];
      for (let i = 0; i < 2; i++) { const st = new Float64Array(8);
        for (let y = 0; y < 8; y++) { const up = H[i][y] * d.prog[i][y], s = H[i][y] - up, c = s * d.clear[y]; toP[i] += up; cleared += c; st[y] = s - c; }
        for (let y = 7; y > 0; y--) H[i][y] = st[y - 1]; H[i][7] += st[7]; H[i][0] = 0;
        const kp = new Float64Array(50); for (let y = 0; y < 50; y++) { const c = P[i][y] * d.cancer[i][y], k = P[i][y] - c, r = k * d.regress; newC += c; reg += r; kp[y] = k - r; }
        for (let y = 49; y > 0; y--) P[i][y] = kp[y - 1]; P[i][49] += kp[49]; P[i][0] = toP[i]; }
      const i1 = d.inf1[t] * (1 - j.pr), i2 = d.inf2[t] * (1 - i1); H[0][0] = S * i1; H[1][0] = S * i2; S = S * (1 - i1 - i2) + cleared + reg;
      R += C2[4]; C = [newC, C2[0], C2[1], C2[2], C2[3]];
      const loss = C[0] * p.dw_first + (C[1] + C[2] + C[3] + C[4]) * p.dw_later + nd * lastYear / 2;
      cancers += j.w * newC; deaths += j.w * nd; hy += dc * j.w * (alive * live - nd / 2 - loss); cost += dc * j.w * newC * access * (p.cost_cancer || 0); } }
  return { cancers, deaths, hy, cost };
}
