/* Interactive figures for the report on women's health across the life course.
   All values come from data.js, which is written by the R project (see files/womens-health-life-course.zip). */
(function () {
  "use strict";
  const C = window.CharisCharts, D = window.WH; if (!C || !D) return;
  const en = () => document.documentElement.lang === "en", tr = (id, e) => (en() ? e : id), T = C.T;
  const nf = (v, d) => new Intl.NumberFormat(en() ? "en-GB" : "id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).format(v).replace("-", "\u2212");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TEAL = "#0E5A55", LIGHT = "#8FBAB4", ORANGE = "#E8833A", GREY = "#7D8A87", INK = "#142826", RULE = "#E1E8E6";
  const tipEl = () => document.querySelector(".ifig-tip");
  const tip = (e, h) => { const t = tipEl(); if (!t) return; t.innerHTML = h; t.style.opacity = 1; let x = e.clientX + 14, y = e.clientY + 14; if (x + t.offsetWidth > innerWidth - 8) x = Math.max(8, e.clientX - t.offsetWidth - 14); if (y + t.offsetHeight > innerHeight - 8) y = e.clientY - t.offsetHeight - 14; t.style.left = x + "px"; t.style.top = y + "px"; };
  const untip = () => { const t = tipEl(); if (t) t.style.opacity = 0; };
  const bind = (el, sel) => el.querySelectorAll(sel).forEach(n => { const h = () => n.dataset.t; n.addEventListener("mousemove", e => tip(e, h())); n.addEventListener("mouseleave", untip); n.addEventListener("click", e => tip(e, h()));
    n.addEventListener("focus", () => { const r = n.getBoundingClientRect(); tip({ clientX: r.right, clientY: r.top }, h()); }); n.addEventListener("blur", untip); });
  const width = el => Math.max(280, el.clientWidth || el.parentNode.clientWidth || 640);
  const wrap = (t, max) => { const o = [""]; String(t).split(" ").forEach(w => { const l = o[o.length - 1]; if (l && (l + " " + w).length > max) o.push(w); else o[o.length - 1] = (l + " " + w).trim(); }); return o; };
  const label = (t, x, y, px) => { const l = wrap(t, Math.max(8, Math.floor(px / 6.6))); return l.map((s, k) => `<text x="${x}" y="${y + (k - (l.length - 1) / 2) * 14}" text-anchor="end" class="b">${esc(s)}</text>`).join(""); };
  window.WHUI = { en, tr, nf, esc, tip, untip, bind, width, label, wrap, C: { TEAL, LIGHT, ORANGE, GREY, INK, RULE } };
  const setup = (key, views, draw0) => document.querySelectorAll(`[data-fig="${key}"]`).forEach(el => { let view = views ? views[0].v : null; const draw = e => draw0(e, view); C.mount(el, draw);
    const ctl = el.closest(".ifig").querySelector("[data-ctl]"); if (ctl && views) { const t = () => C.toggles(ctl, views, view, v => { view = v; draw(el); }); t(); document.addEventListener("charis:lang", t); } });
  const legend = a => '<div class="ifig-legend">' + a.map(([c, t]) => `<span><i class="box" style="background:${c}"></i>${esc(t)}</span>`).join("") + "</div>";
  const SET = D.settings.map(s => ({ v: s.key, label: { id: s.id, en: s.en } }));

  /* change in annual deaths by component */
  setup("deaths", [{ v: "income", label: { id: "Kelompok pendapatan", en: "Income group" } }, { v: "cause", label: { id: "Penyebab kematian", en: "Cause of death" } }], (el, v) => {
    const rows = D.decomp[v], W = width(el), L = Math.min(200, W * .36), rh = 44, H = rows.length * rh + 34, lo = Math.min(...rows.map(r => Math.min(0, r.growth) + Math.min(0, r.ageing) + Math.min(0, r.risk))), hi = Math.max(...rows.map(r => Math.max(0, r.growth) + Math.max(0, r.ageing) + Math.max(0, r.risk)));
    const X = x => L + 8 + (x - lo) / (hi - lo) * (W - L - 24), K = [["growth", "#B9C4C1", tr("Pertambahan penduduk", "Population growth")], ["ageing", LIGHT, tr("Penuaan penduduk", "Population ageing")], ["risk", TEAL, tr("Perubahan risiko kematian", "Change in death rates")]];
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr("Penyebab berubahnya jumlah kematian per tahun", "Components of the change in annual deaths"))}">`;
    for (let g = Math.ceil(lo / 4) * 4; g <= hi; g += 4) s += `<line x1="${X(g)}" x2="${X(g)}" y1="0" y2="${H - 28}" stroke="${g ? RULE : INK}"/><text x="${X(g)}" y="${H - 12}" text-anchor="middle">${nf(g)}</text>`;
    rows.forEach((r, i) => { const y = i * rh + 8; let p = 0, n = 0; s += label(tr(r.id, r.en), L, y + 18, L); K.forEach(([k, c, t]) => { const x = r[k], a = x >= 0 ? p : n + x; if (x >= 0) p += x; else n += x; s += `<rect class="m" tabindex="0" x="${X(a)}" y="${y}" width="${Math.max(0, X(a + Math.abs(x)) - X(a) - 1)}" height="26" fill="${c}" data-t="<b>${esc(tr(r.id, r.en))}</b><br>${t}: ${x > 0 ? "+" : ""}${nf(x, 2)} ${tr("juta", "million")}"/>`; });
      const q = X(r.growth + r.ageing + r.risk); s += `<path d="M${q} ${y + 5}l8 8l-8 8l-8-8z" fill="#fff" stroke="${INK}" stroke-width="1.8" class="m" data-t="<b>${esc(tr(r.id, r.en))}</b><br>${tr("Hasil akhir", "Net change")}: ${r.growth + r.ageing + r.risk > 0 ? "+" : ""}${nf(r.growth + r.ageing + r.risk, 2)} ${tr("juta", "million")}"/>`; });
    el.innerHTML = s + "</svg>" + legend(K.map(k => [k[1], k[2]])); bind(el, ".m"); });

  /* extra years in poor health, by age and reason */
  setup("comp", SET, (el, v) => { const rows = D.comp[v], W = width(el), L = 128, X = x => L + x / 1.75 * (W - L - 56), h = 42; let s = `<svg viewBox="0 0 ${W} ${rows.length * h}" role="img" aria-label="${esc(tr("Lama sakit perempuan dibandingkan laki-laki menurut usia", "Extra years in poor health by age"))}">`;
    const K = [[LIGHT, tr("Umur lebih panjang", "Longer life")], [TEAL, tr("Lebih banyak disabilitas", "Higher disability rates")]];
    rows.forEach((r, i) => { const y = i * h + 6, t = tr(r.id, r.en); s += `<text x="${L - 10}" y="${y + 18}" text-anchor="end" class="b">${t}</text>`; let a = L; [r.longer, r.rates].forEach((x, k) => { const w = X(Math.max(0, x)) - L; s += `<rect class="m" tabindex="0" x="${a}" y="${y}" width="${Math.max(0, w - 1.5)}" height="26" fill="${K[k][0]}" data-t="<b>${t}</b><br>${K[k][1]}: ${nf(x, 2)} ${tr("tahun", "years")}"/>`; a += w; }); s += `<text class="val" x="${a + 7}" y="${y + 18}">${nf(r.longer + r.rates, 2)}</text>`; });
    const q = D.settings.find(z => z.key === v), a = rows.reduce((t, r) => t + r.longer, 0), b = rows.reduce((t, r) => t + r.rates, 0);
    el.innerHTML = s + "</svg>" + legend(K) + `<p class="table-note">${tr(`${q.id}: perempuan hidup ${nf(q.pw, 1)} tahun dalam kondisi sakit, laki-laki ${nf(q.pm, 1)} tahun. Dari selisihnya, ${nf(a, 1)} tahun terjadi karena umur lebih panjang dan ${nf(b, 1)} tahun karena lebih banyak disabilitas.`, `${q.en}: women spend ${nf(q.pw, 1)} years in poor health and men ${nf(q.pm, 1)}. Longer life explains ${nf(a, 1)} years of the difference and higher disability rates ${nf(b, 1)}.`)}</p>`; bind(el, ".m"); });

  /* ages 15 to 49: disability rate by cause */
  setup("causes", null, el => { const rows = D.causes1549, W = width(el), L = Math.min(210, W * .4), X = x => L + 10 + x / 33 * (W - L - 30), h = 40, H = rows.length * h + 40; let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr("Angka disabilitas usia 15 sampai 49 tahun menurut penyebab", "Disability rate at ages 15 to 49 years by cause"))}">`;
    for (const g of [0, 10, 20, 30]) s += `<line x1="${X(g)}" x2="${X(g)}" y1="0" y2="${H - 34}" stroke="${RULE}"/><text x="${X(g)}" y="${H - 18}" text-anchor="middle">${g}</text>`;
    s += `<text x="${(X(0) + X(33)) / 2}" y="${H - 2}" text-anchor="middle">${tr("YLD per 1.000 penduduk", "YLDs per 1,000 population")}</text>`;
    rows.forEach((r, i) => { const y = i * h + 18, t = tr(r.id, r.en), h2 = `<b>${esc(t)}</b><br>${tr("Perempuan", "Women")}: ${nf(r.w, 1)}<br>${tr("Laki-laki", "Men")}: ${nf(r.m, 1)}<br>${tr("Bagian dari selisih", "Share of the difference")}: ${nf(r.share)}%`; s += label(t, L, y + 4, L) + `<g class="m" tabindex="0" data-t="${h2.replace(/"/g, "&quot;")}"><rect x="${L}" y="${y - 16}" width="${W - L}" height="32" fill="transparent"/><line x1="${X(r.m)}" x2="${X(r.w)}" y1="${y}" y2="${y}" stroke="${LIGHT}" stroke-width="6"/><circle cx="${X(r.m)}" cy="${y}" r="6.5" fill="${GREY}"/><path d="M${X(r.w)} ${y - 9}l8.5 15h-17z" fill="${TEAL}"/></g>`; });
    el.innerHTML = s + "</svg>" + legend([[TEAL, tr("Perempuan (segitiga)", "Women (triangle)")], [GREY, tr("Laki-laki (lingkaran)", "Men (circle)")]]); bind(el, ".m"); });

  /* maternal mortality and partner violence by WHO region */
  const RC = { AFR: "#B4431F", EMR: "#9A5F0F", SEAR: "#0E5A55", AMR: "#4A6FA5", WPR: "#5F6E1F", EUR: "#7D8A87", GLOBAL: "#142826" };
  setup("region", [{ v: "mmr", label: { id: "Kematian ibu", en: "Maternal mortality" } }, { v: "ipv", label: { id: "Kekerasan oleh pasangan", en: "Partner violence" } }], (el, v) => {
    if (v === "mmr") { C.line(el, { height: 330, aria: { id: "Rasio kematian ibu menurut kawasan WHO", en: "Maternal mortality ratio by WHO region" }, series: D.regions.map(r => ({ name: { id: r.id, en: r.en }, color: RC[r.key], width: r.key === "GLOBAL" ? 3.4 : 2.2, dash: r.key === "GLOBAL" ? "7 4" : "", data: r.mmr })), tipFmt: x => nf(x) });
      el.querySelectorAll("svg text").forEach(t => { if (/^20\d\d$/.test(t.textContent) && +t.textContent % 5) t.remove(); });
      el.insertAdjacentHTML("beforeend", legend(D.regions.map(r => [RC[r.key], tr(r.id, r.en) + " " + nf(r.mmr[r.mmr.length - 1][1])])) + `<p class="table-note">${tr("Kematian per 100.000 kelahiran hidup. Angka di samping nama kawasan adalah data 2023.", "Deaths per 100,000 live births. Figures in the legend are for 2023.")}</p>`); }
    else { C.hbar(el, { aria: { id: "Perempuan yang pernah mengalami kekerasan oleh pasangan", en: "Prevalence of partner violence" }, labelW: 190, max: 40, fmt: x => nf(x, 1) + "%", axisFmt: x => nf(x) + "%", items: D.regions.slice().sort((a, b) => b.ipv[0] - a.ipv[0]).map(r => ({ label: { id: r.id, en: r.en }, value: r.ipv[0], color: RC[r.key], bold: r.key === "GLOBAL", tip: { id: `${nf(r.ipv[0], 1)}% (UI 95% ${nf(r.ipv[1], 1)} sampai ${nf(r.ipv[2], 1)})`, en: `${nf(r.ipv[0], 1)}% (95% UI ${nf(r.ipv[1], 1)} to ${nf(r.ipv[2], 1)})` } })) });
      el.insertAdjacentHTML("beforeend", `<p class="table-note">${tr("Persentase perempuan berusia 15 tahun ke atas yang pernah mengalami kekerasan fisik atau seksual oleh pasangan, di antara yang pernah memiliki pasangan, 2023.", "Ever-partnered women aged 15 years and older ever subjected to physical or sexual violence by a partner, 2023.")}</p>`); } });

  /* model compared with WHO estimates */
  setup("fit", SET.slice(1), (el, v) => { const rows = D.fit[v], W = width(el), H = 270, m = { l: 48, b: 40, t: 14 }, mx = Math.max(...rows.flatMap(r => [r.who, r.sim])) * 1.12, bw = (W - m.l) / rows.length, Y = x => H - m.b - x / mx * (H - m.b - m.t); let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr("Kematian akibat kanker serviks menurut usia", "Cervical cancer deaths by age"))}">`; const st = mx > 25 ? 10 : mx > 9 ? 4 : 2;
    for (let g = 0; g < mx; g += st) s += `<line x1="${m.l}" x2="${W}" y1="${Y(g)}" y2="${Y(g)}" stroke="${RULE}"/><text x="${m.l - 7}" y="${Y(g) + 4}" text-anchor="end">${g}</text>`;
    rows.forEach((r, i) => { const x = m.l + i * bw + bw * .16, w = bw * .34, a = r.age.replace("-", tr(" sampai ", " to ")); [["who", "#B9C4C1", tr("Estimasi WHO", "WHO estimate")], ["sim", TEAL, tr("Simulasi", "Simulation")]].forEach(([k, c, t], j) => { s += `<rect class="m" tabindex="0" x="${x + j * w}" y="${Y(r[k])}" width="${w - 2}" height="${H - m.b - Y(r[k])}" fill="${c}" data-t="<b>${a} ${tr("tahun", "years")}</b><br>${t}: ${nf(r[k] * 1000)}"/>`; }); s += `<text x="${x + w}" y="${H - m.b + 17}" text-anchor="middle">${W < 480 ? r.age.replace("-", "\u2013") : a}</text>`; });
    el.innerHTML = s + "</svg>" + legend([["#B9C4C1", tr("Estimasi WHO, 2023", "WHO estimate, 2023")], [TEAL, tr("Simulasi", "Simulation")]]) + `<p class="table-note">${tr("Jumlah kematian per tahun (ribu) di setiap kelompok usia.", "Deaths per year (thousands) by age group.")}</p>`; bind(el, ".m"); });
})();
