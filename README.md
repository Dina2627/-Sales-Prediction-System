# Rossmann Sales Forecasting

Daily sales forecasts for 1,115 Rossmann stores, from cleaning and EDA through feature engineering, model comparison, ensembling and a deployed Streamlit app. Graduation project of the DEPI (Rowad) machine learning track, November to December 2026.

- Live app: https://depi-rossmann-sales-forecast.streamlit.app/
- Notebook: [open in Colab](https://colab.research.google.com/drive/1Ql2pOue-N19FbYNsv0Pc82KJbwRYwU-t?usp=sharing) or [depi-project.ipynb](depi-project.ipynb) in this repo
- Data: [Rossmann Store Sales, Kaggle](https://www.kaggle.com/c/rossmann-store-sales/data)

## The problem

Rossmann plans stock and staff per store per day. Order too little and the shelves empty; order too much and capital sits in the warehouse. The task in this project is to forecast daily sales for every store in the test set over a 48-day horizon, 1 August to 17 September 2015, and to score it with RMSPE, the metric the Kaggle competition uses.

## Results

| Metric | Value |
| --- | --- |
| Best Kaggle private RMSPE | 0.11193 |
| First submission, for comparison | 0.13820 |
| Previous best before the final run | 0.1147 |
| Holdout R², XGBoost, June to July 2015 | 89.84% |
| Holdout MAE / RMSE | 689 / 992 |
| Stores covered | 1,115 |
| Forecast horizon | 48 days (41,088 rows, 856 stores) |

On the private leaderboard that score placed **42nd of about 3,500 teams**.

The Kaggle score is a private leaderboard RMSPE on the competition's test set. The holdout numbers come from a separate time-based split inside the training data: the last two months of history are never used for training or for early stopping, so they measure the model the way the competition does.

## Data

Download from [Kaggle](https://www.kaggle.com/c/rossmann-store-sales/data).

| File | Rows | Contents |
| --- | --- | --- |
| `train.csv` | 1,017,209 | Daily sales per store, 1 January 2013 to 31 July 2015, 1,115 stores |
| `store.csv` | 1,115 | Store type, assortment, competition distance and opening date, Promo2 participation |
| `test.csv` | 41,088 | 856 stores over 48 days, 1 August to 17 September 2015 |
| `sample_submission.csv` | 41,088 | Submission template |

`train.csv` and `sample_submission.csv` are not in this repo because of size. `store.csv` and `test.csv` are, under `rossmann-app/data/`, so the app can run without the full training set.

Fields worth knowing before reading the code:

- `Sales` is zero on days a store is closed. Closed days are 172,817 of the 1,017,209 rows, and they are removed before modelling, because a forecast of zero for a closed shop is not a prediction.
- `Customers` is dropped. It is only known after the day ends, and it correlates 0.82 with `Sales`, so keeping it would leak the target.
- `Promo` alternates roughly week on, week off. It is the strongest single column in the feature screen: on its own it explains 17.25% of holdout variance, and by mutual information it ranks second only to store identity.
- `StateHoliday` uses `0`, `a` (public), `b` (Easter), `c` (Christmas).

## Approach

### 1. Cleaning

- Kept open days with recorded sales: 844,338 rows out of 1,017,209.
- Removed 172,817 closed days (`Open = 0`). They never carry sales.
- 54 open days recorded zero sales. They are dropped from training.
- `CompetitionDistance` has 3 missing values, filled with 100,000 metres, meaning "no competitor nearby".
- `Promo2SinceWeek`, `Promo2SinceYear` and `PromoInterval` are empty for stores outside the continuous promotion. Filled with 0 and `"None"`.
- Stores with a competitor distance but no competition opening date are kept and flagged with `CompetitionDateMissing` instead of dropped.
- `StateHoliday` arrives mixed as `0` and `0.0` after a CSV round trip. Normalised to a single string code before encoding.

### 2. EDA

The notebook answers the questions the business would ask, with a chart and a written conclusion for each:

- Sales are right-skewed, most open days land between 4,000 and 9,000.
- Sunday is the closing day for most stores, so weekly averages hide a real pattern unless closed days are excluded.
- The sawtooth in weekly sales is the bi-weekly promotion cycle, not noise.
- December is the strongest month, January the weakest.
- State holidays look negative only because 97% of stores are shut. Among stores that stay open, sales rise.
- Store type `b` averages roughly three times the sales of the other types, but there are only 17 of them, and their product assortment exists only inside that type, so type and assortment cannot be separated.
- Competition distance has almost no linear relation to sales. Dense city locations have both high sales and nearby competitors.
- Of 188 stores where a competitor opened during the data window, 92 went up and 96 went down. No clear direction.
- Promo2 renewal months average 6,492 against 6,593 for ordinary months. Promo2 alone does not move sales.

### 3. Feature engineering

Calendar: `DayOfWeek`, `Year`, `Month`, `Day`, `Week`, `IsWeekend`, `DayOfYear`, `Quarter`, `Month_sin`, `Month_cos`.

Holidays and promotions: `IsStateHoliday`, `IsHoliday`, and three interaction terms, `PromoStateHoliday`, `PromoSchoolHoliday`, `PromoHoliday`, plus `IsPromo2Month`.

Competition: `CompetitionOpenMonths`, `CompetitionDateMissing`, `LogCompDist`.

Categorical: one-hot encoding with the first level dropped for `StateHoliday`, `StoreType` and `Assortment`.

Store history, the largest single gain: `Hist_Store_DOW_Promo_Mean` (mean sales for that store, day of week and promotion state) and `Hist_Store_Sales_Std`, both computed from training rows only. Adding them moved the holdout R² from 89.92% to 90.36% and cut MAE from 723.56 to 703.96. This is what lets the model behave like a per-store forecast instead of one global curve.

Store interactions: `Store_Dow` and `Store_Promo`, integer keys that let the trees split on a store and a weekday in one step.

Lag and rolling features: `lag_1`, `lag_7`, `roll_7`, `roll_28`, built with a shift so no row sees its own target. They lift the holdout to R² 92.97%, but only as a one-step-ahead experiment. On the real 48-day horizon there are no observed sales inside the window to shift from, so they are kept out of the submission path. The notebook says this where the features are defined.

### 4. Models compared

Time-based split, no shuffling:

| Split | Rows | Period |
| --- | --- | --- |
| Train | 759,848 | January 2013 to April 2015 |
| Early stopping | 25,879 | May 2015 |
| Holdout | 58,611 | June and July 2015 |

Eleven configurations were scored on the holdout:

| Model | MAE | RMSE | R² (%) |
| --- | --- | --- | --- |
| XGBoost + store history | 703.96 | 965.94 | 90.36 |
| XGBoost + store aggregations | 684.94 | 971.67 | 90.25 |
| XGBoost | 723.56 | 987.98 | 89.92 |
| Ensemble (XGB + CatBoost + LightGBM) | 742.61 | 1,010.10 | 89.46 |
| LightGBM | 817.50 | 1,101.08 | 87.47 |
| CatBoost | 845.38 | 1,150.08 | 86.33 |
| Random Forest | 873.19 | 1,258.40 | 83.64 |
| Extra Trees | 973.00 | 1,419.21 | 79.19 |
| Ridge Regression | 1,970.36 | 2,671.24 | 26.28 |
| Linear Regression | 1,970.18 | 2,671.48 | 26.27 |
| Polynomial Regression (degree 2) | 1,967.50 | 2,756.19 | 21.52 |

The linear models stall at 26% because the relation between calendar, promotion, store and sales is not additive. That gap is the reason the project is tree-based, and it is measured rather than assumed: mutual information per feature and single-feature R² are computed in the notebook before any model is trained.

The model exported to the app is the plain XGBoost `xgb_final` fit on the split above, with 29 features after encoding. On the holdout it scores MAE 689.16, RMSE 991.62 and R² 89.84. The notebook records best iteration 1674 for that fit; the exported `meta.json` records 1163, from a later re-run of the same configuration.

### 5. Ensembling and the submission path

Validation blending was tried first: 0.5 XGBoost, 0.3 CatBoost, 0.2 LightGBM, R² 89.46. On the holdout it sits slightly below XGBoost alone, but it scored better on the leaderboard, which is the split that counts.

The submission path trains on `log1p(Sales)`, because RMSPE punishes errors in proportion to the true value, so relative error is what needs to be small:

- Three libraries trained on the same features: XGBoost, LightGBM, CatBoost.
- Blend 0.45 XGBoost, 0.35 LightGBM, 0.20 CatBoost, then a 0.985 calibration factor, then `expm1` back to sales units.
- Closed stores are written as zero, which is exact and removes them from the error.
- v4: multi-seed XGBoost (seeds 42 and 2025) with the extra features `DayOfYear`, `Quarter`, `Month_sin`, `Month_cos`, `LogCompDist`, `Store_Dow`, `Store_Promo`.
- v5: the same pipeline plus per-store outlier trimming, cutting each store's own 1st and 99.5th percentile of sales, which leaves 831,083 training rows and stops a handful of extreme days from dominating a relative-error metric.
- Final file: 0.50 x v4 + 0.50 x v5, written as `predictions_final_blend.csv`.

### 6. Experiment tracking

MLflow runs locally with the experiment `rossmann-sales-forecasting`. Two runs are logged, `xgb_final` and `xgb_plus_lags`, each with parameters, holdout MAE, RMSE and R², train R² and the fitted model. The run table is printed in the notebook.

### 7. Evaluation beyond the score

Residual against predicted values, the ten worst stores by mean absolute error, MAE by day of week, and the share of predictions within 500 units of the truth. The point is to see where the model fails, not only how much.

## The app

https://depi-rossmann-sales-forecast.streamlit.app/

A Streamlit app that serves the exported XGBoost booster. Three tabs:

1. **Single day.** Pick a store and a date, set promotion, holiday, school holiday and open status. The app returns the forecast plus a counterfactual: the same day without a promotion, and the uplift in units and percent.
2. **Date range.** Forecast 7 to 60 days with a promotion pattern (weekdays, every day, none), Sundays optionally closed. Shows total sales, average per open day, the best day, a daily bar chart and a CSV download.
3. **Batch upload.** Upload a CSV with `Store, Date, Promo, StateHoliday, SchoolHoliday` (optionally `Open`), up to 100,000 rows. The app validates columns, dates, store IDs and holiday codes, then returns predictions and a CSV.

The sidebar shows the selected store's type, assortment, competition distance and Promo2 status, so the inputs are readable without opening the data file. Feature building at inference uses `features.py`, the same function shape as training, which is the main defence against train and serve drift.

`rossmann-showcase/` holds a static single-page version of the project story with eleven exported EDA charts, for reading the analysis without opening the notebook.

## Repository structure

```
.
├── app.py                      Streamlit entry point at the repo root
├── ui.py                       Layout, KPI cards and the bar chart (HTML and CSS)
├── features.py                 build_features(): the training-time feature pipeline
├── export_model_cell.py        Notebook cell that exports the booster and meta.json
├── requirements.txt            App dependencies
├── depi-project.ipynb          Full analysis, modelling and submission notebook, outputs saved
├── rossmann-app/
│   ├── app.py                  The same app files, mirrored here
│   ├── features.py
│   ├── export_model_cell.py
│   ├── data/
│   │   ├── store.csv           1,115 stores
│   │   └── test.csv            41,088 rows to forecast
│   └── model/
│       └── meta.json           Feature order and best iteration of the exported booster
└── rossmann-showcase/
    └── rossmann-showcase/
        ├── index.html          Static project story
        ├── script.js
        ├── styles.css
        └── assets/eda/         Eleven EDA figures
```

## Running it

### The app

The trained booster is not committed: it is tens of megabytes, and it is reproducible from the notebook. Export it once.

1. Download `train.csv` and `store.csv` from [Kaggle](https://www.kaggle.com/c/rossmann-store-sales/data).
2. Open the notebook, [in Colab](https://colab.research.google.com/drive/1Ql2pOue-N19FbYNsv0Pc82KJbwRYwU-t?usp=sharing) or `depi-project.ipynb` here, and run it through the cell that trains `xgb_final`, then run `export_model_cell.py` as the next cell. It writes `xgb_model.ubj`, `xgb_model.ubj.gz` and `meta.json`.
3. Place the data and model where the app expects them, from the repo root:

```bash
mkdir -p data model
cp rossmann-app/data/store.csv data/
cp rossmann-app/model/meta.json model/
cp /path/to/xgb_model.ubj.gz model/
```

4. Install and run:

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
streamlit run app.py
```

`app.py` imports `ui.py` and `features.py` from the same folder, so run it from the repo root. Without `model/xgb_model.ubj.gz` the app stops at load time with a message saying so.

### The notebook

Run on Kaggle with the competition attached. The notebook reads from `/kaggle/input/competitions/rossmann-store-sales/`. Beyond `requirements.txt`, it needs `scikit-learn`, `lightgbm`, `catboost`, `matplotlib`, `seaborn`, `mlflow` and `joblib`. A full run trains the comparison table, the lag experiment, the MLflow runs, the submission file and the v4 and v5 blends.

## Limits

- The lag and rolling features cannot be used for the real 48-day horizon, because no sales are observed inside the window. They are reported as a one-step-ahead experiment, not as a forecasting result.
- Ensemble weights were set by hand and checked on the leaderboard, not optimised.
- Holdout R² and Kaggle RMSPE are different measures on different data. They are reported side by side, not combined.
- The app serves the single XGBoost model, not the blend, so its output will differ slightly from the submitted file.
- The notebook's explanatory notes are partly in Arabic; the code, outputs and results are in English.

## Team

Five people on the DEPI (Rowad) machine learning track, November to December 2026. Work was split by phase: data cleaning and EDA, feature engineering, baseline and model building, evaluation and improvement, deployment and presentation, with the notebook reviewed end to end by the team before submission.
