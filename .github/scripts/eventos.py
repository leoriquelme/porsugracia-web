"""Lee el calendario público de Google de la iglesia y guarda las próximas actividades en eventos.json."""
import datetime as dt
import json
import sys
import urllib.request
from zoneinfo import ZoneInfo

import icalendar
import recurring_ical_events

CAL = "4d019e38d0ce7faa764ace63677f1dc757df7c468cc97c7264cc3d19c4763fdc@group.calendar.google.com"
URL = "https://calendar.google.com/calendar/ical/" + CAL.replace("@", "%40") + "/public/basic.ics"
TZ = ZoneInfo("America/Santiago")
DIAS = 60      # cuántos días hacia adelante
MAXIMO = 12    # cuántas actividades guardar

if len(sys.argv) > 1:  # para probar con un archivo local
    datos = open(sys.argv[1], "rb").read()
else:
    req = urllib.request.Request(URL, headers={"User-Agent": "porsugracia-web"})
    with urllib.request.urlopen(req, timeout=30) as r:
        datos = r.read()

cal = icalendar.Calendar.from_ical(datos)
ahora = dt.datetime.now(TZ)
hoy = ahora.date()
eventos = []
for e in recurring_ical_events.of(cal).between(hoy, hoy + dt.timedelta(days=DIAS)):
    ini = e.get("DTSTART").dt
    fin = e.get("DTEND").dt if e.get("DTEND") else ini
    todo_el_dia = not isinstance(ini, dt.datetime)
    if todo_el_dia:
        inicio = ini.isoformat()
        termino = (fin - dt.timedelta(days=1)).isoformat() if fin > ini else ini.isoformat()
        if dt.date.fromisoformat(termino) < hoy:
            continue
    else:
        ini, fin = ini.astimezone(TZ), fin.astimezone(TZ)
        if fin < ahora:
            continue
        inicio, termino = ini.isoformat(), fin.isoformat()
    eventos.append({
        "titulo": str(e.get("SUMMARY", "")).strip(),
        "inicio": inicio,
        "termino": termino,
        "todo_el_dia": todo_el_dia,
        "lugar": str(e.get("LOCATION", "")).strip(),
    })

eventos.sort(key=lambda x: x["inicio"])
with open("eventos.json", "w", encoding="utf-8") as f:
    json.dump({"eventos": eventos[:MAXIMO]}, f, ensure_ascii=False, indent=1)
print(f"{len(eventos)} actividades próximas; guardadas {min(len(eventos), MAXIMO)}")
