const LANG_KEY = "tf2stats_lang";

const TRANSLATIONS = {
    en: {
        nav_home:     "HOME",
        nav_tactics:  "TACTICS",
        nav_titans:   "TITANS",
        nav_players:  "PLAYERS",
        nav_maps:     "MAPS",
        nav_online:   "ONLINE",
        page_online:  "TITANFALL 2 <span>ONLINE</span>",
        online_range_hour:  "HOUR",
        online_range_day:   "DAY",
        online_range_month: "MONTH",
        online_avg:         "Average online",
        online_peak:        "Peak online",
        online_current:     "Right now",
        online_no_data:     "NO DATA YET",
        online_back:        "← BACK",
        online_past_title:  "PAST <span>MONTHS</span>",
        online_avg_short:   "Avg",
        online_peak_short:  "Peak",
        online_now:         "pilots online",
        page_tactics: "PILOT <span>TACTICS</span>",
        page_titans:  "TITAN <span>POPULARITY</span>",
        page_players: "TOP <span>PLAYERS</span>",
        page_maps:    "MAPS & <span>MODES</span>",
        hero_label:   "NORTHSTAR COMMUNITY PROJECT",
        hero_desc:    "Voluntary community statistics. Install the mod — help build the history of the game.",
        hero_matches: "MATCHES",
        hero_pilots:  "PILOTS",
        hero_dl:      "DOWNLOAD MOD",
        summary_title: "QUICK <span>OVERVIEW</span>",
        podium_pilot_killer: "PILOT KILLER",
        podium_titan_killer: "TITAN KILLER",
        podium_npc_killer: "INFANTRY KILLER",
        podium_top_tactics: "TOP TACTICS",
        podium_top_titans: "TOP TITANS",
        podium_kills: "kills",
        podium_uses: "times picked",
        podium_no_data: "not enough data yet",
        btn_view_tactics: "ALL TACTICS",
        btn_view_titans: "ALL TITANS",
        tbl_pilot:    "PILOT",
        tbl_matches:  "MATCHES",
        tbl_pkills:   "PILOT KILLS",
        tbl_tkills:   "TITAN KILLS",
        tbl_npc:      "NPC",
        tbl_score:    "SCORE",
        tbl_grp_bh:   "BOUNTY HUNT",
        tbl_grp_at:   "AMPED HARDPOINT",
        tbl_grp_ctf:  "CAPTURE THE FLAG",
        tbl_bounty:   "CASH",
        tbl_hp_def:   "DEFENSE",
        tbl_hp_atk:   "OFFENSE",
        tbl_flag_cap: "CAPTURES",
        tbl_flag_ret: "RETURNS",
        detail_matches: "MATCHES",
        detail_from:  "OF ALL",
        detail_modes: "MODES",
        weapons_title:"WEAPON POPULARITY",
        footer_copy:  "TTF2 Community Stats · Northstar Project · Not affiliated with EA / Respawn",
        load_more:    "SHOW ALL",
        loading:      "LOADING...",
        error:        "ERROR: ",
        empty:        "NO DATA YET",
        choose_tactic:"SELECT A TACTIC",
        pilot_soon:   "PILOT SOON",
        titan_soon:   "TITAN SOON",
        choose_titan: "SELECT A TITAN",
        choose_map:   "SELECT A MAP",
        nav_donate:   "DONATE",
        nav_contact:  "CONTACT",
        modal_contact_title: "CONTACT ME",
        modal_contact_desc: "If you have questions or suggestions regarding the mod:",
        hl_top_player: "TOP PILOT",
        hl_top_player_sub: "matches played",
        hl_top_map: "TOP MAP",
        hl_top_mode: "TOP MODE",
        hl_pct_of_all: "of all matches",
        hl_no_data: "no data yet",
        recent_title: "RECENT <span>MATCHES</span>",
        recent_empty: "NO MATCHES RECORDED YET",
        recent_team_a: "TEAM 1",
        recent_team_b: "TEAM 2",
        time_just_now: "just now",
        time_min_ago: "m ago",
        time_hour_ago: "h ago",
        time_day_ago: "d ago",
        recent_col_pilot: "PLT",
        recent_col_pilot_full: "Pilot kills",
        recent_col_titan: "TTN",
        recent_col_titan_full: "Titan kills",
        recent_col_inf: "INF",
        recent_col_inf_full: "Infantry kills",
        recent_col_score: "PTS",
        recent_col_score_full: "Score",
        recent_col_kills: "K",
        recent_col_kills_full: "Kills",
        recent_col_deaths: "D",
        recent_col_deaths_full: "Deaths",
        recent_col_damage: "DMG",
        recent_col_damage_full: "Titan damage",
        recent_col_flags: "FLG",
        recent_col_flags_full: "Flags secured",
        recent_col_assault: "ATK",
        recent_col_assault_full: "Assault score",
        recent_col_defense: "DEF",
        recent_col_defense_full: "Defense score",
        recent_col_cash: "CASH",
        recent_col_cash_full: "Cash banked",
        recent_col_flag_cap: "CAP",
        recent_col_flag_cap_full: "Flag captures",
        recent_col_flag_ret: "RET",
        recent_col_flag_ret_full: "Flag returns",
    },
    ru: {
        nav_home:     "ГЛАВНАЯ",
        nav_tactics:  "ТАКТИКИ",
        nav_titans:   "ТИТАНЫ",
        nav_players:  "ИГРОКИ",
        nav_maps:     "КАРТЫ",
        nav_online:   "ОНЛАЙН",
        page_online:  "ОНЛАЙН <span>TITANFALL 2</span>",
        online_range_hour:  "ЧАС",
        online_range_day:   "ДЕНЬ",
        online_range_month: "МЕСЯЦ",
        online_avg:         "Средний онлайн",
        online_peak:        "Пиковый онлайн",
        online_current:     "Сейчас",
        online_no_data:     "ПОКА НЕТ ДАННЫХ",
        online_back:        "← НАЗАД",
        online_past_title:  "ПРОШЛЫЕ <span>МЕСЯЦЫ</span>",
        online_avg_short:   "Ср.",
        online_peak_short:  "Пик",
        online_now:         "пилотов в сети",
        page_tactics: "ТАКТИКИ <span>ПИЛОТОВ</span>",
        page_titans:  "ПОПУЛЯРНОСТЬ <span>ТИТАНОВ</span>",
        page_players: "ТОП <span>ИГРОКОВ</span>",
        page_maps:    "СТАТИСТИКА ПО КАРТАМ <span>И РЕЖИМАМ</span>",
        hero_label:   "NORTHSTAR COMMUNITY PROJECT",
        hero_desc:    "Добровольная статистика сообщества. Установи мод — помоги строить историю игры.",
        hero_matches: "МАТЧЕЙ",
        hero_pilots:  "ПИЛОТОВ",
        hero_dl:      "СКАЧАТЬ МОД",
        summary_title: "КРАТКАЯ <span>СВОДКА</span>",
        podium_pilot_killer: "УБИЙЦА ПИЛОТОВ",
        podium_titan_killer: "УБИЙЦА ТИТАНОВ",
        podium_npc_killer: "ПЕХОТИНСКИЙ КИЛЛЕР",
        podium_top_tactics: "ПОПУЛЯРНЫЕ ТАКТИКИ",
        podium_top_titans: "ПОПУЛЯРНЫЕ ТИТАНЫ",
        podium_kills: "убийств",
        podium_uses: "раз выбран",
        podium_no_data: "пока недостаточно данных",
        btn_view_tactics: "ВСЕ ТАКТИКИ",
        btn_view_titans: "ВСЕ ТИТАНЫ",
        tbl_pilot:    "ПИЛОТ",
        tbl_matches:  "МАТЧЕЙ",
        tbl_pkills:   "УБИЙСТВ ПИЛОТОВ",
        tbl_tkills:   "УБИЙСТВ ТИТАНОВ",
        tbl_npc:      "ПЕХОТЫ",
        tbl_score:    "ОЧКОВ",
        tbl_grp_bh:   "ОХОТА ЗА НАЖИВОЙ",
        tbl_grp_at:   "УСИЛЕННЫЕ ОПОРНЫЕ ПУНКТЫ",
        tbl_grp_ctf:  "ЗАХВАТ ФЛАГА",
        tbl_bounty:   "ДЕНЕГ",
        tbl_hp_def:   "ОБОРОНА",
        tbl_hp_atk:   "ШТУРМ",
        tbl_flag_cap: "ПРИНЕСЕНО",
        tbl_flag_ret: "ВОЗВРАЩЕНО",
        detail_matches:"МАТЧЕЙ",
        detail_from:  "ОТ ВСЕХ",
        detail_modes: "РЕЖИМЫ",
        weapons_title:"ПОПУЛЯРНОСТЬ ОРУЖИЯ",
        footer_copy:  "TTF2 Community Stats · Northstar Project · Не аффилировано с EA / Respawn",
        load_more:    "ПОКАЗАТЬ ВСЕХ",
        loading:      "ЗАГРУЗКА...",
        error:        "ОШИБКА: ",
        empty:        "ДАННЫХ ЕЩЁ НЕТ",
        choose_tactic:"ВЫБЕРИТЕ ТАКТИКУ",
        pilot_soon:   "ПИЛОТ СКОРО",
        titan_soon:   "ТИТАН СКОРО",
        choose_titan: "ВЫБЕРИТЕ ТИТАНА",
        choose_map:   "ВЫБЕРИТЕ КАРТУ",
        nav_donate:   "ПОДДЕРЖАТЬ",
        nav_contact:  "СВЯЗАТЬСЯ",
        modal_contact_title: "СВЯЗАТЬСЯ",
        modal_contact_desc: "Если у вас есть вопросы или предложения по работе мода:",
        hl_top_player: "ГЛАВНЫЙ ИГРОК",
        hl_top_player_sub: "сыграно матчей",
        hl_top_map: "ПОПУЛЯРНАЯ КАРТА",
        hl_top_mode: "ПОПУЛЯРНЫЙ РЕЖИМ",
        hl_pct_of_all: "от всех матчей",
        hl_no_data: "пока нет данных",
        recent_title: "ПОСЛЕДНИЕ <span>МАТЧИ</span>",
        recent_empty: "МАТЧЕЙ ЕЩЁ НЕ ЗАПИСАНО",
        recent_team_a: "КОМАНДА 1",
        recent_team_b: "КОМАНДА 2",
        time_just_now: "только что",
        time_min_ago: "мин. назад",
        time_hour_ago: "ч. назад",
        time_day_ago: "дн. назад",
        recent_col_pilot: "ПИЛ",
        recent_col_pilot_full: "Убийства пилотов",
        recent_col_titan: "ТИТ",
        recent_col_titan_full: "Убийства титанов",
        recent_col_inf: "ПЕХ",
        recent_col_inf_full: "Убийства пехоты",
        recent_col_score: "ОЧКИ",
        recent_col_score_full: "Очки",
        recent_col_kills: "УБ",
        recent_col_kills_full: "Убийства",
        recent_col_deaths: "СМ",
        recent_col_deaths_full: "Смерти",
        recent_col_damage: "УРН",
        recent_col_damage_full: "Урон по титанам",
        recent_col_flags: "ФЛ",
        recent_col_flags_full: "Флагов доставлено",
        recent_col_assault: "ШТ",
        recent_col_assault_full: "Очки штурма",
        recent_col_defense: "ОБ",
        recent_col_defense_full: "Очки обороны",
        recent_col_cash: "СДАНО",
        recent_col_cash_full: "Сдано в банк",
        recent_col_flag_cap: "ПРИН",
        recent_col_flag_cap_full: "Флагов принесено",
        recent_col_flag_ret: "ВОЗВ",
        recent_col_flag_ret_full: "Флагов возвращено",
    }
};

function readStoredLang() {
    try {
        const saved = localStorage.getItem(LANG_KEY);
        if (saved) return saved;
    } catch (e) {}
    try {
        const entry = document.cookie.split("; ").find(c => c.startsWith(LANG_KEY + "="));
        if (entry) return decodeURIComponent(entry.slice(LANG_KEY.length + 1));
    } catch (e) {}
    return "";
}

function storeLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    try { document.cookie = LANG_KEY + "=" + encodeURIComponent(lang) + ";path=/;max-age=31536000;SameSite=Lax"; } catch (e) {}
}

let currentLang = readStoredLang() === "ru" ? "ru" : "en";

function t(key) {
    return TRANSLATIONS[currentLang][key] || TRANSLATIONS["en"][key] || key;
}

function setLang(lang) {
    currentLang = lang;
    storeLang(lang);
    applyLang();
}

function applyLang() {
    document.documentElement.lang = currentLang;
    const titleKey = document.body && document.body.getAttribute("data-title");
    if (titleKey) document.title = t(titleKey);
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (el.tagName === "INPUT") el.placeholder = t(key);
        else el.innerHTML = t(key);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(el => {
        el.title = t(el.getAttribute("data-i18n-title"));
    });
    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-lang") === currentLang);
    });
}

document.addEventListener("DOMContentLoaded", applyLang);

TRANSLATIONS.en.avg_speed_mph = "AVG SPEED MPH";
TRANSLATIONS.en.avg_speed_kmh = "AVG SPEED KM/H";
TRANSLATIONS.ru.avg_speed_mph = "СР. СКОРОСТЬ МПЧ";
TRANSLATIONS.ru.avg_speed_kmh = "СР. СКОРОСТЬ КМ/Ч";
TRANSLATIONS.en.error_label = "ERROR";
TRANSLATIONS.ru.error_label = "ОШИБКА";
TRANSLATIONS.en.no_data_yet = "NO DATA YET";
TRANSLATIONS.ru.no_data_yet = "ДАННЫХ ЕЩЁ НЕТ";
TRANSLATIONS.en.title_home = "TTF2 Community Stats";
TRANSLATIONS.ru.title_home = "TTF2 Community Stats";
TRANSLATIONS.en.title_tactics = "Tactics · TTF2 Stats";
TRANSLATIONS.ru.title_tactics = "Тактики · TTF2 Stats";
TRANSLATIONS.en.title_titans = "Titans · TTF2 Stats";
TRANSLATIONS.ru.title_titans = "Титаны · TTF2 Stats";
TRANSLATIONS.en.title_players = "Players · TTF2 Stats";
TRANSLATIONS.ru.title_players = "Игроки · TTF2 Stats";
TRANSLATIONS.en.title_maps = "Maps · TTF2 Stats";
TRANSLATIONS.ru.title_maps = "Карты · TTF2 Stats";
TRANSLATIONS.en.title_online = "Online · TTF2 Stats";
TRANSLATIONS.ru.title_online = "Онлайн · TTF2 Stats";
TRANSLATIONS.en.online_calendar = "Calendar";
TRANSLATIONS.ru.online_calendar = "Календарь";
TRANSLATIONS.en.online_now_line = "Current time";
TRANSLATIONS.ru.online_now_line = "Текущее время";
TRANSLATIONS.en.online_day_stats = "Statistics for";
TRANSLATIONS.ru.online_day_stats = "Статистика за";
TRANSLATIONS.en.online_to_today = "BACK TO TODAY";
TRANSLATIONS.ru.online_to_today = "К СЕГОДНЯШНЕМУ ДНЮ";
TRANSLATIONS.en.online_open = "Online at start of day";
TRANSLATIONS.ru.online_open = "Онлайн на начало суток";
TRANSLATIONS.en.recent_more = "+{n} more";
TRANSLATIONS.ru.recent_more = "ещё +{n}";

TRANSLATIONS.en.api_down_msg = "Can't connect to the server. Try turning on a VPN, or the server is unavailable right now because maintenance is in progress! The page will refresh by itself.";
TRANSLATIONS.ru.api_down_msg = "Не удаётся подключиться к серверу. Попробуйте включить VPN или сервер сейчас недоступен ведь на нём идут технические работы! Страница обновится сама.";
TRANSLATIONS.en.players_search_ph = "Find yourself by nickname…";
TRANSLATIONS.ru.players_search_ph = "Найти себя по нику…";
TRANSLATIONS.en.players_search_clear = "Clear";
TRANSLATIONS.ru.players_search_clear = "Сбросить";
TRANSLATIONS.en.players_search_min = "Enter at least 2 characters";
TRANSLATIONS.ru.players_search_min = "Введите минимум 2 символа";
TRANSLATIONS.en.players_search_none = "Player not found";
TRANSLATIONS.ru.players_search_none = "Игрок не найден";
TRANSLATIONS.en.online_tz_time = "time in {tz}";
TRANSLATIONS.ru.online_tz_time = "время по {tz}";
TRANSLATIONS.en.online_tz_mine = "My time zone";
TRANSLATIONS.ru.online_tz_mine = "Мой часовой пояс";
TRANSLATIONS.en.news_title = "News";
TRANSLATIONS.ru.news_title = "Новости";
TRANSLATIONS.en.news_more = "Read more";
TRANSLATIONS.ru.news_more = "Подробнее";
TRANSLATIONS.en.profile_back = "← All players";
TRANSLATIONS.ru.profile_back = "← Все игроки";
TRANSLATIONS.en.profile_prev = "← Back";
TRANSLATIONS.ru.profile_prev = "← Назад";
TRANSLATIONS.en.profile_all = "All players";
TRANSLATIONS.ru.profile_all = "Все игроки";
TRANSLATIONS.en.profile_rank = "Rank";
TRANSLATIONS.ru.profile_rank = "Место";
TRANSLATIONS.en.profile_fav_tactic = "Favourite tactic";
TRANSLATIONS.ru.profile_fav_tactic = "Любимая тактика";
TRANSLATIONS.en.profile_uses = "uses";
TRANSLATIONS.ru.profile_uses = "раз";
TRANSLATIONS.en.profile_weapons = "Weapons";
TRANSLATIONS.ru.profile_weapons = "Оружие";
TRANSLATIONS.en.profile_titans = "Titans";
TRANSLATIONS.ru.profile_titans = "Титаны";
TRANSLATIONS.en.profile_maps = "Maps";
TRANSLATIONS.ru.profile_maps = "Карты";
TRANSLATIONS.en.profile_first = "First match";
TRANSLATIONS.ru.profile_first = "Первый матч";
TRANSLATIONS.en.profile_last = "Last match";
TRANSLATIONS.ru.profile_last = "Последний матч";
TRANSLATIONS.en.profile_not_found = "Player not found";
TRANSLATIONS.ru.profile_not_found = "Игрок не найден";
TRANSLATIONS.en.profile_no_loadout = "No data yet: weapons, titans and tactics are recorded only for players whose game sends the match.";
TRANSLATIONS.ru.profile_no_loadout = "Данных пока нет: оружие, титаны и тактики записываются только у тех, чья игра отправляет матч.";
TRANSLATIONS.en.profile_no_tactic = "No tactic data";
TRANSLATIONS.ru.profile_no_tactic = "Нет данных о тактике";
TRANSLATIONS.en.profile_matches_word = "matches";
TRANSLATIONS.ru.profile_matches_word = "матчей";
TRANSLATIONS.en.news_empty = "No news yet.";
TRANSLATIONS.ru.news_empty = "Новостей пока нет.";
TRANSLATIONS.en.news_all = "All news";
TRANSLATIONS.ru.news_all = "Все новости";
TRANSLATIONS.en.news_less = "Show less";
TRANSLATIONS.ru.news_less = "Свернуть";

TRANSLATIONS.ru.cheat_filter = "Читеры";
TRANSLATIONS.en.cheat_filter = "Cheaters";
TRANSLATIONS.ru.cheat_filter_title = "Показать только отмеченных игроков";
TRANSLATIONS.en.cheat_filter_title = "Show marked players only";
TRANSLATIONS.ru.cheat_none = "Отмеченных игроков пока нет.";
TRANSLATIONS.en.cheat_none = "No marked players yet.";
TRANSLATIONS.ru.cheat_tip = "Читер";
TRANSLATIONS.en.cheat_tip = "Cheater";
TRANSLATIONS.ru.cheat_tip_suspected = "Подозревается в читерстве";
TRANSLATIONS.en.cheat_tip_suspected = "Suspected cheater";
TRANSLATIONS.ru.report_btn = "Пожаловаться на читера";
TRANSLATIONS.en.report_btn = "Report a cheater";
TRANSLATIONS.ru.report_title = "Жалоба на игрока";
TRANSLATIONS.en.report_title = "Report a player";
TRANSLATIONS.ru.report_link = "Ссылка на видео с доказательством (необязательно)";
TRANSLATIONS.en.report_link = "Link to a proof video (optional)";
TRANSLATIONS.ru.report_link_hint = "YouTube, Twitch, Streamable, Medal, TikTok, VK, Rutube, Imgur, Discord, Google Drive";
TRANSLATIONS.en.report_link_hint = "YouTube, Twitch, Streamable, Medal, TikTok, VK, Rutube, Imgur, Discord, Google Drive";
TRANSLATIONS.ru.report_desc = "Что вы заметили?";
TRANSLATIONS.en.report_desc = "What did you notice?";
TRANSLATIONS.ru.report_desc_hint = "Если ссылки нет, опишите подробнее: минимум 20 символов.";
TRANSLATIONS.en.report_desc_hint = "If there is no link, describe it in detail: at least 20 characters.";
TRANSLATIONS.ru.report_warn = "Ложные жалобы вредят игрокам. Отправляйте жалобу, только если уверены. Метка появляется после проверки модераторами.";
TRANSLATIONS.en.report_warn = "False reports hurt players. Report only if you are sure. The mark appears after moderators check it.";
TRANSLATIONS.ru.report_send = "ОТПРАВИТЬ";
TRANSLATIONS.en.report_send = "SEND";
TRANSLATIONS.ru.report_cancel = "ОТМЕНА";
TRANSLATIONS.en.report_cancel = "CANCEL";
TRANSLATIONS.ru.report_close = "ЗАКРЫТЬ";
TRANSLATIONS.en.report_close = "CLOSE";
TRANSLATIONS.ru.report_ok = "Спасибо! Жалоба отправлена модераторам. Метка появится только после проверки.";
TRANSLATIONS.en.report_ok = "Thank you! Your report was sent to the moderators. The mark appears only after a check.";
TRANSLATIONS.ru.report_already = "Этот игрок уже отмечен.";
TRANSLATIONS.en.report_already = "This player is already marked.";
TRANSLATIONS.ru.report_err_bad_link = "Ссылка не подходит: нужна https-ссылка на одну из площадок из списка.";
TRANSLATIONS.en.report_err_bad_link = "The link is not accepted: use an https link to one of the listed sites.";
TRANSLATIONS.ru.report_err_need_details = "Добавьте ссылку на видео или опишите подробнее (минимум 20 символов).";
TRANSLATIONS.en.report_err_need_details = "Add a video link or describe it in more detail (at least 20 characters).";
TRANSLATIONS.ru.report_err_slow_down = "Подождите немного перед следующей жалобой.";
TRANSLATIONS.en.report_err_slow_down = "Please wait a little before the next report.";
TRANSLATIONS.ru.report_err_too_many = "Сегодня вы отправили слишком много жалоб. Попробуйте завтра.";
TRANSLATIONS.en.report_err_too_many = "You sent too many reports today. Try again tomorrow.";
TRANSLATIONS.ru.report_err_duplicate = "Вы уже жаловались на этого игрока. Мы всё получили.";
TRANSLATIONS.en.report_err_duplicate = "You have already reported this player. We got it.";
TRANSLATIONS.ru.report_err_player_not_found = "Игрок не найден в базе.";
TRANSLATIONS.en.report_err_player_not_found = "The player was not found.";
TRANSLATIONS.ru.report_err_busy = "Сейчас слишком много жалоб. Попробуйте позже.";
TRANSLATIONS.en.report_err_busy = "Too many reports right now. Try again later.";
TRANSLATIONS.ru.report_err_generic = "Не удалось отправить жалобу. Попробуйте позже.";
TRANSLATIONS.en.report_err_generic = "Could not send the report. Please try again later.";
