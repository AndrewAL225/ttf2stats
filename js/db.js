const WEAPON_CATEGORY_NAMES = {
    assault:   { ru: "Штурмовые винтовки",    en: "Assault Rifles" },
    smg:       { ru: "Пистолеты-пулемёты",    en: "SMGs" },
    lmg:       { ru: "Ручные пулемёты",       en: "LMGs" },
    sniper:    { ru: "Снайперские винтовки",  en: "Sniper Rifles" },
    shotgun:   { ru: "Дробовики",             en: "Shotguns" },
    grenadier: { ru: "Гренадёры",             en: "Grenadier" },
    pistol:    { ru: "Пистолеты",             en: "Pistols" },
};

const WEAPON_CATALOG = [
    { id: "r201",         category: "assault",   ru: "Карабин R-201",        en: "R-201 Carbine",      aliases: ["mp_weapon_rspn101", "R-201"] },
    { id: "r101",         category: "assault",   ru: "Карабин R-101",        en: "R-101 Carbine",      aliases: ["mp_weapon_rspn101_hu", "R-101"] },
    { id: "hemlok",       category: "assault",   ru: "Хемлок BF-R",          en: "Hemlok BF-R",        aliases: ["mp_weapon_hemlok", "Hemlok BF-R", "Hemlock"] },
    { id: "g2a5",         category: "assault",   ru: "G2A5",                 en: "G2A5",                aliases: ["mp_weapon_v-6", "mp_weapon_g2", "G2", "G2A5"] },
    { id: "flatline",     category: "assault",   ru: "V-47 Флэтлайн",        en: "V-47 Flatline",      aliases: ["mp_weapon_vinson", "mp_weapon_vf47", "Flatline", "V-47 Flatline"] },

    { id: "car",          category: "smg",       ru: "C.A.R.",               en: "C.A.R.",              aliases: ["mp_weapon_car", "CAR", "CAR SMG"] },
    { id: "alternator",   category: "smg",       ru: "Сменщик",              en: "Alternator",         aliases: ["mp_weapon_alternator_smg", "Alternator"] },
    { id: "volt",         category: "smg",       ru: "Вольт",                en: "Volt",                aliases: ["mp_weapon_hemlok_smg", "Volt", "Hemlok"] },
    { id: "r97",          category: "smg",       ru: "R-97",                 en: "R-97",                aliases: ["mp_weapon_r97", "R-97"] },

    { id: "spitfire",     category: "lmg",       ru: "Спитфайр",             en: "Spitfire",           aliases: ["mp_weapon_lmg"] },
    { id: "lstar",        category: "lmg",       ru: "L-STAR",               en: "L-STAR",              aliases: ["mp_weapon_lstar", "L-STAR"] },
    { id: "devotion",     category: "lmg",       ru: "X-55 Преданность",     en: "X-55 Devotion",      aliases: ["mp_weapon_esaw", "Devotion"] },

    { id: "kraber",       category: "sniper",    ru: "Крабер-ББ снайперский",en: "Kraber-AP Sniper",   aliases: ["mp_weapon_sniper", "Kraber"] },
    { id: "doubletake",   category: "sniper",    ru: "D-2 Двойной удар",     en: "D-2 Double Take",    aliases: ["mp_weapon_doubletake", "Double Take"] },
    { id: "longbow",      category: "sniper",    ru: "DMR Длинный лук",      en: "Longbow DMR",         aliases: ["mp_weapon_dmr", "Longbow", "Longbow DMR"] },

    { id: "eva8",         category: "shotgun",   ru: "EVA-8 Авто",           en: "EVA-8 Auto",          aliases: ["mp_weapon_shotgun", "EVA-8", "Eva-8 Auto"] },
    { id: "mastiff",      category: "shotgun",   ru: "Мастифф",              en: "Mastiff",             aliases: ["mp_weapon_mastiff", "Mastiff"] },

    { id: "smr",          category: "grenadier", ru: "SMR Сайдвиндер",       en: "SMR Sidewinder",     aliases: ["mp_weapon_smr", "SMR", "Sidewinder SMR"] },
    { id: "epg",          category: "grenadier", ru: "ЭПУ-1",                en: "EPG-1",               aliases: ["mp_weapon_epg", "EPG", "EPG-1"] },
    { id: "softball",     category: "grenadier", ru: "R-6P Софтбол",         en: "R-6P Softball",      aliases: ["mp_weapon_softball", "Softball"] },
    { id: "coldwar",      category: "grenadier", ru: "EM-4 Холодная война",  en: "EM-4 Cold War",      aliases: ["mp_weapon_pulse_lmg", "Cold War", "Spitfire"] },

    { id: "wingman_elite",category: "pistol",    ru: "Элитный ведомный",     en: "Wingman Elite",      aliases: ["mp_weapon_wingman_n", "mp_weapon_wingman_elite", "Wingman Elite"] },
    { id: "mozambique",   category: "pistol",    ru: "SA-3 Мозамбик",        en: "SA-3 Mozambique",    aliases: ["mp_weapon_shotgun_pistol", "Mozambique"] },
];

function buildWeaponStats(rawData) {
    const byKey = {};
    (rawData || []).forEach(d => { byKey[d.weapon] = (byKey[d.weapon] || 0) + d.total; });
    return WEAPON_CATALOG.map(w => {
        let total = 0;
        w.aliases.forEach(a => { if (byKey[a] !== undefined) total += byKey[a]; });
        return { ...w, total };
    });
}

function getWeaponImg(id) {
    return `img/weapons/${id}.webp`;
}

function getWeaponCatalogName(w) {
    return currentLang === "ru" ? w.ru : w.en;
}

function getWeaponCategoryName(cat) {
    const c = WEAPON_CATEGORY_NAMES[cat];
    if (!c) return cat;
    return currentLang === "ru" ? c.ru : c.en;
}

const TACTIC_NAMES = {
    "cloak":       { ru: "Маскировка",    en: "Cloak" },
    "pulse_blade": { ru: "Пульс. клинок", en: "Pulse Blade" },
    "grapple":     { ru: "Крюк-кошка",    en: "Grapple" },
    "stim":        { ru: "Стимулятор",    en: "Stim" },
    "a-wall":      { ru: "Стена+",        en: "A-Wall" },
    "holo_pilot":  { ru: "Голопилот",     en: "Holo Pilot" },
    "phase_shift": { ru: "Фазовый сдвиг", en: "Phase Shift" }
};

const TITAN_NAMES = {
    "ion": { ru: "Ион", en: "Ion" },
    "scorch": { ru: "Скорч", en: "Scorch" },
    "northstar": { ru: "Нордстар", en: "Northstar" },
    "ronin": { ru: "Ронин", en: "Ronin" },
    "tone": { ru: "Тон", en: "Tone" },
    "legion": { ru: "Легион", en: "Legion" },
    "monarch": { ru: "Монарх", en: "Monarch" },
    "pilot": { ru: "Пилот", en: "Pilot" }
};

const TITAN_IMAGES = {
    "ion":       "img/titans/IonIcon.webp",
    "scorch":    "img/titans/ScorchIcon.webp",
    "legion":    "img/titans/LegionIcon.webp",
    "ronin":     "img/titans/RoninIcon.webp",
    "northstar": "img/titans/NorthstarIcon.webp",
    "tone":      "img/titans/ToneIcon.webp",
    "monarch":   "img/titans/MonarchIcon.webp",
};

const TACTIC_IMAGES = {
    "cloak":       "img/tactics/Tacbanner_cloak.webp",
    "pulse_blade": "img/tactics/Tacbanner_pulseblade.webp",
    "grapple":     "img/tactics/Tacbanner_grapple.webp",
    "stim":        "img/tactics/Tacbanner_stim.webp",
    "a-wall":      "img/tactics/Tacbanner_awall.webp",
    "phase_shift": "img/tactics/Tacbanner_phaseshift.webp",
    "holo_pilot":  "img/tactics/Tacbanner_holopilot.webp",
};

const TITAN_FIT = {
    legion:    { stage: { s: 1.02, x: 3.9 },  pod: { s: 1.05, x: 4.0 } },
    northstar: { stage: { s: 1.14, x: 11.9 }, pod: { s: 1.15, x: 12.0 } },
    tone:      { stage: { s: 1.18, x: 13.1 }, pod: { s: 1.2,  x: 13.3 } },
};

function titanFitStyle(key, ctx) {
    const f = TITAN_FIT[(key || "").toLowerCase()];
    if (!f || !f[ctx]) return "";
    return `--fs:${f[ctx].s};--fx:${f[ctx].x}%;`;
}

function getTitanImg(key) {
    if (!key) return null;
    return TITAN_IMAGES[key.toLowerCase()] || null;
}

function getTacticImg(key) {
    return TACTIC_IMAGES[key] || null;
}

const MAP_DATA = [
    { key: "mp_forwardbase_kodai",  ru: "Передовая база Кодай", en: "Forwardbase Kodai", img: "img/maps/Forwardbase_Kodai.webp" },
    { key: "mp_grave",              ru: "Разнос-город",         en: "Boomtown",           img: "img/maps/Boomtown.webp" },
    { key: "mp_homestead",          ru: "Участок поселенца",    en: "Homestead",          img: "img/maps/Homestead.webp" },
    { key: "mp_thaw",               ru: "Экзопланета",          en: "Exoplanet",          img: "img/maps/Exoplanet.webp" },
    { key: "mp_black_water_canal",  ru: "Черный водоканал",     en: "Black Water Canal",  img: "img/maps/Black_Water_Canal.webp" },
    { key: "mp_colony02",           ru: "Колония",              en: "Colony",             img: "img/maps/Colony.webp" },
    { key: "mp_eden",               ru: "Эдем",                 en: "Eden",               img: "img/maps/Eden.webp" },
    { key: "mp_drydock",            ru: "Док",                  en: "Drydock",            img: "img/maps/mp_drydock.png" },
    { key: "mp_crashsite3",         ru: "Место крушения",       en: "Crash Site",         img: "img/maps/Crash_Site.webp" },
    { key: "mp_complex3",           ru: "Комплекс",             en: "Complex",            img: "img/maps/Complex.webp" },
    { key: "mp_angel_city",         ru: "Город ангелов",        en: "Angel City",         img: "img/maps/AngelCity.jpeg" },
    { key: "mp_relic02",            ru: "Святыня",              en: "Relic",              img: "img/maps/Relic.jpg" },
    { key: "mp_rise",               ru: "Восход",               en: "Rise",               img: "img/maps/Rise.webp" },
    { key: "mp_lf_meadow",          ru: "Луг",                  en: "Meadow",             img: "img/maps/Meadow.webp" },
    { key: "mp_lf_stacks",          ru: "Склад",                en: "Stacks",             img: "img/maps/Stacks.webp" },
    { key: "mp_lf_township",        ru: "Поселок",              en: "Township",           img: "img/maps/Township.webp" },
    { key: "mp_lf_traffic",         ru: "Трафик",               en: "Traffic",            img: "img/maps/Traffic.webp" },
    { key: "mp_lf_uma",             ru: "UMA",                  en: "UMA",                img: "img/maps/UMA.webp" },
    { key: "mp_lf_deck",            ru: "Палуба",               en: "Deck",               img: "img/maps/Deck.webp" },
    { key: "mp_glitch",             ru: "Разлом",               en: "Glitch",             img: "img/maps/Glitch.webp" },
    { key: "mp_wargames",           ru: "Военные игры",         en: "War Games",          img: "img/maps/War_Games.webp" },
    { key: "mp_coliseum",           ru: "Колизей",              en: "Coliseum",           img: "img/maps/Pillars.webp" },
];

const MAPS_WITHOUT_MODES = ["mp_coliseum"];
const SMALL_MAPS = ["mp_lf_meadow", "mp_lf_stacks", "mp_lf_township", "mp_lf_traffic", "mp_lf_uma", "mp_lf_deck"];
const SMALL_MAP_HIDDEN_MODES = ["aitdm", "at", "cp", "ttdm", "lts"];

const MODE_IMAGES = {
    "cp":        "img/modes/cp.png",
    "at":        "img/modes/at.png",
    "ctf":       "img/modes/ctf.png",
    "lts":       "img/modes/lts.png",
    "ps":        "img/modes/ps.png",
    "speedball": "img/modes/speedball.png",
    "ttdm":      "img/modes/ttdm.png",
    "aitdm":     "img/modes/aitdm.png",
    "other":     "img/modes/other.png",
};

function safeLabel(value) {
    return String(value === null || value === undefined ? "" : value).replace(/[^\w .\-]/g, "").slice(0, 64);
}

function getMapInfo(key) {
    const known = MAP_DATA.find(m => m.key === key);
    if (known) return known;
    const safe = safeLabel(key);
    const pretty = safe.replace(/^mp_/, "").replace(/^lf_/, "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
    return { key: safe, ru: pretty, en: pretty, img: null };
}

function getMapDisplayName(m) {
    return currentLang === "ru" ? m.ru : m.en;
}

const MODE_ALIASES = { lf: "speedball" };

function canonMode(key) {
    return MODE_ALIASES[key] || key;
}

function getModeImg(key) {
    return MODE_IMAGES[canonMode(key)] || null;
}

const MODE_NAMES = {
    "tdm":            { ru: "Схватка",             en: "Skirmish" },
    "cp":             { ru: "Усиленные опорные пункты",   en: "Amped Hardpoint" },
    "at":             { ru: "Охота за наживой",          en: "Bounty Hunt" },
    "ctf":            { ru: "Захват флага",              en: "Capture the Flag" },
    "lts":            { ru: "Последний из титанов",   en: "Last Titan Standing" },
    "mfd":            { ru: "Приговор-Смерть",              en: "Marked for Death" },
    "ps":             { ru: "Пилоты против пилотов",           en: "Pilots vs. Pilots" },
    "speedball":      { ru: "Перестрелка",               en: "Live Fire" },
    "ttdm":           { ru: "Битва титанов",             en: "Titan Brawl" },
    "coliseum":       { ru: "Колизей",                   en: "Coliseum" },
    "gg":             { ru: "Гонка вооружений",          en: "Gun Game" },
    "inf":            { ru: "Заражение",                 en: "Infection" },
    "hideandseek":    { ru: "Прятки",                    en: "Hide and Seek" },
    "hs":             { ru: "Прятки",                    en: "Hide and Seek" },
    "fastball":       { ru: "Фастбол",                   en: "Fastball" },
    "ffa":            { ru: "Все против всех",           en: "Free-For-All" },
    "aitdm":          { ru: "Истребление",                   en: "Attrition" },
    "other":          { ru: "Смешанные",                 en: "Mixed" },
    "fd":             { ru: "Оборона Фронтира",           en: "Frontier Defense" },
    "fd_easy":        { ru: "Оборона Фронтира (Легко)",    en: "Frontier Defense (Easy)" },
    "fd_normal":      { ru: "Оборона Фронтира (Нормально)",en: "Frontier Defense (Normal)" },
    "fd_hard":        { ru: "Оборона Фронтира (Сложно)",   en: "Frontier Defense (Hard)" },
    "fd_master":      { ru: "Оборона Фронтира (Мастер)",   en: "Frontier Defense (Master)" },
    "fd_insane":      { ru: "Оборона Фронтира (Безумие)",  en: "Frontier Defense (Insane)" }
};

function getModeName(id) {
    if (!id) return id;
    const modeKey = canonMode(id);
    const m = Object.hasOwn(MODE_NAMES, modeKey) ? MODE_NAMES[modeKey] : null;
    if (!m) return safeLabel(id);
    return currentLang === "ru" ? m.ru : m.en;
}

const TACTIC_DESC = {
    "cloak": { ru: "Позволяет стать почти невидимым. Эффективность повышается против Титанов.", en: "Become nearly invisible. Cloak has increased effectiveness vs. Titans." },
    "pulse_blade": { ru: "Метательный нож с сонарным пульсовиком, выявляющим укрывшихся врагов.", en: "Expose enemies through all surfaces with this sonar pulse-emitting throwing knife." },
    "grapple": { ru: "Крюк-кошка позволяет быстро добраться до труднодоступных мест.<br><br>Грамотно спланированные прыжки повышают его эффективность.", en: "Grappling Hook for getting to out of reach places quickly.<br><br>Strategic jumping enhances its effectiveness." },
    "stim": { ru: "Быстро вас лечит и кратковременно повышает вашу скорость.", en: "Quickly heals and boosts your speed for a short time." },
    "a-wall": { ru: "Силовой щит размером с пилота, усиливающий его выстрелы.", en: "Pilot sized particle shield that amps outgoing shots." },
    "phase_shift": { ru: "Позволяет кратковременно переместиться в альтернативное пространство.", en: "Teleport into an alternate space for a short time." },
    "holo_pilot": { ru: "Создайте свою голографическую копию, которая будет действовать совсем как вы.", en: "Create a holographic copy of yourself mimicking your actions when activated." }
};

const TITAN_DESC = {
    "ion": { ru: "Этот Титан эффективно выполняет самые разные задачи. Все умения питаются от общего источника энергии.", en: "Titan flexible enough to fulfill many roles. Abilities share energy resource." },
    "scorch": { ru: "Этот Титан сдерживает перемещение противника и наносит ему большой урон, в буквальном смысле поливая его огнем.", en: "Control enemy movement and stack damage with a heavy Titan fire-based arsenal." },
    "northstar": { ru: "Этот Титан — дальнобойный снайпер, способный парить над полем боя.", en: "Long-range sniper class Titan that can hover over the battlefield." },
    "ronin": { ru: "Хорошо подходит для быстрых ударов с отходом. Основное оружие — меч.", en: "Close range hit-and-run style attacks and broadsword melee expertise." },
    "tone": { ru: "Наносит комбинированный урон на средней дистанции, используя спецоружие с захватом целей.", en: "Mid-range combo damage using lock-on tracking ordnance." },
    "legion": { ru: "Разрушает все на передовой и зачищает территорию, нанося сильный урон противнику.", en: "Frontline devastation and area lockdown by means of relentless damage output." },
    "monarch": { ru: "Титан класса «Авангард», который дерется на среднем расстоянии и может улучшаться прямо на поле боя.", en: "Mid-range Vanguard-based Titan that can upgrade itself on the battlefield." }
};

function getTacticDesc(id) {
    const d = TACTIC_DESC[id];
    if (!d) return "";
    return (currentLang === "ru" ? d.ru : d.en) || "";
}

function getTitanDesc(id) {
    const d = TITAN_DESC[(id || "").toLowerCase()];
    if (!d) return "";
    return (currentLang === "ru" ? d.ru : d.en) || "";
}

function getTacticName(id) {
    if (!id) return "—";
    const t = Object.hasOwn(TACTIC_NAMES, id) ? TACTIC_NAMES[id] : null;
    if (!t) return safeLabel(id);
    return currentLang === "ru" ? t.ru : t.en;
}

function getTitanName(id) {
    if (!id) return "—";
    const key = String(id).toLowerCase();
    const t = Object.hasOwn(TITAN_NAMES, key) ? TITAN_NAMES[key] : null;
    if (!t) return safeLabel(id);
    return currentLang === "ru" ? t.ru : t.en;
}
