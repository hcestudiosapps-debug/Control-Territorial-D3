import struct
import os
import re

DBF_PATH = r"c:\Users\Whoami\Desktop\Control Terriorial\CAMPECHE.DBF"

with open(DBF_PATH, 'rb') as f:
    header = f.read(32)
    version, yy, mm, dd, num_records, header_len, record_len = struct.unpack('<BBBBIHH', header[:12])
    print(f"DBF: {num_records:,} records, header_len={header_len}, record_len={record_len}")
    
    fields = []
    while f.tell() < header_len - 1:
        fb = f.read(1)
        if not fb or fb in (b'\r', b'\x0d'): break
        f_data = fb + f.read(31)
        name = f_data[:11].split(b'\x00')[0].decode('latin1', errors='ignore').strip()
        typ = chr(f_data[11])
        length = f_data[16]
        decimal = f_data[17]
        fields.append((name, typ, length, decimal))
        
    print(f"Total Fields: {len(fields)}")
    for fld in fields:
        print(f"  - {fld[0]:15s} Type: {fld[1]}, Length: {fld[2]}")

    f.seek(header_len)
    matches = []
    
    for i in range(num_records):
        rec_bytes = f.read(record_len)
        if not rec_bytes: break
        if rec_bytes[0] == 0x2A: continue
        offset = 1
        rec = {}
        for name, typ, length, dec in fields:
            val = rec_bytes[offset:offset+length].decode('latin1', errors='replace').strip()
            rec[name] = val
            offset += length
            
        full = f"{rec.get('NOMBRES','')} {rec.get('APE_PAT','')} {rec.get('APE_MAT','')}".upper()
        if 'RODOLFO' in full and 'HAAS' in full:
            matches.append(rec)
        elif 'HAAS' in full:
            if len(matches) < 25:
                matches.append(rec)
                
        if len(matches) >= 30:
            break

    print(f"\nFound {len(matches)} sample records matching 'HAAS' / 'RODOLFO':")
    for m in matches[:10]:
        nombres = m.get('NOMBRES', '')
        ape_pat = m.get('APE_PAT', '')
        ape_mat = m.get('APE_MAT', '')
        identif = m.get('IDENTIF', '')
        calle = m.get('CALLE', '')
        col = m.get('COLONIA', '')
        secc = m.get('SECC', '')
        print(f"  [{identif}] Nombres: '{nombres}' | APE_PAT: '{ape_pat}' | APE_MAT: '{ape_mat}' | Sec: {secc} | {calle} {col}")

