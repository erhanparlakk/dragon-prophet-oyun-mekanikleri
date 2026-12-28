"""Uretilen modeli oyuna tasir: python3 tasi.py <uretim klasoru> <oyun/model> <tur...>  (.bin -> .json, dokular)"""
import sys,json,base64,shutil
a,b=sys.argv[1:3]
for t in sys.argv[3:]:
    open(f'{b}/{t}.json','w').write(json.dumps({'b':base64.b64encode(open(f'{a}/{t}.bin','rb').read()).decode()}))
    for q in'rn': shutil.copy(f'{a}/{t}_{q}.jpg',b)
