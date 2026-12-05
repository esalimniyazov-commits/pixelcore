# js/dict.js oxiriga 3.0 kalitlarini qo'shadi (qayta ishga tushirsa eski 3.0 blokini almashtiradi). uz matnlari oddiy lotinda yoziladi va yangi alifboga o'tkaziladi.
import re, json, sys

def uz_new(text):
    keep=[]
    text=re.sub(r"reCAPTCHA|App Check",lambda m:(keep.append(m.group()),"\x00%d\x00"%(len(keep)-1))[1],text,flags=re.I)
    text=re.sub(r"[oO][’‘ʻʼ'ʽ]",lambda m:"Ö" if m.group()[0]=="O" else "ö",text)
    text=re.sub(r"[gG][’‘ʻʼ'ʽ]",lambda m:"Ğ" if m.group()[0]=="G" else "ğ",text)
    text=re.sub(r"sh",lambda m:"Ş" if m.group()[0]=="S" else "ş",text,flags=re.I)
    text=re.sub(r"ch",lambda m:"Ç" if m.group()[0]=="C" else "ç",text,flags=re.I)
    return re.sub(r"\x00(\d+)\x00",lambda m:keep[int(m.group(1))],text)
from importlib.machinery import SourceFileLoader
mods=[SourceFileLoader(n,p).load_module() for n,p in (("d1","tools/dict_v3_src.py"),("d2","tools/dict_v3_admin_src.py")) if __import__("os").path.exists(p)]
K={}
for m in mods: K.update(m.K)
p="js/dict.js"; s=open(p,encoding="utf8").read()
s=re.sub(r"/\* 3\.0 \*/.*?/\* 3\.0 END \*/\n","",s,flags=re.S)
lines=["/* 3.0 */"]
for k,(uz,ru,en) in K.items():
    lines.append("%s:[%s,%s,%s],"%(json.dumps(k,ensure_ascii=False),json.dumps(uz_new(uz),ensure_ascii=False),json.dumps(ru,ensure_ascii=False),json.dumps(en,ensure_ascii=False)))
lines.append("/* 3.0 END */\n")
i=s.rstrip().rfind("};")
s=s[:i]+"\n".join(lines)+s[i:]
open(p,"w",encoding="utf8").write(s); print(len(K),"kalit qo'shildi")
