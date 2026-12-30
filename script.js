// 语言切换：读取 lang/{lang}.json，替换所有带 data-i18n 的文字

const LANG_NAMES = {
    zh: "中文",
    en: "English",
    ko: "한국어",
    ja: "日本語"
};
const HTML_LANG = {
    zh: "zh-CN",
    en: "en",
    ko: "ko",
    ja: "ja"
};
const langCache = {};


async function setLanguage(lang) {
    if (!LANG_NAMES[lang]) lang = "zh";

    document.querySelectorAll(".lang-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.lang === lang);
    });

    try {
        if (!langCache[lang]) {
            const response = await fetch(`lang/${lang}.json`);
            if (!response.ok) throw new Error(`lang/${lang}.json ${response.status}`);
            langCache[lang] = await response.json();
        }
        const data = langCache[lang];

        document.querySelectorAll("[data-i18n]").forEach(item => {
            const key = item.dataset.i18n;
            if (data[key]) {
                item.textContent = data[key];
            }
        });

        document.documentElement.lang = HTML_LANG[lang];
        localStorage.setItem("language", lang);
        window.__langData = data;
        document.dispatchEvent(new CustomEvent("langchange"));
    } catch (err) {
        // 语言文件加载失败时保持页面原文（中文），不报错打断浏览
        console.warn("语言切换失败，已保持原文：", err);
    }
}

window.addEventListener("load", () => {
    const lang = localStorage.getItem("language") || "zh";
    if (lang !== "zh") {
        setLanguage(lang);
    }
});

// ===== 分类封面卡 → 详细弹窗（图集 / 同款）=====
(function () {
    const overlays = {
        gallery: document.getElementById("gallery-detail"),
        same: document.getElementById("same-detail")
    };
    if (!overlays.gallery && !overlays.same) return;
    const itemSel = { gallery: ".gallery-item", same: ".same-card" };
    let openKind = null;

    function openDetail(kind, cat, nameText) {
        const ov = overlays[kind];
        if (!ov) return;
        let count = 0;
        ov.querySelectorAll(itemSel[kind]).forEach(item => {
            const show = item.dataset.cat === cat;
            item.classList.toggle("hidden", !show);
            if (show) { count++; item.classList.add("visible"); }
        });
        const title = document.getElementById(kind + "-detail-title");
        if (title) title.textContent = nameText + " · " + count;
        ov.classList.add("open");
        ov.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        const body = ov.querySelector(".detail-body");
        if (body) body.scrollTop = 0;
        openKind = kind;
    }
    function closeDetail() {
        if (!openKind) return;
        const ov = overlays[openKind];
        ov.classList.remove("open");
        ov.setAttribute("aria-hidden", "true");
        openKind = null;
        const lb = document.getElementById("lightbox");
        if (!lb || !lb.classList.contains("open")) document.body.style.overflow = "";
    }
    document.querySelectorAll("[data-open-detail]").forEach(card => {
        card.addEventListener("click", () => {
            const nameEl = card.querySelector(".cat-card-name");
            openDetail(card.dataset.openDetail, card.dataset.cat, nameEl ? nameEl.textContent.trim() : "");
        });
    });
    Object.values(overlays).forEach(ov => {
        if (!ov) return;
        ov.querySelectorAll("[data-close-detail]").forEach(btn => btn.addEventListener("click", closeDetail));
        ov.addEventListener("click", e => { if (e.target === ov) closeDetail(); });
    });
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape" || !openKind) return;
        const lb = document.getElementById("lightbox");
        if (lb && lb.classList.contains("open")) return; // 先关大图
        closeDetail();
    });
})();

// 图集大图 lightbox（在当前打开的分类范围内切换）
(function () {
    const box = document.getElementById("lightbox");
    if (!box) return;
    const img = document.getElementById("lightbox-img");
    const caption = document.getElementById("lightbox-caption");
    let list = [], idx = 0;
    function show(i) {
        idx = (i + list.length) % list.length;
        const item = list[idx];
        img.src = item.querySelector("img").src;
        const ov = item.querySelector(".gallery-overlay");
        caption.textContent = (ov ? ov.textContent.trim() : "") + "  ·  " + (idx + 1) + " / " + list.length;
    }
    function open(item) {
        list = Array.from(document.querySelectorAll("#gallery-detail .gallery-item:not(.hidden)"));
        if (!list.length) list = [item];
        box.classList.add("open");
        document.body.style.overflow = "hidden";
        show(Math.max(0, list.indexOf(item)));
    }
    function close() {
        box.classList.remove("open");
        img.src = "";
        const detail = document.getElementById("gallery-detail");
        if (!detail || !detail.classList.contains("open")) document.body.style.overflow = "";
    }
    document.querySelectorAll(".gallery-item").forEach(item => {
        item.addEventListener("click", () => open(item));
    });
    document.getElementById("lightbox-close").addEventListener("click", close);
    document.getElementById("lightbox-prev").addEventListener("click", e => { e.stopPropagation(); show(idx - 1); });
    document.getElementById("lightbox-next").addEventListener("click", e => { e.stopPropagation(); show(idx + 1); });
    box.addEventListener("click", e => { if (e.target === box) close(); });
    document.addEventListener("keydown", e => {
        if (!box.classList.contains("open")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") show(idx - 1);
        if (e.key === "ArrowRight") show(idx + 1);
    });
})();

// ===== 今日抽卡 =====
(function () {
    const card = document.getElementById("draw-card");
    if (!card) return;
    const IMGS = ["airport-01.jpg", "airport-02.jpg", "airport-03.jpg", "airport-04.jpg", "airport-05.jpg", "airport-06.jpg", "airport-07.jpg", "airport-08.jpg", "airport-09.jpg", "concert-01.jpg", "concert-02.jpg", "concert-03.jpg", "concert-04.jpg", "concert-05.jpg", "concert-06.jpg", "concert-07.jpg", "concert-08.jpg", "concert-09.jpg", "group-01.jpg", "group-02.jpg", "group-03.jpg", "group-04.jpg", "group-05.jpg", "group-06.jpg", "group-07.jpg", "group-08.jpg", "group-09.jpg", "magazine-01.jpg", "magazine-02.jpg", "magazine-03.jpg", "magazine-04.jpg", "magazine-05.jpg", "magazine-06.jpg", "magazine-07.jpg", "magazine-08.jpg", "selfie-01.jpg", "selfie-02.jpg", "selfie-03.jpg", "selfie-04.jpg", "selfie-05.jpg", "selfie-06.jpg", "stage-01.jpg", "stage-02.jpg", "stage-03.jpg", "stage-04.jpg", "stage-05.jpg", "stage-06.jpg", "stage-07.jpg", "stage-08.jpg"];
    const FORTUNES_ZH = ["幸运色：橙色 🍊 适合听 ORANGE，今天适合把心里的话说出口。", "幸运色：雾蓝 💙 适合听 YELLOW，慢慢来，幸福会自己找上门。", "幸运色：奶油白 🤍 适合听 THANK YOU，今天记得对身边的人说声谢谢。", "幸运色：深夜蓝 🌙 适合听 LAST NIGHT，今晚早点休息，做个好梦。", "幸运色：阳光黄 ☀️ 适合听 CLAP!，为自己鼓一次掌，你已经很棒了。", "幸运色：樱花粉 🌸 适合听 PARADISE，今天适合吃点甜的犒劳自己。", "幸运色：薄荷绿 🌿 适合听 IF I，先行动起来，答案会在路上出现。", "幸运色：银灰色 🤖 适合听 SHOCK，今天会有小小的好事发生，留意一下。"];
    const imgEl = document.getElementById("draw-img");
    const quoteEl = document.getElementById("draw-quote");
    const srcEl = document.getElementById("draw-quote-src");
    const fortuneEl = document.getElementById("draw-fortune");
    const labelEl = document.getElementById("draw-label");
    let current = null; // {img, quoteIdx, fortuneIdx, isToday}

    function hashSeed(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }
    function mulberry32(a) {
        return function () {
            a |= 0; a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function todayPick() {
        const now = new Date();
        const key = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
        const rnd = mulberry32(hashSeed("asahi-" + key));
        return {
            img: IMGS[Math.floor(rnd() * IMGS.length)],
            quoteIdx: Math.floor(rnd() * 12),
            fortuneIdx: Math.floor(rnd() * 8),
            isToday: true
        };
    }
    function randomPick() {
        return {
            img: IMGS[Math.floor(Math.random() * IMGS.length)],
            quoteIdx: Math.floor(Math.random() * 12),
            fortuneIdx: Math.floor(Math.random() * 8),
            isToday: false
        };
    }
    function render() {
        if (!current) return;
        imgEl.src = "gallery/" + current.img;
        const quotes = document.querySelectorAll(".quote-card");
        const q = quotes[current.quoteIdx % quotes.length];
        if (q) {
            quoteEl.textContent = q.querySelector("blockquote").textContent;
            const cap = q.querySelector("figcaption");
            srcEl.textContent = cap ? cap.textContent : "";
        }
        const data = window.__langData;
        const fk = "fortune" + (current.fortuneIdx + 1);
        fortuneEl.textContent = (data && data[fk]) ? data[fk] : FORTUNES_ZH[current.fortuneIdx];
        const lk = current.isToday ? "draw_today_label" : "draw_random_label";
        labelEl.dataset.i18n = lk;
        if (data && data[lk]) labelEl.textContent = data[lk];
        else labelEl.textContent = current.isToday ? "✨ 今日卡" : "🎲 随机卡（今日卡不变哦）";
    }
    function flipTo(pick) {
        current = pick;
        if (card.classList.contains("flipped")) {
            card.classList.remove("flipped");
            setTimeout(() => { render(); card.classList.add("flipped"); }, 420);
        } else {
            render();
            card.classList.add("flipped");
        }
    }
    current = todayPick();
    render();
    card.addEventListener("click", () => {
        if (!card.classList.contains("flipped")) { current = todayPick(); render(); }
        card.classList.toggle("flipped");
    });
    document.getElementById("draw-again").addEventListener("click", () => flipTo(randomPick()));
    document.getElementById("draw-today").addEventListener("click", () => flipTo(todayPick()));
    document.addEventListener("langchange", render);
})();

// ===== 足迹地图 =====
(function () {
    const nodes = document.querySelectorAll(".map-node");
    if (!nodes.length) return;
    function activate(n) {
        nodes.forEach(x => x.classList.toggle("active", x === n));
        document.querySelectorAll(".map-story").forEach(s => {
            s.style.display = s.dataset.story === n.dataset.node ? "" : "none";
        });
    }
    nodes.forEach(n => {
        n.addEventListener("click", () => activate(n));
        n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(n); } });
    });
    activate(nodes[0]);
})();

// ===== 生日 / 出道纪念倒计时 =====
(function () {
    if (!document.getElementById("cd-birthday-days")) return;
    const NOTE_ZH = { birthday: "到那天他就 {n} 岁啦", debut: "那天是出道 {n} 周年", today: "🎉 就是今天！" };
    function nextDate(month, day) {
        const now = new Date();
        let target = new Date(now.getFullYear(), month - 1, day);
        const endOfDay = new Date(now.getFullYear(), month - 1, day + 1);
        if (now >= endOfDay) target = new Date(now.getFullYear() + 1, month - 1, day);
        return target;
    }
    function pad(n) { return String(n).padStart(2, "0"); }
    function tickOne(kind, month, day, baseYear) {
        const now = new Date();
        const target = nextDate(month, day);
        const isToday = now.getMonth() === month - 1 && now.getDate() === day;
        let diff = Math.max(0, target - now);
        const d = Math.floor(diff / 86400000);
        const h = Math.floor(diff % 86400000 / 3600000);
        const m = Math.floor(diff % 3600000 / 60000);
        const s = Math.floor(diff % 60000 / 1000);
        document.getElementById("cd-" + kind + "-days").textContent = d;
        document.getElementById("cd-" + kind + "-hours").textContent = pad(h);
        document.getElementById("cd-" + kind + "-mins").textContent = pad(m);
        document.getElementById("cd-" + kind + "-secs").textContent = pad(s);
        const data = window.__langData;
        const noteEl = document.getElementById("cd-" + kind + "-note");
        if (isToday) {
            noteEl.textContent = (data && data.cd_today) ? data.cd_today : NOTE_ZH.today;
        } else {
            const tpl = (data && data["cd_" + kind + "_note"]) ? data["cd_" + kind + "_note"] : NOTE_ZH[kind];
            noteEl.textContent = tpl.replace("{n}", target.getFullYear() - baseYear);
        }
    }
    function tick() {
        tickOne("birthday", 8, 20, 2001);
        tickOne("debut", 8, 7, 2020);
    }
    tick();
    setInterval(tick, 1000);
    document.addEventListener("langchange", tick);
})();

