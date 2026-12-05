"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
// Ovoz uchun yozilgan talaffuzni ekranda asl atamaga qaytarish
const EKRAN = [[/Si-Pi-Em/g,"CPM"],[/Ji-Ar-Pi/g,"GRP"],[/Si-Ti-Vi/g,"CTV"],[/Di-O-O-Eych/g,"DOOH"],[/inglizcha rich/g,"inglizcha reach"],[/inglizcha frikvensi/g,"inglizcha frequency"]];
const ekranga = s => EKRAN.reduce((a, [r, t]) => a.replace(r, t), s);

/* ================= Vizual chizuvchilar ================= */
const q = (n, ichki, sinf = "", teg = "div", qoshimcha = "") => `<${teg} class="q ${sinf}" data-q="${n || 0}" ${qoshimcha}>${ichki}</${teg}>`;
const CHIZ = {
  muqova: v => `<div class="v-wrap muqova">
      ${q(0, esc(v.kichik), "", "small")}${q(1, esc(v.katta), "", "h2")}${q(1, esc(v.ost), "", "p")}
      <div class="chiplar">${v.chiplar.map(c => q(c.q, esc(c.t), "chip", "span")).join("")}</div></div>`,
  yol: v => {
    const n = v.kanallar.length, joylar = v.kanallar.map((k, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n; return { x: 50 + Math.cos(a) * 40, y: 44 + Math.sin(a) * 36 };
    });
    return `<div class="v-wrap"><div class="yolv">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">${joylar.map((p, i) => `<line class="q" data-q="${v.kanallar[i].q}" x1="50" y1="44" x2="${p.x}" y2="${p.y}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>
      <div class="markaz">${q(0, `<div>${v.markaz}</div><b>${esc(v.markazNom)}</b>`)}</div>
      ${v.kanallar.map((k, i) => q(k.q, `<div>${k.i}</div><span>${esc(k.t)}</span>`, "kanal", "div", `style="left:${joylar[i].x}%;top:${joylar[i].y}%"`)).join("")}
    </div><div class="teglar">${v.teglar.map(t => q(t.q, esc(t.t), "teg", "span")).join("")}</div>${q(v.yakun.q, esc(v.yakun.t), "yakun-badge")}</div>`;
  },
  kartalar: v => (v.tarif ? q(v.tarif.q, esc(v.tarif.t), "tarif") : "") + `<div class="kartalar ${v.ixcham ? "ixcham" : ""}" style="grid-template-columns:repeat(${Math.min(v.ustun, innerWidth < 640 ? (v.ixcham ? 2 : 1) : v.ustun)},1fr)">
      ${v.kartalar.map(k => q(k.q, `<div class="ik">${k.i}</div><div><b>${esc(k.nom)}</b><span>${esc(k.izoh)}</span></div>`, `karta ${k.urgu ? "urgu" : ""}`)).join("")}</div>`,
  olomon: v => {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const tartib = [...Array(v.jami).keys()].sort(() => r() - .5), korganlar = new Set(tartib.slice(0, v.korgan));
    const sonlar = [1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5];
    let k = 0;
    const nuqtalar = [...Array(v.jami).keys()].map(i => {
      const kor = korganlar.has(i), son = kor ? sonlar[k++] : "";
      return `<i data-korgan="${kor ? 1 : 0}" ${kor && k === 1 ? "data-birinchi" : ""}><em>${son}</em></i>`;
    }).join("");
    return `<div class="v-wrap"><div class="olomon" data-rejim="${v.rejim}">${nuqtalar}</div>
      <div class="yozuvlar">${v.yozuvlar.map(y => q(y.q, esc(y.t), "yozuv")).join("")}</div>
      ${v.shkala ? q(v.shkala.q, `<div class="chiziq"></div><div class="izoh"><span>${esc(v.shkala.chap)}</span><span>${esc(v.shkala.orta)}</span><span>${esc(v.shkala.ong)}</span></div>`, "shkala") : ""}</div>`;
  },
  formula: v => `<div class="v-wrap">${q(1, esc(v.formula), "formula")}${v.qatorlar.map(r => q(r.q, esc(r.t), `fqator ${r.asosiy ? "asosiy" : ""} ${r.ogoh ? "ogoh" : ""}`)).join("")}</div>`,
  savol: v => `<div class="v-wrap"><div class="savol-v">${q(1, esc(v.savol), "", "h3")}
      <div class="vars" data-togri="${v.togri}" data-ochish="${v.ochish}">${v.variantlar.map(t => q(1, esc(t), "var")).join("")}</div>
      ${q(v.ochish, esc(v.izoh), "izoh")}</div></div>`,
  raqamlar: v => `<div class="v-wrap"><div class="raqamlar">${v.raqamlar.map(r => q(r.q,
      `<b ${r.son !== undefined ? `data-son="${r.son}" data-ort="${esc(r.ort)}"` : ""}>${r.son !== undefined ? "0" + esc(r.ort) : esc(r.matnSon)}</b><span>${esc(r.izoh)}</span>`, "raqam")).join("")}</div>
      <p class="manba">${esc(v.manba)}</p></div>`,
  ikki_ustun: v => {
    const ust = u => `<div class="ustun"><h4>${u.i} ${esc(u.nom)}</h4>${u.qatorlar.map(r => q(r.q, esc(r.t), r.ijobiy ? "ha" : "yoq", "p")).join("")}</div>`;
    return `<div class="ikki">${ust(v.chap)}${ust(v.ong)}</div>`;
  },
  grafik: v => {
    const max = Math.max(...v.ustunlar.map(u => u.son));
    return `<div class="v-wrap"><div class="grafik"><div class="ustunlar">${v.ustunlar.map(u =>
      `<div class="ust" data-q="${u.q}" style="--h:${(u.son / max * 88).toFixed(1)}%"><b>${String(u.son).replace(".", ",")}</b><i></i><span>${esc(u.nom)}</span></div>`).join("")}</div>
      <div class="yon">${v.yon.map(y => q(y.q, esc(y.t), "", "p")).join("")}</div></div><p class="manba">${esc(v.manba)}</p></div>`;
  },
  jadval: v => `<table class="jadval"><thead><tr>${v.ustunlar.map(u => `<th>${esc(u)}</th>`).join("")}</tr></thead><tbody>
      ${v.qatorlar.map(r => `<tr class="q" data-q="${r.q}"><td>${esc(r.a)}</td><td>${esc(r.b)}</td></tr>`).join("")}</tbody></table>`,
  bilbord: v => `<div class="bilbord-v"><div class="bilbord"><b>${esc(v.matn)}</b><div class="taymer" data-taymer>3</div></div>
      <div class="qoidalar">${v.qoidalar.map(r => q(r.q, `<i>${r.i}</i><span>${esc(r.t)}</span>`, "qoida")).join("")}</div></div>`,
  keys: v => `<div class="keys-v"><div class="panel"><h4>VAZIYAT</h4>${v.vaziyat.map(r => q(r.q, "• " + esc(r.t), "", "p")).join("")}</div>
      <div class="panel">${q(v.savol.q, "❓ " + esc(v.savol.t), "sv", "p")}${v.javoblar.map(r => q(r.q, esc(r.t), "", "p")).join("")}</div></div>`,
  royxat: v => `<div class="royxat">${v.qatorlar.map((r, i) => q(r.q, `<b>${i + 1}</b><span>${esc(r.t)}</span>`, "", "p")).join("")}</div>`,
  jarayon: v => `<div class="v-wrap"><div class="jarayon">${v.qadamlar.map((s, i) => q(s.q,
      `<b>${i + 1}</b><strong>${esc(s.nom)}</strong><span>${esc(s.misol)}</span>`, "jq")).join('<i class="jo">→</i>')}</div>
      ${v.shovqin ? q(v.shovqin.q, "〰️ " + esc(v.shovqin.t), "shovqin") : ""}${v.aloqa ? q(v.aloqa.q, "↩︎ " + esc(v.aloqa.t), "aloqa") : ""}
      ${v.izoh ? q(v.izoh.q, esc(v.izoh.t), "manba") : ""}</div>`,
  voronka: v => `<div class="v-wrap"><div class="voronka">${v.bosqichlar.map((s, i) => q(s.q,
      `<b>${esc(s.harf)}</b><div><strong>${esc(s.nom)}</strong><span>${esc(s.misol)}</span></div>`, "vq", "div", `style="width:${100 - i * 9}%"`)).join("")}</div>
      ${v.izoh ? q(v.izoh.q, esc(v.izoh.t), "manba") : ""}</div>`,
  ulush: v => `<div class="v-wrap"><div class="ulush">${q(1, v.qismlar.map(p => `<i style="flex:${p.son}"><b>${String(p.son).replace(".", ",")}%</b><span>${esc(p.nom)}</span></i>`).join(""), "ulush-bar")}</div>
      <div class="yon" style="width:100%">${v.yon.map(y => q(y.q, esc(y.t), "", "p")).join("")}</div><p class="manba">${esc(v.manba)}</p></div>`,
  yakun: v => `<div class="v-wrap"><div class="royxat" style="max-width:520px">${v.qatorlar.map((r, i) => q(r.q, `<span>${esc(r.t)}</span>`, "", "p")).join("")}</div>${q(1, esc(v.ost), "yakun-badge")}</div>`
};

/* ================= Holat ================= */
let DARS, VAQT, joriy = 0, korsatilgan = 0, tezlik = 1, ijroda = false;
const TEZLIKLAR = [1, 1.25, 1.5, .85];
const audio = new Audio();
audio.preload = "auto";

function sahnaniChiz(i, avto){
  joriy = i;
  const s = DARS.sahnalar[i];
  $("raqam").textContent = String(i + 1).padStart(2, "0");
  $("snom").textContent = s.sarlavha;
  $("vizual").innerHTML = `<div class="moslash">${CHIZ[s.vizual.tur](s.vizual)}</div>`;
  moslash();
  $("subtitr").textContent = "";
  korsatilgan = -1;
  belgilarniYangila(0);
  document.querySelectorAll(".bolimlar button").forEach((b, k) => b.classList.toggle("faol", k === i));
  document.querySelector(".bolimlar button.faol")?.scrollIntoView({ block:"nearest", inline:"center", behavior:"smooth" });
  yolniYangila();
  audio.src = `ovoz/${s.id}.mp3`;
  audio.playbackRate = tezlik;
  if(avto) audio.play().catch(()=>{});
}

/* Sahna mazmuni vizual maydonga sig'masa, butunligicha kichraytiriladi (yashirin qismlar ham hisobga olinadi) */
function moslash(){
  const quti = $("vizual"), ich = quti.firstElementChild; if(!ich) return;
  ich.style.transform = "none";
  const k = Math.min(1, quti.clientHeight / ich.scrollHeight, quti.clientWidth / ich.scrollWidth);
  ich.style.transform = k < 1 ? `scale(${k.toFixed(3)})` : "none";
}
addEventListener("resize", () => { if(DARS){ const s = DARS.sahnalar[joriy]; if(s.vizual.tur === "kartalar"){ $("vizual").innerHTML = `<div class="moslash">${CHIZ.kartalar(s.vizual)}</div>`; korsatilgan = -1; belgilarniYangila(audio.currentTime); } moslash(); } });
function belgiVaqti(n){ const v = VAQT[DARS.sahnalar[joriy].id]; return n === 0 ? 0 : (v.belgilar[n] ?? 0); }

function belgilarniYangila(t){
  const v = VAQT[DARS.sahnalar[joriy].id];
  let eng = 0;
  for(const [n, vt] of Object.entries(v.belgilar)) if(t >= vt) eng = Math.max(eng, +n);
  if(eng === korsatilgan) return;
  korsatilgan = eng;
  document.querySelectorAll("#vizual [data-q]").forEach(el => {
    const kor = +el.dataset.q <= eng;
    el.classList.toggle("kor", kor);
    if(kor && el.querySelector("[data-son]")) sanash(el.querySelector("[data-son]"));
  });
  // olomon
  const ol = document.querySelector(".olomon");
  if(ol){
    const rejim = ol.dataset.rejim;
    ol.querySelectorAll("i").forEach(nq => nq.classList.toggle("korgan", nq.dataset.korgan === "1" && (rejim === "chastota" || eng >= 1)));
    ol.classList.toggle("sonlar", rejim === "chastota" && eng >= 1);
    const bir = ol.querySelector("[data-birinchi]"); if(bir) bir.classList.toggle("urgu", rejim === "qamrov" && eng >= 3);
  }
  // savol
  const vars = document.querySelector(".vars");
  if(vars){
    const och = eng >= +vars.dataset.ochish;
    [...vars.children].forEach((b, k) => { b.classList.toggle("togri", och && k === +vars.dataset.togri); b.classList.toggle("xira", och && k !== +vars.dataset.togri); });
  }
}

function sanash(el){
  if(el.dataset.sanaldi) return; el.dataset.sanaldi = 1;
  const oxir = +el.dataset.son, ort = el.dataset.ort, bosh = performance.now();
  (function f(t){ const k = Math.min(1, (t - bosh) / 1200); el.textContent = Math.round(oxir * (1 - Math.pow(1 - k, 3))) + ort; if(k < 1) requestAnimationFrame(f); })(bosh);
}

/* Uzun gap subtitrda 1–2 qatorlik bo'laklarga bo'linadi; bo'lak gap ichidagi o'rniga qarab (harf ulushi bo'yicha) almashadi */
function bolaklar(gap, max = 90){
  if(gap.length <= max) return [gap];
  const sozlar = gap.split(" "), natija = [];
  let joriy = "";
  for(const s of sozlar){
    const sinov = joriy ? joriy + " " + s : s;
    if(sinov.length > max && joriy){ natija.push(joriy); joriy = s; }
    else { joriy = sinov; if(/[,;:—]$/.test(s) && joriy.length > max * .55){ natija.push(joriy); joriy = ""; } }
  }
  if(joriy) natija.push(joriy);
  return natija;
}
function subtitrniYangila(t){
  const v = VAQT[DARS.sahnalar[joriy].id], g = v.gaplar;
  let k = -1;
  for(let i = 0; i < g.length; i++) if(t >= g[i][0]) k = i;
  let matn = "";
  if(k >= 0){
    const bosh = g[k][0], oxir = k + 1 < g.length ? g[k + 1][0] : v.davom;
    const qism = bolaklar(ekranga(g[k][1])), jami = qism.reduce((a, s) => a + s.length, 0);
    const ulush = Math.min(.999, Math.max(0, (t - bosh) / Math.max(.1, oxir - bosh)));
    let yig = 0; matn = qism[qism.length - 1];
    for(const s of qism){ yig += s.length; if(ulush < yig / jami){ matn = s; break; } }
  }
  if($("subtitr").textContent !== matn) $("subtitr").textContent = matn;
}

function yolniYangila(){
  const v = VAQT[DARS.sahnalar[joriy].id];
  document.querySelectorAll("#yol i").forEach((el, k) => {
    el.classList.toggle("otgan", k < joriy);
    el.querySelector("b").style.width = k === joriy ? Math.min(100, audio.currentTime / v.davom * 100) + "%" : "";
  });
}

audio.addEventListener("timeupdate", () => { belgilarniYangila(audio.currentTime); subtitrniYangila(audio.currentTime); yolniYangila(); });
audio.addEventListener("play", () => { ijroda = true; $("ijro").textContent = "❚❚"; });
audio.addEventListener("pause", () => { ijroda = false; $("ijro").textContent = "▶"; });
audio.addEventListener("ended", () => { if(joriy < DARS.sahnalar.length - 1) setTimeout(() => sahnaniChiz(joriy + 1, true), 700); else { ijroda = false; $("ijro").textContent = "↺"; } });
// bilbord taymeri
setInterval(() => { const t = document.querySelector("[data-taymer]"); if(t) t.textContent = t.textContent === "1" ? "3" : String(+t.textContent - 1); }, 1000);

$("boshlaTugma").addEventListener("click", () => { $("boshlash").hidden = true; audio.play().catch(()=>{}); });
$("ijro").addEventListener("click", () => {
  $("boshlash").hidden = true;
  if(audio.ended && joriy === DARS.sahnalar.length - 1){ sahnaniChiz(0, true); return; }
  audio.paused ? audio.play().catch(()=>{}) : audio.pause();
});
$("oldingi").addEventListener("click", () => sahnaniChiz(Math.max(0, joriy - 1), ijroda));
$("keyingi").addEventListener("click", () => sahnaniChiz(Math.min(DARS.sahnalar.length - 1, joriy + 1), ijroda));
$("tezlik").addEventListener("click", () => { tezlik = TEZLIKLAR[(TEZLIKLAR.indexOf(tezlik) + 1) % TEZLIKLAR.length]; audio.playbackRate = tezlik; $("tezlik").textContent = String(tezlik).replace(".", ",") + "×"; });
document.addEventListener("keydown", e => {
  if(e.target.tagName === "INPUT") return;
  if(e.code === "Space"){ e.preventDefault(); $("ijro").click(); }
  if(e.code === "ArrowRight") $("keyingi").click();
  if(e.code === "ArrowLeft") $("oldingi").click();
});

/* ================= Pastki bo'limlar (har ma'ruzaning dars.json idan) ================= */
const MARUZALAR = [
  { n:1, t:"Marketing kommunikatsiyasi asoslari. Reklama turlari" },
  { n:2, t:"Media reklama vositalari" },
  { n:3, t:"Sotuvni rag'batlantirish. Shaxsiy savdo" },
  { n:4, t:"PR va psixologik ta'sir" }
];
let ball = 0, javoblangan = 0;

function savollarniChiz(d){
  $("savollarRoyxat").innerHTML = (d.savollar || []).map((q, i) =>
    `<details><summary>${i + 1}. ${esc(q.s)}</summary><div class="ich">${q.javob}</div></details>`).join("");
}

function testniChiz(d){
  const TEST = d.test || [];
  $("testNatija").textContent = `0 / ${TEST.length}`;
  $("testlar").innerHTML = TEST.map((t, i) => `<div class="tsavol"><h3><span>${i + 1}.</span>${esc(t.s)}</h3><div class="tv">${t.v.map((v, k) => `<button type="button" data-i="${i}" data-k="${k}">${esc(v)}</button>`).join("")}</div><p class="tizoh" hidden></p></div>`).join("");
  $("testlar").addEventListener("click", e => {
    const b = e.target.closest("button[data-k]"); if(!b) return;
    const t = TEST[+b.dataset.i], quti = b.closest(".tsavol");
    if(quti.dataset.tugadi) return;
    quti.dataset.tugadi = 1; javoblangan++;
    const togri = +b.dataset.k === t.t;
    if(togri) ball++;
    b.classList.add(togri ? "togri" : "xato");
    quti.querySelectorAll("button")[t.t].classList.add("togri");
    const iz = quti.querySelector(".tizoh"); iz.hidden = false; iz.textContent = (togri ? "✅ To'g'ri. " : "❌ Noto'g'ri. ") + t.iz;
    $("testNatija").textContent = `${ball} / ${TEST.length}` + (javoblangan === TEST.length ? (ball >= Math.ceil(TEST.length * .8) ? " — a'lo, tayyorsiz! 🎉" : " — xato qilganlarini yana ko'rib chiqing") : "");
  });
}

const fmt = n => isFinite(n) ? n.toLocaleString("ru-RU", { maximumFractionDigits: 2 }).replace(/ /g, " ") : "—";
const VOSITALAR = {
  "cpm-grp": {
    nom: "🧮 Kalkulyator", ost: "Oraliqdagi masalalarni shu bilan tekshiring",
    html: `<div class="kalk">
      <div><h3>CPM — ming kontakt narxi</h3>
        <label>Reklama narxi (so'm)<input id="kNarx" type="number" inputmode="numeric" value="12000000"></label>
        <label>Kontaktlar soni<input id="kKontakt" type="number" inputmode="numeric" value="800000"></label>
        <output id="kCPM"></output><small>CPM = Narx ÷ Kontakt × 1000</small></div>
      <div><h3>GRP — umumiy bosim</h3>
        <label>Qamrov (%)<input id="kQamrov" type="number" inputmode="decimal" value="40"></label>
        <label>O'rtacha chastota<input id="kChastota" type="number" inputmode="decimal" value="3"></label>
        <output id="kGRP"></output><small>GRP = Qamrov % × Chastota</small></div></div>`,
    ula(){
      const f = () => {
        const narx = +$("kNarx").value, kont = +$("kKontakt").value, qam = +$("kQamrov").value, ch = +$("kChastota").value;
        $("kCPM").textContent = kont > 0 ? `CPM = ${fmt(narx / kont * 1000)} so'm` : "Kontaktlar sonini kiriting";
        $("kGRP").textContent = `GRP = ${fmt(qam * ch)}`;
      };
      ["kNarx","kKontakt","kQamrov","kChastota"].forEach(id => $(id).addEventListener("input", f)); f();
    }
  },
  "roi": {
    nom: "🧮 ROI kalkulyatori", ost: "Aksiya o'zini oqladimi? Oraliqdagi masalalarni shu bilan tekshiring",
    html: `<div class="kalk">
      <div><h3>ROI — investitsiya qaytimi</h3>
        <label>Qo'shimcha foyda (mln so'm)<input id="rFoyda" type="number" inputmode="decimal" value="30"></label>
        <label>Aksiya xarajati (mln so'm)<input id="rXarajat" type="number" inputmode="decimal" value="12"></label>
        <output id="rNatija"></output><small>ROI = (Qo'shimcha foyda − Xarajat) ÷ Xarajat × 100%</small></div>
      <div><h3>Qanday tushuniladi?</h3><p id="rIzoh" style="font-weight:700"></p>
        <small>Eng ko'p xato: xarajatni ayirmasdan hisoblash — 30 ÷ 12 = 250% emas, (30 − 12) ÷ 12 = 150%.</small></div></div>`,
    ula(){
      const f = () => {
        const foyda = +$("rFoyda").value, x = +$("rXarajat").value;
        if(!(x > 0)){ $("rNatija").textContent = "Xarajatni kiriting"; $("rIzoh").textContent = ""; return; }
        const roi = (foyda - x) / x * 100;
        $("rNatija").textContent = `ROI = (${fmt(foyda)} − ${fmt(x)}) ÷ ${fmt(x)} × 100% = ${fmt(roi)}%`;
        $("rIzoh").textContent = roi > 0 ? `✅ Aksiya o'zini oqladi: sarflangan har 1 so'm ${fmt(roi / 100)} so'm sof foyda keltirdi.` : roi === 0 ? "➖ Aksiya faqat xarajatini qopladi — foyda yo'q." : "❌ Aksiya zarar keltirdi: foyda xarajatni qoplamadi.";
      };
      ["rFoyda","rXarajat"].forEach(id => $(id).addEventListener("input", f)); f();
    }
  },
  "pressreliz": {
    nom: "📰 Press-reliz konstruktori", ost: "Amaliy mashg'ulotda press-reliz yozish so'raladi — shu yerda mashq qiling",
    html: `<div class="kalk">
      <div><h3>Bo'limlarni to'ldiring</h3>
        <label>Sarlavha (yangilik bilan)<input id="pSar" value="Toshkent–Xiva yo'nalishida tezyurar poyezd qatnovi boshlandi"></label>
        <label>Kim? Nima? Qachon? Qayerda? Nega? (lid)<input id="pLid" value="«O'zbekiston temir yo'llari» 1-dekabrdan Toshkent–Xiva tezyurar poyezdini yo'lga qo'ydi — sayohat vaqti 2 baravar qisqaradi"></label>
        <label>Tafsilotlar (raqam, fakt)<input id="pTaf" value="Poyezd haftada 4 marta qatnaydi, yo'l 7 soat davom etadi, chiptalar onlayn sotilmoqda"></label>
        <label>Iqtibos (rahbar so'zi)<input id="pIqt" value="«Endi Xivaning tongini Toshkentdan bir kunda ko'rish mumkin», — dedi kompaniya rahbari"></label>
        <label>Kontaktlar<input id="pKon" value="Matbuot xizmati: +998 71 000 00 00, press@misol.uz"></label></div>
      <div><h3>Natija — teskari piramida</h3><div class="reliz" id="pNatija"></div>
        <small>Tekshiring: lid 5 savolga javob beradimi? Eng muhim gap boshidami?</small></div></div>`,
    ula(){
      const f = () => {
        $("pNatija").innerHTML = `<small>PRESS-RELIZ · Darhol e'lon qilish uchun</small><b>${esc($("pSar").value)}</b><p><strong>${esc($("pLid").value)}</strong></p><p>${esc($("pTaf").value)}</p><p><i>${esc($("pIqt").value)}</i></p><p class="kon">${esc($("pKon").value)}</p>`;
      };
      ["pSar","pLid","pTaf","pIqt","pKon"].forEach(id => $(id).addEventListener("input", f)); f();
    }
  },
  "aida": {
    nom: "✍️ AIDA mashqi", ost: "Turistik reklama matnini o'zingiz tuzing — amaliy mashg'ulotda shu so'raladi",
    html: `<div class="kalk">
      <div><h3>Har bosqichga bitta jumla</h3>
        <label>A — Attention (e'tibor)<input id="aA" value="Registon tongi — birinchi nur gumbazlarda"></label>
        <label>I — Interest (qiziqish)<input id="aI" value="3 kunda 3 shahar: Samarqand, Buxoro, Xiva"></label>
        <label>D — Desire (xohish)<input id="aD" value="Palov, ipak, hunarmandlar ustaxonalari"></label>
        <label>A — Action (harakat)<input id="aAc" value="Hozir bron qiling — joylar soni cheklangan"></label></div>
      <div><h3>Reklama kartochkasi</h3><div class="aida-karta" id="aKarta"></div>
        <small>Tekshiring: A — to'xtatadimi? I — yangi ma'lumot bormi? D — his uyg'otadimi? A — aniq chaqiriq bormi?</small></div></div>`,
    ula(){
      const f = () => { $("aKarta").innerHTML = `<b>${esc($("aA").value)}</b><p>${esc($("aI").value)}</p><p><i>${esc($("aD").value)}</i></p><span>${esc($("aAc").value)}</span>`; };
      ["aA","aI","aD","aAc"].forEach(id => $(id).addEventListener("input", f)); f();
    }
  }
};

function vositaniChiz(d){
  const v = VOSITALAR[d.vosita];
  if(!v){ $("vosita").hidden = true; return; }
  $("vositaNom").innerHTML = `${esc(v.nom)}<small>${esc(v.ost)}</small>`;
  $("vositaIch").innerHTML = v.html;
  v.ula();
}

function lugatniChiz(d){
  $("lugatlar").innerHTML = (d.lugat || []).map(([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`).join("");
}

function navniChiz(d){
  $("maruzalar").innerHTML = MARUZALAR.map(m => `<a href="../${m.n}/" class="${String(m.n) === String(d.id) ? "faol" : ""}">${m.n}-ma'ruza</a>`).join("");
}

/* ================= Yuklash ================= */
Promise.all([fetch("dars.json").then(r => r.json()), fetch("vaqt.json").then(r => r.json())]).then(([d, v]) => {
  DARS = d; VAQT = v;
  document.title = `${d.id}-ma'ruza · ${d.sarlavha} — video-dars`;
  $("fan").textContent = d.fan;
  $("sarlavha").textContent = `${d.id}-ma'ruza: ${d.sarlavha}`;
  const jami = d.sahnalar.reduce((a, s) => a + v[s.id].davom, 0);
  $("davomiylik").textContent = `~${Math.round(jami / 60)} daqiqa · ${d.sahnalar.length} sahna · ovozli`;
  $("yol").innerHTML = d.sahnalar.map(() => "<i><b></b></i>").join("");
  $("yol").addEventListener("click", e => {
    const r = $("yol").getBoundingClientRect(), k = Math.floor((e.clientX - r.left) / r.width * d.sahnalar.length);
    sahnaniChiz(Math.max(0, Math.min(d.sahnalar.length - 1, k)), ijroda);
  });
  $("bolimlar").innerHTML = d.sahnalar.map((s, i) => `<button type="button" data-i="${i}">${String(i + 1).padStart(2, "0")} · ${esc(s.sarlavha)}</button>`).join("");
  $("bolimlar").addEventListener("click", e => { const b = e.target.closest("button"); if(b){ $("boshlash").hidden = true; sahnaniChiz(+b.dataset.i, true); } });
  navniChiz(d); savollarniChiz(d); testniChiz(d); vositaniChiz(d); lugatniChiz(d);
  sahnaniChiz(0, false);
}).catch(e => { $("subtitr").textContent = "Dars fayllari yuklanmadi. Sahifani yangilang."; console.error(e); });
