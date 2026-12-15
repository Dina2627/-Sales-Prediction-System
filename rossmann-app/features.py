"""Feature engineering for the Rossmann sales model.

The logic mirrors `basic_features()` from the training notebook, so the app
builds exactly the same columns the model was trained on.
"""
import numpy as np
import pandas as pd

MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"]

DROP_COLS = ["Id", "Date", "Customers", "Open", "PromoInterval",
             "CompetitionOpenSinceMonth", "CompetitionOpenSinceYear"]


def load_store(path):
    """Read store.csv and apply the same cleaning used in the notebook."""
    store = pd.read_csv(path)
    store["CompetitionDistance"] = store["CompetitionDistance"].fillna(100000)
    store["Promo2SinceWeek"] = store["Promo2SinceWeek"].fillna(0)
    store["Promo2SinceYear"] = store["Promo2SinceYear"].fillna(0)
    store["PromoInterval"] = store["PromoInterval"].fillna("None")
    return store


def build_features(df, store):
    """df needs: Store, Date, Promo, StateHoliday, SchoolHoliday."""
    out = df.merge(store, on="Store", how="left")
    out.index = df.index

    date = pd.to_datetime(out["Date"])
    out["DayOfWeek"] = date.dt.dayofweek + 1          # Monday = 1 ... Sunday = 7
    out["Year"], out["Month"], out["Day"] = date.dt.year, date.dt.month, date.dt.day
    out["Week"] = date.dt.isocalendar().week.astype(int)
    out["IsWeekend"] = (date.dt.dayofweek >= 5).astype(int)

    holiday = out["StateHoliday"].astype(str).replace({"0.0": "0"})
    out["IsStateHoliday"] = (holiday != "0").astype(int)
    out["IsHoliday"] = ((out["IsStateHoliday"] == 1) | (out["SchoolHoliday"] == 1)).astype(int)
    out["PromoStateHoliday"] = out["Promo"] * out["IsStateHoliday"]
    out["PromoSchoolHoliday"] = out["Promo"] * out["SchoolHoliday"]
    out["PromoHoliday"] = out["Promo"] * out["IsHoliday"]

    out["IsPromo2Month"] = [
        int(p == 1 and MONTH_ABBR[m - 1] in str(iv).split(","))
        for p, iv, m in zip(out["Promo2"], out["PromoInterval"], out["Month"])
    ]

    months = ((out["Year"] - out["CompetitionOpenSinceYear"]) * 12
              + (out["Month"] - out["CompetitionOpenSinceMonth"]))
    out["CompetitionDateMissing"] = months.isna().astype(int)
    out["CompetitionOpenMonths"] = months.clip(lower=0).fillna(-1)

    out["StateHoliday"] = pd.Categorical(holiday, categories=["0", "a", "b", "c"])
    out["StoreType"] = pd.Categorical(out["StoreType"], categories=list("abcd"))
    out["Assortment"] = pd.Categorical(out["Assortment"], categories=list("abc"))
    out = pd.get_dummies(out, columns=["StateHoliday", "StoreType", "Assortment"],
                         drop_first=True)

    return out.drop(columns=DROP_COLS, errors="ignore")
