"""Styling and HTML components for the Rossmann app."""
from html import escape

PALETTE = {
    "ink": "#1E2330",
    "red": "#C8102E",
    "red_dark": "#A00D25",
    "cream": "#F7F1E8",
    "blush": "#FADDE2",
    "sky": "#DCE8F5",
    "sand": "#F2E4CC",
    "muted": "#6B7280",
    "green": "#1F7A5A",
}

CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
    --ink: #1E2330; --red: #C8102E; --red-dark: #A00D25; --line: rgba(30,35,48,.10);
    --muted: #6B7280; --green: #1F7A5A; --glass: rgba(255,255,255,.72);
    --shadow: 0 10px 30px rgba(30,35,48,.08);
}

/* ================= base and moving background ================= */
html, body, .stApp, .stApp p, .stApp label, .stApp h1, .stApp h2, .stApp h3,
.stApp h4, .stApp button, .stApp input, .stApp textarea, .stApp li {
    font-family: 'Manrope', 'Segoe UI', sans-serif;
}
.stApp {
    color: var(--ink);
    background: linear-gradient(115deg, #F7F1E8, #FADDE2, #DCE8F5, #F2E4CC, #F7F1E8);
    background-size: 400% 400%;
    animation: bgShift 26s ease-in-out infinite;
}
[data-testid="stAppViewContainer"], [data-testid="stMain"], [data-testid="stHeader"] {
    background: transparent;
}
[data-testid="stMain"] { position: relative; z-index: 1; }
div[data-testid="stDecoration"], #MainMenu, footer { display: none; visibility: hidden; }
.block-container { padding-top: 2rem; padding-bottom: 4rem; max-width: 1100px; }
::selection { background: var(--red); color: #fff; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb { background: rgba(30,35,48,.25); border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: var(--red); }

.stApp::before, .stApp::after, [data-testid="stAppViewContainer"]::before {
    content: ""; position: fixed; z-index: 0; pointer-events: none; border-radius: 50%; filter: blur(70px);
}
.stApp::before {
    width: 460px; height: 460px; left: -120px; top: 12%;
    background: rgba(200,16,46,.16); animation: drift1 22s ease-in-out infinite;
}
.stApp::after {
    width: 520px; height: 520px; right: -160px; bottom: -120px;
    background: rgba(30,35,48,.12); animation: drift2 28s ease-in-out infinite;
}
[data-testid="stAppViewContainer"]::before {
    width: 360px; height: 360px; right: 18%; top: -120px;
    background: rgba(236,170,70,.20); animation: drift3 24s ease-in-out infinite;
}

/* ================= keyframes ================= */
@keyframes bgShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes drift1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(140px,-80px) scale(1.25); } }
@keyframes drift2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-160px,-110px) scale(1.2); } }
@keyframes drift3 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-120px,150px) scale(.85); } }
@keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes slideIn { from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: none; } }
@keyframes wordIn { from { opacity: 0; transform: translateY(26px) rotate(2deg); } to { opacity: 1; transform: none; } }
@keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes shimmer { to { background-position: -200% 0; } }
@keyframes heroFlow { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes sheen { 0% { transform: translateX(-160%) skewX(-18deg); } 55%,100% { transform: translateX(420%) skewX(-18deg); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes bounce { 0%,100% { transform: scaleY(.42); } 50% { transform: scaleY(1); } }
@keyframes ping { 0% { transform: scale(.6); opacity: .9; } 100% { transform: scale(2.4); opacity: 0; } }
@keyframes marquee { to { transform: translateX(-50%); } }
@keyframes glow { 0%,100% { box-shadow: 0 0 0 0 rgba(200,16,46,.35); } 50% { box-shadow: 0 0 0 9px rgba(200,16,46,0); } }
@keyframes ants { to { background-position: 28px 0, -28px 100%, 0 -28px, 100% 28px; } }
@keyframes ripple { 0% { transform: scale(.5); opacity: .8; } 100% { transform: scale(1.9); opacity: 0; } }

/* ================= hero ================= */
.hero {
    position: relative; overflow: hidden; border-radius: 22px; padding: 42px 44px 38px; color: #fff;
    background: linear-gradient(120deg, #1E2330, #3A1524, #1B2A41, #1E2330);
    background-size: 300% 300%; animation: heroFlow 18s ease-in-out infinite, fadeUp .7s ease both;
    box-shadow: 0 22px 50px rgba(30,35,48,.28);
}
.hero::before {
    content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 7px;
    background: linear-gradient(180deg, #C8102E, #F2A3AF, #C8102E); background-size: 100% 300%;
    animation: heroFlow 5s linear infinite;
}
.hero .ring { position: absolute; border-radius: 50%; border: 1px solid rgba(255,255,255,.13); pointer-events: none; animation: spin 46s linear infinite; }
.hero .ring::after { content: ""; position: absolute; top: 14%; left: 8%; width: 11px; height: 11px; border-radius: 50%; background: #F2A3AF; box-shadow: 0 0 14px #C8102E; }
.hero .r1 { width: 340px; height: 340px; right: -90px; top: -130px; }
.hero .r2 { width: 220px; height: 220px; right: 90px; bottom: -110px; animation-duration: 32s; animation-direction: reverse; }
.hero .glow { position: absolute; right: -60px; top: -60px; width: 260px; height: 260px; border-radius: 50%; background: rgba(200,16,46,.28); filter: blur(60px); pointer-events: none; }
.hero .sheen { position: absolute; top: 0; bottom: 0; width: 90px; left: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.09), transparent); animation: sheen 8s ease-in-out infinite; pointer-events: none; }
.hero-grid { position: relative; z-index: 2; display: flex; align-items: flex-end; justify-content: space-between; gap: 30px; }
.status { display: inline-flex; align-items: center; gap: 9px; font-size: .74rem; letter-spacing: .13em; text-transform: uppercase; font-weight: 700; color: #F2C3CB; margin-bottom: 14px; padding: 6px 13px; border-radius: 999px; background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.14); }
.status .dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: #4ADE80; }
.status .dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: #4ADE80; animation: ping 1.8s ease-out infinite; }
.hero h1 { color: #fff; font-size: 2.7rem; line-height: 1.12; font-weight: 800; margin: 0; padding: 0; letter-spacing: -.02em; }
.hero h1 span { display: inline-block; margin-right: 12px; animation: wordIn .8s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--i) * 130ms + 250ms); }
.hero h1 .accent {
    background: linear-gradient(90deg, #fff 0%, #F7A8B4 35%, #fff 70%); background-size: 200% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: wordIn .8s cubic-bezier(.2,.8,.2,1) both, shimmer 5s linear 1.2s infinite; animation-delay: calc(var(--i) * 130ms + 250ms), 1.2s;
}
.hero p { color: #C5CAD6; margin: 14px 0 22px; font-size: 1rem; max-width: 520px; line-height: 1.6; animation: fadeUp .8s .6s ease both; }
.chips { display: flex; flex-wrap: wrap; gap: 9px; }
.chip {
    background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.17); padding: 7px 15px; border-radius: 999px;
    font-size: .82rem; font-weight: 600; color: #F1F3F8; animation: fadeUp .6s ease both; transition: all .25s ease; backdrop-filter: blur(6px);
}
.chip:hover { background: var(--red); border-color: var(--red); transform: translateY(-3px); }
.eq { display: flex; align-items: flex-end; gap: 6px; height: 120px; flex-shrink: 0; }
.eq span {
    width: 9px; height: calc(var(--h) * 1%); border-radius: 5px 5px 0 0; transform-origin: bottom;
    background: linear-gradient(180deg, #F2A3AF, #C8102E); opacity: .9;
    animation: bounce 2.6s ease-in-out infinite; animation-delay: calc(var(--d) * 1ms);
}
.eq span:nth-child(3n) { background: linear-gradient(180deg, #FFFFFF, #8D93A6); opacity: .55; }

/* ================= marquee and steps ================= */
.marquee { overflow: hidden; margin: 18px 0 6px; border-radius: 14px; background: var(--glass); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.7); box-shadow: var(--shadow); animation: fadeUp .7s .25s ease both; }
.track { display: flex; width: max-content; animation: marquee 34s linear infinite; }
.marquee:hover .track { animation-play-state: paused; }
.track span { padding: 13px 28px; font-size: .84rem; font-weight: 700; color: #3B4152; white-space: nowrap; display: flex; align-items: center; gap: 28px; }
.track span::after { content: ""; width: 7px; height: 7px; background: var(--red); transform: rotate(45deg); }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; margin: 14px 0 26px; }
.step {
    display: flex; gap: 15px; align-items: flex-start; padding: 18px 20px; border-radius: 16px; background: var(--glass);
    backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.8); box-shadow: var(--shadow);
    animation: fadeUp .7s ease both; transition: transform .25s ease, box-shadow .25s ease;
}
.step:hover { transform: translateY(-5px); box-shadow: 0 18px 34px rgba(30,35,48,.14); }
.step b { flex-shrink: 0; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--ink); color: #fff; font-size: .86rem; transition: all .3s ease; }
.step:hover b { background: var(--red); transform: rotate(-8deg) scale(1.08); animation: glow 1.6s infinite; }
.step h4 { margin: 0 0 4px; padding: 0; font-size: .98rem; font-weight: 800; }
.step small { color: var(--muted); font-size: .84rem; line-height: 1.45; display: block; }

/* ================= tabs ================= */
.stTabs { animation: fadeUp .7s .2s ease both; }
.stTabs [data-baseweb="tab-list"] { gap: 6px; background: rgba(255,255,255,.55); backdrop-filter: blur(10px); padding: 6px; border-radius: 14px; width: fit-content; margin-bottom: 16px; border: 1px solid rgba(255,255,255,.8); box-shadow: var(--shadow); }
.stTabs [data-baseweb="tab"] { height: 42px; padding: 0 22px; border-radius: 10px; background: transparent; color: #5B6270; font-weight: 700; transition: all .25s ease; }
.stTabs [data-baseweb="tab"]:hover { color: var(--ink); background: rgba(255,255,255,.7); transform: translateY(-1px); }
.stTabs [aria-selected="true"] { background: var(--ink); color: #fff; box-shadow: 0 6px 16px rgba(30,35,48,.28); }
.stTabs [aria-selected="true"]:hover { background: var(--ink); color: #fff; }
.stTabs [data-baseweb="tab-highlight"], .stTabs [data-baseweb="tab-border"] { display: none; }
.stTabs [data-baseweb="tab-panel"] { animation: fadeUp .5s ease both; }

/* ================= forms and inputs ================= */
div[data-testid="stForm"] {
    position: relative; overflow: hidden; background: var(--glass); backdrop-filter: blur(12px);
    border: 1px solid rgba(255,255,255,.85); border-radius: 18px; padding: 1.7rem 1.8rem; box-shadow: var(--shadow);
}
div[data-testid="stForm"]::before { content: ""; position: absolute; left: 0; top: 0; height: 4px; width: 100%; background: linear-gradient(90deg, #C8102E, #F2A3AF, #ECAA46, #C8102E); background-size: 300% 100%; animation: heroFlow 6s linear infinite; }
div[data-baseweb="select"] > div, div[data-baseweb="input"] > div { border-radius: 11px; border-color: var(--line); background: rgba(255,255,255,.9); transition: all .2s ease; }
div[data-baseweb="select"] > div:hover, div[data-baseweb="input"] > div:hover { border-color: #C9C2B7; transform: translateY(-1px); }
div[data-baseweb="select"] > div:focus-within, div[data-baseweb="input"] > div:focus-within { border-color: var(--red); box-shadow: 0 0 0 4px rgba(200,16,46,.13); }
.stCheckbox label { transition: transform .15s ease; }
.stCheckbox label:hover { transform: translateX(3px); }

/* ================= buttons ================= */
.stButton > button, div[data-testid="stFormSubmitButton"] > button, .stDownloadButton > button {
    position: relative; overflow: hidden; border-radius: 12px; font-weight: 800; padding: .65rem 1.7rem;
    transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
}
.stButton > button::after, div[data-testid="stFormSubmitButton"] > button::after, .stDownloadButton > button::after {
    content: ""; position: absolute; top: 0; bottom: 0; left: -80%; width: 50%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); transform: skewX(-20deg); transition: left .6s ease;
}
.stButton > button:hover::after, div[data-testid="stFormSubmitButton"] > button:hover::after, .stDownloadButton > button:hover::after { left: 130%; }
div[data-testid="stFormSubmitButton"] > button[kind="primary"], .stButton > button[kind="primary"] {
    background: linear-gradient(135deg, #D9132F, #A00D25); border: none; color: #fff; animation: glow 2.6s ease-in-out infinite;
}
div[data-testid="stFormSubmitButton"] > button[kind="primary"]:hover, .stButton > button[kind="primary"]:hover {
    transform: translateY(-3px) scale(1.02); box-shadow: 0 14px 26px rgba(200,16,46,.36);
}
div[data-testid="stFormSubmitButton"] > button:active { transform: scale(.97); }
.stDownloadButton > button { background: rgba(255,255,255,.9); border: 1px solid var(--line); color: var(--ink); }
.stDownloadButton > button:hover { border-color: var(--red); color: var(--red); transform: translateY(-3px); box-shadow: 0 10px 20px rgba(30,35,48,.12); }

/* ================= uploader, expander, tables, alerts ================= */
section[data-testid="stFileUploaderDropzone"] { background: var(--glass); backdrop-filter: blur(10px); border: 2px dashed #D3C6B5; border-radius: 16px; transition: all .25s ease; }
section[data-testid="stFileUploaderDropzone"]:hover { border-color: var(--red); background: rgba(255,248,248,.9); transform: translateY(-2px); box-shadow: var(--shadow); }
div[data-testid="stExpander"] { background: var(--glass); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.85); border-radius: 14px; box-shadow: var(--shadow); overflow: hidden; margin: 14px 0; }
div[data-testid="stDataFrame"] { border-radius: 12px; overflow: hidden; box-shadow: var(--shadow); animation: fadeUp .6s ease both; }
div[data-testid="stAlert"] { border-radius: 14px; animation: slideIn .4s ease both; }

/* ================= sidebar ================= */
section[data-testid="stSidebar"] { background: linear-gradient(180deg, rgba(255,255,255,.93), rgba(255,240,243,.93)); backdrop-filter: blur(14px); border-right: 1px solid rgba(30,35,48,.08); }
section[data-testid="stSidebar"]::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 5px; background: linear-gradient(90deg, #C8102E, #ECAA46); z-index: 2; }
.side-title { font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); font-weight: 800; margin: 6px 0 10px; animation: slideIn .6s ease both; }
.profile { border-radius: 16px; overflow: hidden; margin-top: 16px; background: #fff; border: 1px solid var(--line); box-shadow: var(--shadow); animation: fadeUp .6s ease both; }
.profile-head { padding: 12px 16px; font-size: .74rem; letter-spacing: .12em; text-transform: uppercase; font-weight: 800; color: #fff; background: linear-gradient(120deg, #1E2330, #3A1524); }
.profile-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; font-size: .86rem; border-bottom: 1px solid var(--line); transition: all .2s ease; animation: slideIn .5s ease both; }
.profile-row:nth-child(2) { animation-delay: .10s; } .profile-row:nth-child(3) { animation-delay: .18s; }
.profile-row:nth-child(4) { animation-delay: .26s; } .profile-row:nth-child(5) { animation-delay: .34s; }
.profile-row:last-child { border-bottom: none; }
.profile-row:hover { background: #FFF4F6; padding-left: 22px; }
.profile-row span:first-child { color: var(--muted); }
.profile-row span:last-child { font-weight: 800; color: var(--ink); }

/* ================= KPI cards ================= */
.kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin: 20px 0 10px; }
.kpi {
    position: relative; overflow: hidden; background: var(--glass); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.9);
    border-radius: 18px; padding: 22px 24px; box-shadow: var(--shadow); animation: fadeUp .7s cubic-bezier(.2,.8,.2,1) both;
    transition: transform .3s ease, box-shadow .3s ease;
}
.kpi::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #C8102E, #ECAA46); transform-origin: left; animation: draw .9s .3s ease both; }
.kpi::after { content: ""; position: absolute; top: 0; bottom: 0; width: 70px; left: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent); transform: translateX(-160%) skewX(-18deg); }
.kpi:hover { transform: translateY(-6px) scale(1.015); box-shadow: 0 22px 40px rgba(30,35,48,.16); }
.kpi:hover::after { animation: sheen 1.1s ease; }
.kpi-label { font-size: .75rem; letter-spacing: .09em; text-transform: uppercase; color: var(--muted); font-weight: 800; }
.kpi-value { font-size: 2rem; font-weight: 800; margin-top: 8px; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.kpi-note { font-size: .84rem; color: var(--muted); margin-top: 6px; min-height: 1.1em; font-weight: 600; }
.kpi.primary { background: linear-gradient(120deg, #1E2330, #3A1524, #1B2A41); background-size: 250% 250%; animation: fadeUp .7s cubic-bezier(.2,.8,.2,1) both, heroFlow 12s ease-in-out infinite; border-color: transparent; }
.kpi.primary::after { animation: sheen 5s ease-in-out infinite; }
.kpi.primary .kpi-label, .kpi.primary .kpi-note { color: #B9BECC; }
.kpi.primary .kpi-value { color: #fff; font-size: 2.45rem; }
.kpi.positive .kpi-note { color: var(--green); font-weight: 800; }
.kpi.positive::before { background: linear-gradient(90deg, #1F7A5A, #6FCF97); }

/* ================= notes and empty state ================= */
.note { display: flex; gap: 14px; align-items: flex-start; background: var(--glass); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.9); border-radius: 14px; padding: 15px 18px; font-size: .92rem; color: #3B4152; margin: 16px 0; box-shadow: var(--shadow); animation: slideIn .6s ease both; }
.ping { position: relative; flex-shrink: 0; width: 10px; height: 10px; margin-top: 6px; border-radius: 50%; background: var(--red); }
.ping::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--red); animation: ping 1.8s ease-out infinite; }
.empty {
    display: flex; flex-direction: column; align-items: center; gap: 18px; padding: 38px 26px; margin-top: 20px; text-align: center;
    color: #5B6270; font-size: .95rem; font-weight: 600; border-radius: 18px; background-color: rgba(255,255,255,.45);
    background-image: linear-gradient(90deg, #C9B9A4 50%, transparent 50%), linear-gradient(90deg, #C9B9A4 50%, transparent 50%), linear-gradient(0deg, #C9B9A4 50%, transparent 50%), linear-gradient(0deg, #C9B9A4 50%, transparent 50%);
    background-repeat: repeat-x, repeat-x, repeat-y, repeat-y; background-size: 14px 2px, 14px 2px, 2px 14px, 2px 14px;
    background-position: 0 0, 0 100%, 0 0, 100% 0; animation: ants 1.4s linear infinite, fadeUp .6s ease both;
}
.ripple { position: relative; width: 46px; height: 46px; }
.ripple i, .ripple::before, .ripple::after { content: ""; position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--red); animation: ripple 2.4s ease-out infinite; }
.ripple::after { animation-delay: 1.2s; }
.ripple i { inset: 15px; background: var(--red); border: none; animation: glow 2s infinite; }

/* ================= bar chart ================= */
.chart-card { background: var(--glass); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.9); border-radius: 20px; padding: 24px 26px 18px; margin: 18px 0; box-shadow: var(--shadow); animation: fadeUp .8s ease both; }
.chart-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 22px; }
.chart-title { font-weight: 800; font-size: 1.08rem; }
.chart-sub { font-size: .8rem; color: var(--muted); font-weight: 600; margin-top: 3px; }
.legend { display: flex; gap: 16px; font-size: .78rem; color: var(--muted); font-weight: 700; flex-wrap: wrap; }
.legend i { display: inline-block; width: 11px; height: 11px; border-radius: 4px; margin-right: 6px; vertical-align: -1px; }
.bars { position: relative; display: flex; align-items: flex-end; gap: 5px; height: 230px; border-bottom: 2px solid rgba(30,35,48,.18); background-image: linear-gradient(to top, rgba(30,35,48,.07) 1px, transparent 1px); background-size: 100% 25%; background-position: bottom; }
.col { flex: 1; min-width: 5px; height: 100%; display: flex; align-items: flex-end; position: relative; }
.bar { width: 100%; border-radius: 6px 6px 0 0; transform-origin: bottom; animation: grow .9s cubic-bezier(.2,.8,.2,1) both; transition: filter .2s ease, transform .2s ease; }
.bar.promo { background: linear-gradient(180deg, #E8344F, #C8102E 55%, #A00D25); box-shadow: 0 6px 14px rgba(200,16,46,.28); }
.bar.plain { background: linear-gradient(180deg, #5E667C, #3E4558); }
.bar.closed { background: #D8D2C8; }
.col:hover .bar { filter: brightness(1.15); transform: scaleY(1.04); }
.col::after { content: attr(data-tip); position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%) translateY(6px); background: var(--ink); color: #fff; font-size: .74rem; font-weight: 700; padding: 6px 11px; border-radius: 8px; white-space: nowrap; opacity: 0; pointer-events: none; transition: all .18s ease; z-index: 6; box-shadow: 0 8px 18px rgba(30,35,48,.3); }
.col:hover::after { opacity: 1; transform: translateX(-50%); }
.avg { position: absolute; left: 0; right: 0; border-top: 2px dashed rgba(30,35,48,.5); transform-origin: left; animation: draw 1.2s .8s ease both; z-index: 4; pointer-events: none; }
.avg span { position: absolute; right: 0; top: -26px; background: var(--ink); color: #fff; font-size: .7rem; font-weight: 800; padding: 3px 9px; border-radius: 7px; }
.xlabels { display: flex; gap: 5px; margin-top: 8px; }
.xlabels span { flex: 1; min-width: 5px; text-align: center; font-size: .68rem; color: var(--muted); font-weight: 700; }

@media (max-width: 760px) {
    .hero { padding: 30px 24px; }
    .hero h1 { font-size: 1.9rem; }
    .eq { display: none; }
}
@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
}
</style>
"""

ASSORTMENT = {"a": "Basic", "b": "Extra", "c": "Extended"}
EQ_BARS = [(38, 0), (62, 160), (48, 320), (80, 120), (58, 480), (92, 260), (70, 60), (52, 400), (86, 200), (64, 540), (96, 340), (74, 100)]
TICKER = ["Calendar effects", "Promotion uplift", "Competition distance", "Holiday impact",
          "Store profile", "Weekly seasonality", "School holidays", "Continuous promo"]
STEPS = [
    ("01", "Choose a store", "Pick any store from the sidebar to load its profile."),
    ("02", "Set the conditions", "Date, promotion, holidays and opening status."),
    ("03", "Read the forecast", "Get the estimate, the promo effect and a daily chart."),
]


def hero(store_id, info):
    assortment = ASSORTMENT.get(info["Assortment"], info["Assortment"])
    chips = [
        f"Store {store_id}",
        f"Type {escape(str(info['StoreType']).upper())}",
        f"{assortment} assortment",
        f"Competitor {info['CompetitionDistance']:,.0f} m",
    ]
    chip_html = "".join(
        f'<span class="chip" style="animation-delay:{700 + i * 110}ms">{c}</span>' for i, c in enumerate(chips)
    )
    eq = "".join(f'<span style="--h:{h};--d:{d}"></span>' for h, d in EQ_BARS)
    ticker_items = "".join(f"<span>{t}</span>" for t in TICKER)
    steps = "".join(
        f'<div class="step" style="animation-delay:{300 + i * 140}ms"><b>{n}</b><div><h4>{t}</h4><small>{d}</small></div></div>'
        for i, (n, t, d) in enumerate(STEPS)
    )
    return (
        '<div class="hero">'
        '<div class="glow"></div><div class="ring r1"></div><div class="ring r2"></div><div class="sheen"></div>'
        '<div class="hero-grid"><div>'
        '<div class="status"><span class="dot"></span>Model online</div>'
        '<h1><span style="--i:0">Rossmann</span><span style="--i:1">Sales</span><span class="accent" style="--i:2">Forecast</span></h1>'
        '<p>Daily sales estimates per store, built from calendar, promotion and store characteristics.</p>'
        f'<div class="chips">{chip_html}</div>'
        f'</div><div class="eq">{eq}</div></div>'
        '</div>'
        f'<div class="marquee"><div class="track">{ticker_items}{ticker_items}</div></div>'
        f'<div class="steps">{steps}</div>'
    )


def sidebar_profile(info):
    rows = [
        ("Store type", str(info["StoreType"]).upper()),
        ("Assortment", ASSORTMENT.get(info["Assortment"], info["Assortment"])),
        ("Competitor", f"{info['CompetitionDistance']:,.0f} m"),
        ("Promo2", "Yes" if info["Promo2"] == 1 else "No"),
    ]
    body = "".join(f'<div class="profile-row"><span>{k}</span><span>{v}</span></div>' for k, v in rows)
    return f'<div class="profile"><div class="profile-head">Store profile</div>{body}</div>'


def kpi(label, value, note="", tone="", delay=0):
    return (
        f'<div class="kpi {tone}" style="animation-delay:{delay}ms">'
        f'<div class="kpi-label">{label}</div>'
        f'<div class="kpi-value">{value}</div>'
        f'<div class="kpi-note">{note}</div>'
        '</div>'
    )


def kpi_row(*cards):
    return f'<div class="kpi-row">{"".join(cards)}</div>'


def note(text):
    return f'<div class="note"><span class="ping"></span><div>{text}</div></div>'


def empty_state(text):
    return f'<div class="empty"><div class="ripple"><i></i></div><div>{text}</div></div>'


def bar_chart(frame, value_col="Predicted sales", title="Daily forecast"):
    """frame needs: Date, Promo, Open and the value column."""
    values = [float(v) for v in frame[value_col]]
    opened_flags = [int(o) == 1 for o in frame["Open"]]
    open_values = [v for v, o in zip(values, opened_flags) if o]
    top = max(max(values, default=1.0), 1.0)
    avg = sum(open_values) / len(open_values) if open_values else 0.0

    bars, labels = [], []
    for i, (day, promo, opened, value) in enumerate(zip(frame["Date"], frame["Promo"], opened_flags, values)):
        kind = "closed" if not opened else ("promo" if int(promo) == 1 else "plain")
        height = 3 if not opened else max(value / top * 90, 3)
        tip = f"{day:%a %d %b}: " + (f"{value:,.0f}" if opened else "closed")
        bars.append(
            f'<div class="col" data-tip="{tip}">'
            f'<div class="bar {kind}" style="height:{height:.1f}%;animation-delay:{i * 28}ms"></div></div>'
        )
        labels.append(f"<span>{day:%d}</span>")

    avg_line = ""
    if avg > 0:
        avg_line = (f'<div class="avg" style="bottom:{avg / top * 90:.1f}%">'
                    f'<span>Avg {avg:,.0f}</span></div>')

    legend = (
        '<div class="legend">'
        '<span><i style="background:#C8102E"></i>Promo day</span>'
        '<span><i style="background:#4A5164"></i>No promo</span>'
        '<span><i style="background:#D8D2C8"></i>Closed</span>'
        '</div>'
    )
    return (
        '<div class="chart-card">'
        f'<div class="chart-head"><div><div class="chart-title">{title}</div>'
        f'<div class="chart-sub">Peak {top:,.0f} &nbsp;|&nbsp; Average {avg:,.0f}</div></div>{legend}</div>'
        f'<div class="bars">{avg_line}{"".join(bars)}</div>'
        f'<div class="xlabels">{"".join(labels)}</div>'
        '</div>'
    )