# StoreCast — Rossmann Sales Forecasting

A bilingual (English / العربية) showcase site for a DEPI machine-learning capstone: an end-to-end retail demand forecasting system built on the Kaggle [Rossmann Store Sales](https://www.kaggle.com/competitions/rossmann-store-sales) dataset (1,115 German drug stores, six-week forecast horizon).

The site presents the real notebook results — no mock data — including the champion model, the leaderboard, residual analysis, and the actual 41,088-row submission artifact.

![StoreCast cover](assets/og-cover.png)

## Results at a glance

| Model | Holdout R² | MAE | RMSE |
|---|---|---|---|
| Linear Regression | 26.27% | 1,970.18 | 2,671.48 |
| Polynomial (deg 2) | 21.52% | 1,967.50 | 2,756.19 |
| Random Forest | 83.64% | 873.19 | 1,258.40 |
| CatBoost | 86.33% | 845.38 | 1,150.08 |
| LightGBM | 87.47% | 817.50 | 1,101.08 |
| XGBoost | 89.92% | 723.56 | 987.98 |
| Ensemble (XGB + CB + LGBM) | 89.46% | 742.61 | 1,010.10 |
| XGB + Store Aggregates | 90.25% | 684.94 | 971.67 |
| **XGB + Lag Features** | **92.97%** | **589.47** | **825.06** |

- Split: time-based — train through April 2015, May 2015 for early stopping, June–July 2015 as the untouched holdout (58,611 rows). No random shuffling.
- Features: 29 columns — calendar, promo/holiday interactions, competition tenure, store-level aggregates, `lag_1`, `lag_7`, and 7/28-day rolling means shifted by one day (no leakage; `Customers` dropped).
- Final artifact: 41,088 predictions for 856 stores over 48 days (1 Aug – 17 Sep 2015), blended XGBoost + LightGBM + CatBoost.
- Experiment tracking: MLflow experiment `rossmann-sales-forecasting` with runs `xgb_final` and `xgb_plus_lags`.

## What the site includes

- Animated canvas hero with a scanning live-sales signal.
- Real EDA figures extracted from the notebook (promo sawtooth, weekly rhythm, seasonality, holidays, store types, competition).
- Feature-engineering bento and a code card showing the leakage-safe lag pipeline.
- Interactive model leaderboard switchable between R², MAE and RMSE.
- Evaluation: holdout gauge, predicted-vs-actual scatter and residual distribution, mean absolute error by weekday, hardest stores.
- "Submission artifact" chart built from the real `predictions_v4.csv` — daily average and full prediction distribution.
- MLflow run cards and a score-climb timeline.
- Stack, deliverables, and the optional Azure ML roadmap.
- Full Arabic translation with RTL layout, `localStorage` language persistence, reduced-motion support, keyboard-friendly tabs.

## Project structure

```
rossmann-showcase/
├── index.html          # single-page site, all copy in data-i18n attributes
├── styles.css          # dark glass theme, RTL rules, responsive breakpoints
├── script.js           # i18n, animations, charts, interactions
├── assets/
│   ├── eda/            # matplotlib figures exported from the notebook
│   └── og-cover.png    # 1200×630 social preview
└── README.md
```

No build step, no dependencies, no framework — plain HTML/CSS/JS.

## Run locally

```bash
cd rossmann-showcase
python -m http.server 8137
# open http://localhost:8137
```

Any static server works. Opening `index.html` directly also works in most browsers, but a server is recommended so fonts and images load exactly as deployed.

## Deploy on GitHub Pages

1. Push this folder to a GitHub repository (you can keep the site at the repo root or under `docs/`).
2. In the repository: **Settings → Pages → Build and deployment**.
3. Source: **Deploy from a branch**, branch `main`, folder `/ (root)` (or `/docs`).
4. The site publishes at `https://<username>.github.io/<repo>/`.

## Before publishing, replace

- **GitHub links** — three `href="https://github.com/"` placeholders in `index.html` (header, hero, final CTA). Point them at the repository.
- **`og:image`** — currently a relative path. For best previews on Twitter/LinkedIn, change it to the absolute deployed URL: `https://<username>.github.io/<repo>/assets/og-cover.png`.
- **Kaggle** — the competition link is correct; optionally add a link to your submitted notebook on your Kaggle profile.

## Reproducibility

The source notebook (`depi-project.ipynb`) contains the full pipeline: cleaning and validation, EDA, feature engineering, the model arena, residual diagnostics, MLflow logging, and submission generation. `predictions_v4.csv` is the file visualized in the Forecast section.

## Data & credits

Dataset: Kaggle Rossmann Store Sales (2015), provided by Rossmann. EDA figures are the original matplotlib outputs from the notebook; the site's forecast chart is derived from the real submission file. Built with Python, pandas, scikit-learn, XGBoost, LightGBM, CatBoost, matplotlib/seaborn and MLflow.
