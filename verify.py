import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent
for row in (root/'SHA256SUMS').read_text().splitlines():
    digest,path=row.split('  ',1)
    if hashlib.sha256((root/path).read_bytes()).hexdigest()!=digest:
        raise SystemExit('Mismatch '+path)
site=root
meta=json.loads((site/'public_data_manifest.json').read_text())
data=site/'public_data'
for path,digest in meta['sha256'].items():
    if hashlib.sha256((data/path).read_bytes()).hexdigest()!=digest:
        raise SystemExit('Snapshot mismatch '+path)
atlas=json.loads((data/'atlas.json').read_text())
for key,count in meta['rows'].items():
    rows=atlas[key]
    assert len(rows)==count,key
    if rows and 'id' in rows[0]:
        assert len({r['id'] for r in rows})==count,key
assert not json.loads((data/'admin.geojson').read_text())['features']
assert meta['geometry']=='disabled' and meta['thematic_layer']=='DataV 100000_full'
layer=(site/'regions.json').read_bytes()
assert hashlib.sha256(layer).hexdigest()==meta['layer_hash']
assert len(json.loads(layer)['features'])==35
print('OK',len(meta['sha256']),'snapshot checksums,',len(atlas['projects']),'project records, map checksum')
