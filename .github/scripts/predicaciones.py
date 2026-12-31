"""Lee el feed público del canal de YouTube y guarda las últimas prédicas en predicaciones.json."""
import json
import time
import urllib.request
import xml.etree.ElementTree as ET

CANAL = "UCxZuNTsIbVgTFPmpbS5nN9g"  # @ibporsugracia
URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CANAL}"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

req = urllib.request.Request(URL, headers={"User-Agent": "porsugracia-web"})
for intento in range(1, 4):
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raiz = ET.fromstring(r.read())
        break
    except Exception as e:
        if intento == 3:
            raise
        print(f"Intento {intento} falló ({e}); reintentando en {intento * 5}s…")
        time.sleep(intento * 5)

videos = []
for e in raiz.findall("a:entry", NS):
    videos.append({
        "id": e.findtext("yt:videoId", namespaces=NS),
        "titulo": (e.findtext("a:title", namespaces=NS) or "").strip(),
        "fecha": e.findtext("a:published", namespaces=NS),
    })

videos.sort(key=lambda v: v["fecha"] or "", reverse=True)
with open("predicaciones.json", "w", encoding="utf-8") as f:
    json.dump({"canal": CANAL, "videos": videos[:8]}, f, ensure_ascii=False, indent=1)
print(f"{len(videos)} videos en el feed; guardados {min(len(videos), 8)}")
