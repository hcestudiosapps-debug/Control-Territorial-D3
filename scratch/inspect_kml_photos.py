import re
import os

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
kml_path = os.path.join(WORKSPACE, 'GESTIONES D3 V2.kml')

if os.path.exists(kml_path):
    with open(kml_path, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    placemarks = re.findall(r'<Placemark[\s\S]*?</Placemark>', content)
    print('Total placemarks in KML:', len(placemarks))
    for idx, p in enumerate(placemarks):
        imgs = re.findall(r'src=["\'](data:image/[^"\']+)["\']', p)
        name_m = re.search(r'<name>([\s\S]*?)</name>', p)
        name = name_m.group(1).strip() if name_m else f'Placemark {idx+1}'
        if imgs:
            print(f'Placemark {idx+1} [{name}]: {len(imgs)} photos found!')
else:
    print('KML file not found!')
