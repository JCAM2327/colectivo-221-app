import streamlit as st
from datetime import datetime
from html import escape


st.set_page_config(
    page_title="Línea 221 · MDP y Santa Clara",
    page_icon="🚌",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap');
    :root { --navy:#103c54; --blue:#197c9b; --sand:#f4efe5; --coral:#e47b61; --muted:#657984; }
    .stApp { background: #f7f8f6; color: var(--navy); font-family:'DM Sans',sans-serif; }
    [data-testid="stHeader"] { background:transparent; }
    [data-testid="stSidebar"] { display:none; }
    .block-container { max-width:1180px; padding:1.2rem 2rem 4rem; }
    a { color:var(--blue); }
    .topbar { display:flex; align-items:center; justify-content:space-between; padding:.6rem 0 1.3rem; border-bottom:1px solid #e3e9e8; margin-bottom:1.6rem; }
    .brand { display:flex; align-items:center; gap:.7rem; font-family:Manrope,sans-serif; font-weight:800; letter-spacing:-.03em; color:var(--navy); font-size:1.06rem; }
    .brand-mark { display:grid; place-items:center; width:38px; height:38px; border-radius:13px; background:var(--navy); color:white; font-size:1.15rem; }
    .top-tag { color:#617781; font-size:.8rem; font-weight:600; }
    .hero { position:relative; overflow:hidden; border-radius:26px; padding:2.6rem 3rem; margin-bottom:1.2rem; color:white; background:linear-gradient(115deg,#103c54 0%,#145b72 57%,#2189a0 100%); }
    .hero:after { content:''; position:absolute; width:350px; height:350px; right:5%; top:-210px; border:1px solid #ffffff35; border-radius:50%; box-shadow:0 0 0 35px #ffffff0a,0 0 0 75px #ffffff0a; }
    .eyebrow { display:inline-flex; align-items:center; gap:.45rem; background:#ffffff18; border:1px solid #ffffff30; padding:.4rem .75rem; border-radius:99px; font-size:.74rem; font-weight:700; letter-spacing:.04em; }
    .hero h1 { color:white; font-family:Manrope,sans-serif; font-size:clamp(2rem,4vw,3.35rem); line-height:1.08; letter-spacing:-.055em; margin:.95rem 0 .65rem; }
    .hero p { color:#e1eff0; max-width:590px; line-height:1.65; margin:0; font-size:1rem; }
    .route { position:relative; z-index:1; display:flex; align-items:center; gap:.65rem; margin-top:1.45rem; color:#f6d4a0; font-size:.83rem; font-weight:700; }
    .route-line { width:48px; height:1px; background:#f6d4a0; position:relative; }
    .route-line:after { content:''; position:absolute; right:0; top:-3px; width:7px; height:7px; border-top:1px solid #f6d4a0; border-right:1px solid #f6d4a0; transform:rotate(45deg); }
    .hint { display:flex; gap:.8rem; align-items:center; padding:1rem 1.1rem; margin:1.2rem 0 2rem; border:1px solid #dce8e6; border-radius:15px; background:#fff; color:#526b75; font-size:.88rem; }
    .hint-icon { font-size:1.2rem; }
    .section-kicker { color:#64808a; font-size:.73rem; font-weight:800; letter-spacing:.09em; text-transform:uppercase; margin:0 0 .35rem; }
    h2 { font-family:Manrope,sans-serif; letter-spacing:-.035em; color:var(--navy); }
    .card { background:white; border:1px solid #e2e9e7; border-radius:20px; padding:1.35rem 1.45rem; min-height:100%; box-shadow:0 5px 20px #153d5208; }
    .card-title { font-family:Manrope,sans-serif; color:var(--navy); font-size:1.17rem; font-weight:800; letter-spacing:-.025em; margin:0; }
    .card-copy { color:var(--muted); font-size:.87rem; line-height:1.55; margin:.45rem 0 1.15rem; }
    .step { display:flex; gap:.7rem; align-items:flex-start; padding:.62rem .72rem; background:#f5f8f7; border:1px solid #edf1ef; border-radius:12px; margin:.5rem 0; color:#385764; font-size:.85rem; }
    .step b { display:grid; place-items:center; flex:0 0 23px; height:23px; border-radius:50%; background:#d9eeee; color:#17657a; font-size:.72rem; }
    .stTextInput label, .stSelectbox label { color:#31515f!important; font-weight:700!important; font-size:.83rem!important; }
    .stTextInput input, .stSelectbox div[data-baseweb="select"] > div { border-radius:11px!important; border-color:#dce5e3!important; min-height:2.8rem; }
    .stButton > button { width:100%; min-height:2.85rem; border-radius:11px; border:0; background:#e47b61; color:white; font-weight:800; transition:all .16s ease; }
    .stButton > button:hover { background:#ce654e; color:white; transform:translateY(-1px); }
    .arrival-empty { text-align:center; padding:1.3rem .7rem; border:1px dashed #d7e3e1; border-radius:14px; background:#fafcfb; color:#66808a; font-size:.86rem; }
    .report-row { padding:.8rem .9rem; background:#f5f8f7; border-radius:12px; margin:.5rem 0; border:1px solid #eaf0ee; }
    .report-stop { font-weight:800; color:#214b5c; }
    .report-meta { font-size:.77rem; color:#6a8088; margin-top:.2rem; }
    .pill { display:inline-block; border-radius:99px; background:#e0f0ed; color:#246a61; padding:.18rem .56rem; font-size:.7rem; font-weight:800; margin-left:.35rem; }
    .disclaimer { color:#788b91; font-size:.76rem; line-height:1.55; padding:.9rem 0 0; }
    @media (max-width:700px) { .block-container{padding:.8rem 1rem 3rem}.hero{padding:1.8rem 1.4rem;border-radius:20px}.top-tag{display:none}.card{padding:1.15rem}.hero p{font-size:.93rem} }
    </style>
    """,
    unsafe_allow_html=True,
)

if "reportes" not in st.session_state:
    st.session_state.reportes = []

st.markdown(
    '<div class="topbar"><div class="brand"><span class="brand-mark">🚌</span><span>Colectivo 221</span></div><div class="top-tag">Mar del Plata · Costa Atlántica</div></div>',
    unsafe_allow_html=True,
)
st.markdown(
    '<section class="hero"><span class="eyebrow">🌊 UNÍ MAR DEL PLATA Y SANTA CLARA</span><h1>Tu viaje por la costa,<br>un poco más simple.</h1><p>Anotá lo que pasa en tu parada y consultá tus reportes recientes para orientarte durante el viaje.</p><div class="route"><span>MAR DEL PLATA</span><span class="route-line"></span><span>SANTA CLARA DEL MAR</span></div></section>',
    unsafe_allow_html=True,
)
st.markdown(
    '<div class="hint"><span class="hint-icon">💬</span><span><strong>¿Viste el colectivo?</strong> Dejá un reporte rápido. Queda guardado en esta sesión para que puedas consultarlo desde esta página.</span></div>',
    unsafe_allow_html=True,
)

st.markdown('<p class="section-kicker">Información para tu viaje</p>', unsafe_allow_html=True)
st.header("Reportá o consultá")
left, right = st.columns([1, 1], gap="large")

with left:
    st.markdown('<div class="card"><p class="card-title">📍 Reportar el 221</p><p class="card-copy">Solo te lleva unos segundos. No hace falta registrarse.</p>', unsafe_allow_html=True)
    with st.form("reporte_form", clear_on_submit=True):
        parada = st.text_input("¿En qué parada estás?", placeholder="Ej.: Constitución y Luro")
        sentido = st.selectbox("¿Hacia dónde va?", ["Mar del Plata → Santa Clara", "Santa Clara → Mar del Plata"])
        estado = st.selectbox("¿Qué está pasando?", ["Recién pasó", "Está llegando", "Estoy arriba"])
        enviado = st.form_submit_button("Compartir reporte  →")
    if enviado:
        if parada.strip():
            st.session_state.reportes.insert(0, {"parada": parada.strip(), "sentido": sentido, "estado": estado, "hora": datetime.now().strftime("%H:%M")})
            st.success("¡Gracias! Tu reporte ya está disponible en esta sesión.")
        else:
            st.warning("Escribí el nombre de la parada para compartir el reporte.")
    st.markdown('</div>', unsafe_allow_html=True)

with right:
    st.markdown('<div class="card"><p class="card-title">🕒 Actividad reciente</p><p class="card-copy">Reportes que se compartieron desde esta sesión.</p>', unsafe_allow_html=True)
    if st.session_state.reportes:
        for reporte in st.session_state.reportes[:6]:
            st.markdown(
                f'<div class="report-row"><div class="report-stop">{escape(reporte["parada"])} <span class="pill">{escape(reporte["estado"])}</span></div><div class="report-meta">{escape(reporte["sentido"])} · Hoy, {escape(reporte["hora"])}</div></div>',
                unsafe_allow_html=True,
            )
    else:
        st.markdown('<div class="arrival-empty">Todavía no hay reportes.<br>Cuando alguien comparta uno, aparecerá acá.</div>', unsafe_allow_html=True)
    st.markdown('</div>', unsafe_allow_html=True)

st.markdown('<br>', unsafe_allow_html=True)
info, trip = st.columns([1.15, .85], gap="large")
with info:
    st.markdown('<div class="card"><p class="card-title">🧭 Cómo usar esta página</p><p class="card-copy">Una guía rápida para encontrar lo que necesitás.</p><div class="step"><b>1</b><span>Elegí el sentido de tu viaje.</span></div><div class="step"><b>2</b><span>Contá si el colectivo pasó, está llegando o ya estás arriba.</span></div><div class="step"><b>3</b><span>Revisá tus reportes recientes como referencia.</span></div></div>', unsafe_allow_html=True)
with trip:
    st.markdown('<div class="card"><p class="card-title">🏖️ Un recorrido costero</p><p class="card-copy">La línea conecta dos localidades de la costa atlántica bonaerense.</p><div style="display:flex;align-items:center;gap:.6rem;margin:1.3rem 0;color:#244d5d;font-weight:800;font-size:.88rem"><span>Mar del Plata</span><span style="color:#e47b61">● ───── ●</span><span>Santa Clara</span></div><div class="step"><span>Los reportes son orientativos y dependen de la información que comparte la comunidad.</span></div></div>', unsafe_allow_html=True)

st.markdown('<div class="disclaimer">Proyecto comunitario independiente. Los reportes se mantienen en la sesión actual; no son datos oficiales ni reemplazan los horarios de la empresa.</div>', unsafe_allow_html=True)
