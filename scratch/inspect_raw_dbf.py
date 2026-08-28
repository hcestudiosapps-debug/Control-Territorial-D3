import struct
import os

DBF_PATH = r"c:\Users\Whoami\Desktop\Control Terriorial\CAMPECHE.DBF"

with open(DBF_PATH, 'rb') as f:
    header = f.read(32)
    version, yy, mm, dd, num_records, header_len, record_len = struct.unpack('<BBBBIHH', header[:12])
    print(f"Total Records: {num_records:,}, Header Length: {header_len}, Record Length: {record_len}")
    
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
        
    print("\nExact DBF Fields in CAMPECHE.DBF:")
    for fld in fields:
        print(f"  Field: {fld[0]:15s} | Type: {fld[1]} | Length: {fld[2]}")

    # Inspect the 4 Rodolfo Haas records in the raw DBF
    f.seek(header_len)
    haas_records = []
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
            rec['_dbf_row_index'] = i + 1
            haas_records.append(rec)
            
    print(f"\nRaw data for {len(haas_records)} 'Rodolfo Haas' records directly from DBF:")
    for r in haas_records:
        print("--------------------------------------------------")
        for k, v in r.items():
            print(f"  {k:15s} : '{v}'")

