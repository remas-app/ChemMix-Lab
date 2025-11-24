export interface Unit {
  name: string;
  symbol: string;
  factor: number; // Factor relative to a base unit within its category
}

export interface UnitCategory {
  key: string; // Unique key for the category
  name: string;
  baseUnit: string; // Symbol of the base unit within this category
  units: Unit[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    key: 'mass',
    name: 'Mass',
    baseUnit: 'g',
    units: [
      { name: 'Gram', symbol: 'g', factor: 1 },
      { name: 'Kilogram', symbol: 'kg', factor: 1000 },
      { name: 'Milligram', symbol: 'mg', factor: 0.001 },
      { name: 'Pound (avoirdupois)', symbol: 'lb', factor: 453.59237 },
      { name: 'Ounce (avoirdupois)', symbol: 'oz', factor: 28.349523125 },
    ],
  },
  {
    key: 'volume',
    name: 'Volume',
    baseUnit: 'L',
    units: [
      { name: 'Liter', symbol: 'L', factor: 1 },
      { name: 'Milliliter', symbol: 'mL', factor: 0.001 },
      { name: 'Cubic Meter', symbol: 'm³', factor: 1000 },
      { name: 'US Gallon', symbol: 'gal (US)', factor: 3.78541 },
      { name: 'US Fluid Ounce', symbol: 'fl oz (US)', factor: 0.0295735 },
    ],
  },
  {
    key: 'temperature',
    name: 'Temperature',
    baseUnit: 'K', // Kelvin as the internal base for calculations
    units: [
      { name: 'Celsius', symbol: '°C', factor: 1 }, // Factor not directly used, handled by specific logic
      { name: 'Fahrenheit', symbol: '°F', factor: 1 }, // Factor not directly used, handled by specific logic
      { name: 'Kelvin', symbol: 'K', factor: 1 }, // Factor not directly used, handled by specific logic
    ],
  },
  {
    key: 'molarity',
    name: 'Molarity',
    baseUnit: 'mol/L',
    units: [
      { name: 'Molar (mol/L)', symbol: 'mol/L', factor: 1 },
      { name: 'Millimolar (mmol/L)', symbol: 'mmol/L', factor: 0.001 },
      { name: 'Micromolar (µmol/L)', symbol: 'µmol/L', factor: 0.000001 },
      { name: 'Nanomolar (nmol/L)', symbol: 'nmol/L', factor: 0.000000001 },
    ],
  },
];

export function convertUnits(
  value: number,
  fromUnitSymbol: string,
  toUnitSymbol: string,
  category: UnitCategory
): number | null {
  if (isNaN(value)) {
    return null;
  }

  const fromUnit = category.units.find((u) => u.symbol === fromUnitSymbol);
  const toUnit = category.units.find((u) => u.symbol === toUnitSymbol);

  if (!fromUnit || !toUnit) {
    return null;
  }

  if (category.key === 'temperature') {
    // Convert to Kelvin first
    let valueInKelvin: number;
    if (fromUnitSymbol === '°C') {
      valueInKelvin = value + 273.15;
    } else if (fromUnitSymbol === '°F') {
      valueInKelvin = (value - 32) * 5 / 9 + 273.15;
    } else { // Assume Kelvin
      valueInKelvin = value;
    }

    // Convert from Kelvin to target unit
    if (toUnitSymbol === '°C') {
      return valueInKelvin - 273.15;
    } else if (toUnitSymbol === '°F') {
      return (valueInKelvin - 273.15) * 9 / 5 + 32;
    } else { // To Kelvin
      return valueInKelvin;
    }
  } else {
    // For other categories, use direct factor conversion
    const valueInBaseUnit = value * fromUnit.factor;
    return valueInBaseUnit / toUnit.factor;
  }
}
