const languageCodes = {
    eng: "en",
    hin: "hi",
    jpn: "ja",
    kor: "ko",
    ara: "ar",
    spa: "es",
    fra: "fr",
    fre: "fr",
    deu: "de",
    ger: "de",
    ita: "it",
    rus: "ru",
    por: "pt",
    chi: "zh",
    zho: "zh",
    tam: "ta",
    tel: "te",
    mar: "mr",
    ben: "bn",
    urd: "ur",
    mal: "ml",
    pan: "pa",
    tha: "th",
    vie: "vi",
    tur: "tr",
    ind: "id",
    nld: "nl",
    dut: "nl",
    pol: "pl",
    swe: "sv",
    nor: "no",
    dan: "da",
};

const languageNames = new Intl.DisplayNames(["en"], {
    type: "language",
});

export default function formatLanguage(language) {
    if (!language || language.toLowerCase() === "und") {
        return "Unknown language";
    }

    const code = language.trim().toLowerCase().split(/[-_]/)[0];

    if (languageCodes[code]) {
        return languageNames.of(languageCodes[code]);
    }

    if (/^[a-z]{2}$/.test(code)) {
        return languageNames.of(code);
    }

    return language.toUpperCase();
}