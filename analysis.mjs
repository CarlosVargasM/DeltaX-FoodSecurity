import { label, number } from './csv.mjs';

export function analyze(input) {
    const rows = input.map((row, i) => {
        const surveyed = number(row, 'hogares_encuestados', i, { integer: true, min: 1 });
        const insecure = number(row, 'hogares_inseguros', i, { integer: true, max: surveyed });
        return [label(row, 'comunidad', i), label(row, 'fecha', i), label(row, 'metodo', i),
            surveyed, insecure, 100 * insecure / surveyed, label(row, 'fuente', i)];
    });
    return {
        columns: ['Comunidad', 'Fecha', 'Método', 'Hogares encuestados', 'Hogares en inseguridad', 'Proporción muestral (%)', 'Fuente'],
        rows, summary: rows.length + ' mediciones de hogares encuestados',
    };
}
