from pathlib import Path
import csv,hashlib
root=Path(__file__).resolve().parents[1]
with (root/'Record_Inventory.csv').open('w',newline='') as f:
    w=csv.writer(f);w.writerow(['File','Size (bytes)','SHA256'])
    for folder in ['Records','Images']:
        for p in sorted((root/folder).rglob('*')):
            if p.is_file():
                with p.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
                w.writerow([p.relative_to(root),p.stat().st_size,digest])
