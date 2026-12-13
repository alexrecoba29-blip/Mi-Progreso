// TABLA OFICIAL DE ALIMENTOS (valores fijos, no se infieren ni se modifican en tiempo de ejecución).
// Por 100 g (o 100 ml) salvo huevo (por unidad de 50 g) y whey (por scoop de 30 g).
// Carbohidratos netos en palta para que P*4 + C*4 + G*9 cuadre con las kcal reales.
export const FOODS = {
  pollo_crudo: { label: 'Pechuga de pollo (en crudo)', unit: 'g', P: 22.5, C: 0, G: 2.6 },
  res_cruda: { label: 'Carne magra de res (en crudo)', unit: 'g', P: 21.5, C: 0, G: 4.5 },
  pescado_crudo: { label: 'Pescado blanco (en crudo)', unit: 'g', P: 20.0, C: 0, G: 1.7 },
  huevo_entero: { label: 'Huevo entero', unit: 'unidades', P: 6.3, C: 0.4, G: 5.0 },
  claras: { label: 'Claras de huevo (en crudo)', unit: 'g', P: 10.9, C: 0.7, G: 0.2 },
  whey: { label: 'Proteína Whey (scoop 30 g)', unit: 'scoop', P: 24.0, C: 2.0, G: 1.5 },
  avena_cruda: { label: 'Avena en hojuelas (cruda)', unit: 'g', P: 13.0, C: 66.0, G: 6.5 },
  arroz_cocido: { label: 'Arroz blanco (cocido)', unit: 'g', P: 2.7, C: 28.2, G: 0.3 },
  papa_cocida: { label: 'Papa sancochada (cocida)', unit: 'g', P: 2.0, C: 20.0, G: 0.1 },
  camote_cocido: { label: 'Camote sancochado (cocido)', unit: 'g', P: 1.4, C: 17.7, G: 0.1 },
  palta: { label: 'Palta Hass', unit: 'g', P: 2.0, C: 2.0, G: 16.0 },
  aceite_oliva: { label: 'Aceite de oliva', unit: 'ml', P: 0, C: 0, G: 92.0 },
  // Solo para el menú generado por IA (el generador local no los usa)
  platano_seda: { label: 'Plátano de seda', unit: 'g', P: 1.1, C: 22.8, G: 0.3 },
  pan_integral: { label: 'Pan integral', unit: 'g', P: 12.9, C: 43.1, G: 4.2 },
  manzana: { label: 'Manzana / fruta fresca', unit: 'g', P: 0.3, C: 13.8, G: 0.2 },
  mantequilla_mani: { label: 'Mantequilla de maní', unit: 'g', P: 25.0, C: 20.0, G: 50.0 },
}

const PER_UNIT = new Set(['unidades', 'scoop'])

// Macros de una cantidad (gramos/ml, o unidades/scoops según el alimento)
export function macrosOf(key, qty) {
  const f = FOODS[key]
  const k = PER_UNIT.has(f.unit) ? qty : qty / 100
  return { p: f.P * k, c: f.C * k, f: f.G * k }
}

export const kcalOf = (m) => m.p * 4 + m.c * 4 + m.f * 9
