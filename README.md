# Rossmann Sales Forecast

Streamlit app that serves the XGBoost sales model trained in `depi-project.ipynb`.

## Structure

```
rossmann-app/
├── app.py
├── features.py
├── ui.py
├── requirements.txt
├── .streamlit/config.toml
├── data/store.csv
└── model/
    ├── xgb_model.ubj.gz
    └── meta.json
```

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
streamlit run app.py
```

## Deploy

Push the folder to a GitHub repository, then create an app on
https://share.streamlit.io and point it to `app.py`.
