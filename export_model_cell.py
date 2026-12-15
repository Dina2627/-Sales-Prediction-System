# Run this cell in the notebook right after the cell that trains `xgb_final`
# (the one that also creates rossmann_sales_pipeline.pkl).
import gzip
import json
import os
import shutil

out_dir = '/kaggle/working/model'
os.makedirs(out_dir, exist_ok=True)

booster = xgb_final.get_booster()
booster.save_model(f'{out_dir}/xgb_model.ubj')

# compressed copy, so the file stays under GitHub's 100 MB limit
with open(f'{out_dir}/xgb_model.ubj', 'rb') as src, \
        gzip.open(f'{out_dir}/xgb_model.ubj.gz', 'wb', compresslevel=9) as dst:
    shutil.copyfileobj(src, dst)

with open(f'{out_dir}/meta.json', 'w') as f:
    json.dump({
        'features': list(booster.feature_names),
        'best_iteration': int(xgb_final.best_iteration),
    }, f, indent=2)

for name in os.listdir(out_dir):
    print(name, round(os.path.getsize(f'{out_dir}/{name}') / 1e6, 1), 'MB')
