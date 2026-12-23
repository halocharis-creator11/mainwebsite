/* This product is open: every "Minta PDF lengkap" button on this page downloads the full PDF directly,
   and the citation follows the page language. Remove this file from index.html to return to the request flow. */
(function () {
  "use strict";
  const PDF = "files/technical-report.pdf", two = (i, e) => `<span data-l="id">${i}</span><span data-l="en" lang="en">${e}</span>`;
  document.querySelectorAll('a[href*="#/request/CHARIS-2026-009"]').forEach(a => { a.href = PDF; a.setAttribute("download", ""); if (a.classList.contains("rp-bar-cta")) a.innerHTML = `<span class="cta-long">${two("Unduh PDF lengkap", "Download full PDF")}</span><span class="cta-short" aria-hidden="true">${two("Unduh PDF", "Get PDF")}</span>`; else a.innerHTML = two("Unduh PDF lengkap (Inggris)", "Download full PDF"); });
  document.querySelectorAll("[data-flip-request]").forEach(x => x.setAttribute("data-flip-request", PDF));
  const note = document.querySelector(".rp-meta .rp-note"); if (note) note.innerHTML = two("Laporan, ringkasan kebijakan, kode R, dan data bisa langsung diunduh tanpa permintaan.", "This product is fully open. The report, policy brief, R code and data can be downloaded directly, with no request.");
  /* flipbook end page: the PDF is open, so no approval text */
  new MutationObserver(() => document.querySelectorAll("a.fb-req").forEach(a => { if (a.dataset.open) return; a.dataset.open = "1"; a.setAttribute("download", ""); a.textContent = document.documentElement.lang === "en" ? "Download full PDF" : "Unduh PDF lengkap"; const p = a.closest(".fb-endp") || a.parentNode; p.querySelectorAll("p, span").forEach(t => { if (/disetujui|approved/.test(t.textContent) && !t.children.length) t.textContent = document.documentElement.lang === "en" ? "The remaining pages are in the full PDF, which is free to download." : "Halaman selanjutnya ada di PDF lengkap, yang bisa langsung diunduh."; }); })).observe(document.body, { childList: true, subtree: true });
  /* citation title in the page language */
  let m = {}; try { m = JSON.parse(document.getElementById("charis-meta").textContent); } catch (e) { return; }
  const box = [...document.querySelectorAll("[data-fmt-box]")], keep = box.map(b => b.textContent);
  const cite = () => box.forEach((b, i) => { b.textContent = document.documentElement.lang !== "en" ? keep[i] : b.dataset.fmtBox === "ris" ? keep[i].replace("TI  - " + m.title_id, "TI  - " + m.title_en).replace("T2  - " + m.title_en, "T2  - " + m.title_id).replace(m.abstract_id, m.abstract_en) : keep[i].replace(m.title_id, m.title_en); });
  cite(); document.addEventListener("charis:lang", cite);
})();
