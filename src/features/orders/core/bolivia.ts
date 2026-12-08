// Departamentos de Bolivia y sus ciudades principales para los datos de entrega.
// El departamento se elige de esta lista; las ciudades son solo sugerencias (se
// puede escribir cualquier otra población).

const CITIES: Record<string, readonly string[]> = {
  Beni: ["Trinidad", "Riberalta", "Guayaramerín", "San Borja", "Rurrenabaque", "Santa Ana del Yacuma", "San Ignacio de Moxos", "Reyes"],
  Chuquisaca: ["Sucre", "Monteagudo", "Camargo", "Tarabuco", "Padilla", "Villa Serrano", "Yotala"],
  Cochabamba: ["Cochabamba", "Sacaba", "Quillacollo", "Tiquipaya", "Colcapirhua", "Vinto", "Sipe Sipe", "Punata", "Cliza", "Villa Tunari", "Chimoré", "Shinahota", "Ivirgarzama"],
  "La Paz": ["La Paz", "El Alto", "Viacha", "Achocalla", "Mecapaca", "Caranavi", "Coroico", "Copacabana", "Achacachi", "Patacamaya"],
  Oruro: ["Oruro", "Huanuni", "Challapata", "Caracollo"],
  Pando: ["Cobija", "Porvenir"],
  Potosí: ["Potosí", "Villazón", "Tupiza", "Uyuni", "Llallagua", "Uncía", "Betanzos"],
  "Santa Cruz": ["Santa Cruz de la Sierra", "Montero", "Warnes", "La Guardia", "Cotoca", "El Torno", "Porongo", "Camiri", "Yapacaní", "Mineros", "Portachuelo", "San Julián", "San Ignacio de Velasco", "San José de Chiquitos", "Concepción", "Roboré", "Puerto Suárez", "Puerto Quijarro", "Vallegrande", "Samaipata", "Buena Vista"],
  Tarija: ["Tarija", "Yacuiba", "Villa Montes", "Bermejo", "San Lorenzo", "Entre Ríos", "Padcaya"],
};

export const BOLIVIA_DEPARTMENTS = Object.keys(CITIES);

/** Ciudades sugeridas de un departamento; [] si todavía no se eligió. */
export const citiesOf = (department: string): readonly string[] =>
  BOLIVIA_DEPARTMENTS.includes(department) ? CITIES[department] : [];
