"""Genera una publicación estática de cohortes ficticias predefinidas."""

import json
from dataclasses import replace
from pathlib import Path

from disponibilidad import EJEMPLOS

MIN_HOGARES = 10
CESTA_CLP = 50000
# Presupuestos mensuales ficticios. El orden no identifica ni vincula hogares.
COHORTES = (
    ("demo:territory-a", replace(EJEMPLOS[0], mes="2025-12", produccion_kg=800), (40000,) * 5 + (60000,) * 5),
    ("demo:territory-a", EJEMPLOS[0], (40000,) * 3 + (50000,) * 7),
    ("demo:territory-b", replace(EJEMPLOS[1], mes="2025-12", produccion_kg=500), (40000,) * 6 + (60000,) * 4),
    ("demo:territory-b", EJEMPLOS[1], (40000,) * 3 + (60000,) * 4),
)


def acceso(presupuestos, costo_cesta):
    """Publica el tamaño y la proporción solo para cohortes de tamaño suficiente."""
    if costo_cesta <= 0 or any(presupuesto < 0 for presupuesto in presupuestos):
        raise ValueError("La cesta debe costar más de cero y los presupuestos deben ser no negativos.")
    hogares = len(presupuestos)
    if hogares < MIN_HOGARES:
        return {"hogares": None, "acceso_pct": None}
    cubren_cesta = sum(presupuesto >= costo_cesta for presupuesto in presupuestos)
    return {"hogares": hogares, "acceso_pct": 100 * cubren_cesta / hogares}


def publicacion():
    return {
        "source": "demo",
        "method": "fixed-cohort-price-ratio-v1",
        "confidence": None,
        "rows": [
            {
                **balance.indicadores(),
                "territory_id": territory_id,
                "territory_version": 1,
                **acceso(presupuestos, CESTA_CLP),
            }
            for territory_id, balance, presupuestos in COHORTES
        ],
    }


if __name__ == "__main__":
    salida = Path(__file__).resolve().parent / "site" / "data.json"
    salida.parent.mkdir(exist_ok=True)
    salida.write_text(json.dumps(publicacion(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
