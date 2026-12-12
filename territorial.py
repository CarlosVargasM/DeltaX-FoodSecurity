"""Validate observed food-security results against the canonical cooperative master."""
import json
from pathlib import Path
from urllib.request import urlopen
ROOT = Path(__file__).resolve().parent
MIN_HOGARES = 10

def acceso(presupuestos, costo_cesta):
    """Publica el tamaño y la proporción solo para cohortes de tamaño suficiente."""
    if costo_cesta <= 0 or any(presupuesto < 0 for presupuesto in presupuestos):
        raise ValueError("La cesta debe costar más de cero y los presupuestos deben ser no negativos.")
    hogares = len(presupuestos)
    if hogares < MIN_HOGARES:
        return {"hogares": None, "acceso_pct": None}
    cubren_cesta = sum(presupuesto >= costo_cesta for presupuesto in presupuestos)
    return {"hogares": hogares, "acceso_pct": 100 * cubren_cesta / hogares}

def load_master():
    config = json.loads((ROOT / "site/registry.json").read_text(encoding="utf-8"))
    with urlopen(config["master_url"], timeout=30) as response:
        rows = json.load(response)
    expected = {f"SV-{i:02d}" for i in range(1, 26)}
    if not isinstance(rows, list) or len(rows) != 25 or {r["id"] for r in rows} != expected:
        raise ValueError("Invalid cooperative master")
    return rows

def publicacion(master=None, payload=None):
    """Preserve observed results only; never generate example measurements."""
    if master is None:
        master = load_master()
    if payload is None:
        payload = json.loads((ROOT / "site/data.json").read_text(encoding="utf-8"))
    ids = {r["id"] for r in master}
    rows = payload["rows"]
    source = payload.get("source")
    if not isinstance(rows, list) or source == "demo" or (rows and (not isinstance(source, str) or not source.strip())):
        raise ValueError("Invalid operational results")
    keys = set()
    for row in rows:
        key = (row["territory_id"], row["territory_version"], row["mes"])
        if key[0] not in ids or key[1] != 1 or key in keys:
            raise ValueError("Invalid or repeated cooperative observation")
        keys.add(key)
    return payload

if __name__ == "__main__":
    master = load_master()
    data = publicacion(master)
    print(f"Cooperativas: {len(master)}; observaciones reales: {len(data['rows'])}")
