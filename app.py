import gzip
import json
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pandas as pd
import streamlit as st
import xgboost as xgb

import ui
from features import build_features, load_store

BASE_DIR = Path(__file__).parent
MODEL_DIR = BASE_DIR / "model"
STORE_PATH = BASE_DIR / "data" / "store.csv"

HOLIDAY_OPTIONS = {
    "None": "0",
    "Public holiday": "a",
    "Easter": "b",
    "Christmas": "c",
}
REQUIRED_COLUMNS = ["Store", "Date", "Promo", "StateHoliday", "SchoolHoliday"]

st.set_page_config(page_title="Rossmann Sales Forecast", layout="wide")
st.markdown(ui.CSS, unsafe_allow_html=True)


# ---------------------------------------------------------------- loading
@st.cache_resource(show_spinner="Loading model...")
def load_model():
    meta = json.loads((MODEL_DIR / "meta.json").read_text())
    booster = xgb.Booster()
    packed = MODEL_DIR / "xgb_model.ubj.gz"
    if packed.exists():
        with gzip.open(packed, "rb") as f:
            booster.load_model(bytearray(f.read()))
    else:
        booster.load_model(str(MODEL_DIR / "xgb_model.ubj"))
    return booster, meta["features"], int(meta["best_iteration"])


@st.cache_data
def get_stores():
    return load_store(STORE_PATH)


def predict(rows, stores):
    """Return predicted sales for every row (0 where the store is closed)."""
    booster, features, best_iter = load_model()
    rows = rows.copy()
    rows["Date"] = pd.to_datetime(rows["Date"])

    X = (build_features(rows[REQUIRED_COLUMNS], stores)
         .reindex(columns=features, fill_value=0)
         .astype(float))
    pred = booster.predict(xgb.DMatrix(X), iteration_range=(0, best_iter + 1))
    pred = np.clip(pred, 0, None)

    if "Open" in rows.columns:
        pred = np.where(rows["Open"].astype(int) == 1, pred, 0)
    return pred


def to_csv_bytes(df):
    return df.to_csv(index=False).encode("utf-8")


# ---------------------------------------------------------------- startup
try:
    stores = get_stores()
    load_model()
except Exception as err:
    st.error("Could not load the model or the store data. "
             "Check that the 'model' and 'data' folders contain the required files.")
    st.caption(f"Details: {err}")
    st.stop()

# ---------------------------------------------------------------- sidebar
st.sidebar.markdown('<div class="side-title">Select store</div>', unsafe_allow_html=True)
store_id = st.sidebar.selectbox("Store ID", stores["Store"].tolist(), label_visibility="collapsed")
info = stores.loc[stores["Store"] == store_id].iloc[0]
st.sidebar.markdown(ui.sidebar_profile(info), unsafe_allow_html=True)

# ---------------------------------------------------------------- header
st.markdown(ui.hero(store_id, info), unsafe_allow_html=True)

tab_single, tab_range, tab_batch = st.tabs(["Single day", "Date range", "Batch upload"])

# ---------------------------------------------------------------- tab 1
with tab_single:
    with st.form("single_form"):
        col1, col2 = st.columns(2)
        day = col1.date_input("Date", value=date.today())
        holiday_label = col1.selectbox("State holiday", list(HOLIDAY_OPTIONS))
        promo = col2.checkbox("Promotion running", value=True)
        school = col2.checkbox("School holiday")
        is_open = col2.checkbox("Store open", value=True)
        submitted = st.form_submit_button("Predict sales", type="primary")

    if not submitted:
        st.markdown(ui.empty_state("Set the date and conditions above, then press Predict sales."),
                    unsafe_allow_html=True)
    else:
        base = {
            "Store": store_id,
            "Date": pd.Timestamp(day),
            "StateHoliday": HOLIDAY_OPTIONS[holiday_label],
            "SchoolHoliday": int(school),
            "Open": int(is_open),
        }
        scenarios = pd.DataFrame([{**base, "Promo": 0}, {**base, "Promo": 1}])
        no_promo, with_promo = predict(scenarios, stores)
        selected = with_promo if promo else no_promo

        uplift = with_promo - no_promo
        uplift_pct = uplift / no_promo * 100 if no_promo > 0 else 0
        uplift_note = f"+{uplift:,.0f} ({uplift_pct:.1f}%) vs no promo" if is_open else "Store closed"

        st.markdown(
            ui.kpi_row(
                ui.kpi("Predicted sales", f"{selected:,.0f}",
                       f"{day:%A, %d %B %Y}", tone="primary"),
                ui.kpi("Without promotion", f"{no_promo:,.0f}", "Baseline", delay=90),
                ui.kpi("With promotion", f"{with_promo:,.0f}", uplift_note,
                       tone="positive", delay=180),
            ),
            unsafe_allow_html=True,
        )

        if not is_open:
            st.markdown(ui.note("The store is marked as closed, so predicted sales are zero."),
                        unsafe_allow_html=True)
        elif day.weekday() == 6:
            st.markdown(ui.note("Most stores are closed on Sundays. "
                                "Untick <b>Store open</b> if this store is closed that day."),
                        unsafe_allow_html=True)

# ---------------------------------------------------------------- tab 2
with tab_range:
    with st.form("range_form"):
        col1, col2 = st.columns(2)
        start = col1.date_input("Start date", value=date.today(), key="range_start")
        n_days = col1.slider("Number of days", 7, 60, 14)
        promo_mode = col2.selectbox(
            "Promotion pattern",
            ["Weekdays (Mon-Fri)", "Every day", "No promotion"],
        )
        school_range = col2.checkbox("School holiday during the period", key="range_school")
        close_sundays = col2.checkbox("Treat Sundays as closed", value=True)
        run_range = st.form_submit_button("Generate forecast", type="primary")

    if not run_range:
        st.markdown(ui.empty_state("Choose a period and a promotion pattern to generate a forecast."),
                    unsafe_allow_html=True)
    else:
        days = pd.date_range(start, periods=n_days)
        frame = pd.DataFrame({"Store": store_id, "Date": days})
        weekday = frame["Date"].dt.dayofweek

        if promo_mode == "Every day":
            frame["Promo"] = 1
        elif promo_mode == "No promotion":
            frame["Promo"] = 0
        else:
            frame["Promo"] = (weekday < 5).astype(int)

        frame["StateHoliday"] = "0"
        frame["SchoolHoliday"] = int(school_range)
        frame["Open"] = (~((weekday == 6) & close_sundays)).astype(int)
        frame["Predicted sales"] = predict(frame, stores).round(0)

        total = frame["Predicted sales"].sum()
        open_days = int(frame["Open"].sum())
        best = frame.loc[frame["Predicted sales"].idxmax()]

        st.markdown(
            ui.kpi_row(
                ui.kpi("Total sales", f"{total:,.0f}", f"{n_days} days", tone="primary"),
                ui.kpi("Average per open day", f"{total / max(open_days, 1):,.0f}",
                       f"{open_days} open days", delay=90),
                ui.kpi("Best day", f"{best['Predicted sales']:,.0f}",
                       f"{best['Date']:%a %d %b}", tone="positive", delay=180),
            ),
            unsafe_allow_html=True,
        )
        st.markdown(ui.bar_chart(frame, title=f"Store {store_id} - daily forecast"),
                    unsafe_allow_html=True)

        table = frame[["Date", "Promo", "Open", "Predicted sales"]].copy()
        table["Date"] = table["Date"].dt.strftime("%a %Y-%m-%d")
        with st.expander("Show data table"):
            st.dataframe(table, hide_index=True)
        st.download_button("Download CSV", to_csv_bytes(table),
                           file_name=f"forecast_store_{store_id}.csv", mime="text/csv")

# ---------------------------------------------------------------- tab 3
with tab_batch:
    st.markdown(
        ui.note("Upload a CSV with the columns <b>Store, Date, Promo, StateHoliday, SchoolHoliday</b> "
                "(optional: <b>Open</b>). Dates use the format YYYY-MM-DD."),
        unsafe_allow_html=True,
    )

    template = pd.DataFrame({
        "Store": [store_id] * 3,
        "Date": [(date.today() + timedelta(days=i)).isoformat() for i in range(3)],
        "Promo": [1, 1, 0],
        "StateHoliday": ["0", "0", "0"],
        "SchoolHoliday": [0, 0, 0],
        "Open": [1, 1, 1],
    })
    st.download_button("Download template", to_csv_bytes(template),
                       file_name="template.csv", mime="text/csv")

    upload = st.file_uploader("CSV file", type="csv", label_visibility="collapsed")

    if upload is not None:
        try:
            data = pd.read_csv(upload, dtype={"StateHoliday": str})
        except Exception:
            st.error("Could not read the file. Make sure it is a valid CSV.")
            data = None

        if data is not None:
            problems = []
            missing = [c for c in REQUIRED_COLUMNS if c not in data.columns]
            if missing:
                problems.append(f"Missing columns: {', '.join(missing)}")
            else:
                data["Date"] = pd.to_datetime(data["Date"], errors="coerce")
                data["StateHoliday"] = data["StateHoliday"].astype(str).replace({"0.0": "0"})
                for col in ["Store", "Promo", "SchoolHoliday"]:
                    data[col] = pd.to_numeric(data[col], errors="coerce")

                if data[REQUIRED_COLUMNS].isna().any().any():
                    problems.append("Some rows have empty or invalid values.")
                if not data["StateHoliday"].isin(HOLIDAY_OPTIONS.values()).all():
                    problems.append("StateHoliday must be one of: 0, a, b, c.")
                unknown = sorted(set(data["Store"].dropna().astype(int)) - set(stores["Store"]))
                if unknown:
                    problems.append(f"Unknown store IDs: {unknown[:10]}")
                if len(data) > 100_000:
                    problems.append("File is too large (limit is 100,000 rows).")

            if problems:
                for p in problems:
                    st.error(p)
            else:
                data["Store"] = data["Store"].astype(int)
                if "Open" in data.columns:
                    data["Open"] = pd.to_numeric(data["Open"], errors="coerce").fillna(1)
                data["Predicted sales"] = predict(data, stores).round(0)

                st.markdown(
                    ui.kpi_row(
                        ui.kpi("Rows predicted", f"{len(data):,}", "", tone="primary"),
                        ui.kpi("Total predicted sales", f"{data['Predicted sales'].sum():,.0f}",
                               "", delay=90),
                        ui.kpi("Stores", f"{data['Store'].nunique():,}", "", delay=180),
                    ),
                    unsafe_allow_html=True,
                )
                st.dataframe(data.head(200), hide_index=True)
                st.download_button("Download predictions", to_csv_bytes(data),
                                   file_name="predictions.csv", mime="text/csv")
