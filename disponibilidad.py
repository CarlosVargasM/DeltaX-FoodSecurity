"""Indicadores territoriales de disponibilidad alimentaria con datos ficticios."""

import json
from dataclasses import dataclass


@dataclass(frozen=True)
class BalanceMensual:
    territorio: str
    mes: str
    produccion_kg: int
    entradas_kg: int
    salidas_kg: int
    perdidas_kg: int
    poblacion: int
    necesidad_kg: int

    def indicadores(self):
        """Calcula oferta neta, oferta por persona y cobertura de la necesidad."""
        if min(self.produccion_kg, self.entradas_kg, self.salidas_kg, self.perdidas_kg) < 0:
            raise ValueError("Los volúmenes deben ser no negativos.")
        if self.poblacion <= 0 or self.necesidad_kg <= 0:
            raise ValueError("La población y la necesidad deben ser positivas.")
        oferta = self.produccion_kg + self.entradas_kg - self.salidas_kg - self.perdidas_kg
        if oferta < 0:
            raise ValueError("Las salidas y pérdidas superan la oferta bruta.")
        return {
            "territorio": self.territorio,
            "mes": self.mes,
            "oferta_neta_kg": oferta,
            "oferta_kg_por_persona": oferta / self.poblacion,
            "cobertura_pct": 100 * oferta / self.necesidad_kg,
        }


EJEMPLOS = (
    BalanceMensual("Territorio ficticio A", "2026-01", 1000, 250, 100, 50, 100, 1000),
    BalanceMensual("Territorio ficticio B", "2026-01", 600, 250, 50, 50, 100, 1000),
)


if __name__ == "__main__":
    resultado = {"datos_sinteticos": True, "indicadores": [balance.indicadores() for balance in EJEMPLOS]}
    print(json.dumps(resultado, ensure_ascii=False, indent=2))
