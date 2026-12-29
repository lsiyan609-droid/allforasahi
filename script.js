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
