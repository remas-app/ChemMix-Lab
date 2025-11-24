
import React, { useState, useEffect, useMemo } from 'react';
import Button from './Button';
import Select from './Select';
import { UNIT_CATEGORIES, UnitCategory, convertUnits } from '../units';

const UnitConverter: React.FC = () => {
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>(UNIT_CATEGORIES[0].key);
  const [inputValue, setInputValue] = useState<string>('');
  const [fromUnit, setFromUnit] = useState<string>('');
  const [toUnit, setToUnit] = useState<string>('');
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = useMemo(() => {
    return UNIT_CATEGORIES.find((cat) => cat.key === selectedCategoryKey);
  }, [selectedCategoryKey]);

  useEffect(() => {
    // Reset units and result when category changes
    if (selectedCategory) {
      setFromUnit(selectedCategory.units[0]?.symbol || '');
      setToUnit(selectedCategory.units.length > 1 ? selectedCategory.units[1]?.symbol : selectedCategory.units[0]?.symbol || '');
      setResult(null);
      setError(null);
    }
  }, [selectedCategory]);

  useEffect(() => {
    // Perform conversion whenever inputs change
    if (selectedCategory && inputValue && fromUnit && toUnit) {
      const numValue = parseFloat(inputValue);
      if (isNaN(numValue)) {
        setError('Please enter a valid number.');
        setResult(null);
        return;
      }

      try {
        const converted = convertUnits(numValue, fromUnit, toUnit, selectedCategory);
        setResult(converted);
        setError(null);
      } catch (e: any) {
        setError(`Conversion error: ${e.message}`);
        setResult(null);
      }
    } else {
      setResult(null);
      setError(null);
    }
  }, [inputValue, fromUnit, toUnit, selectedCategory]);

  const unitOptions = useMemo(() => {
    return selectedCategory ? selectedCategory.units.map((unit) => ({ id: unit.symbol, name: `${unit.name} (${unit.symbol})` })) : [];
  }, [selectedCategory]);

  return (
    <div className="bg-white/95 p-8 rounded-2xl shadow-xl border border-gray-100 mt-12 max-w-4xl mx-auto">
      <h3 className="text-3xl font-bold text-gray-800 mb-6 text-center">Unit Converter</h3>

      <div className="mb-6">
        <Select
          id="category-select"
          label="Select Category:"
          options={UNIT_CATEGORIES.map((cat) => ({ id: cat.key, name: cat.name }))}
          value={selectedCategoryKey}
          onChange={(e) => setSelectedCategoryKey(e.target.value)}
          aria-label="Select Unit Category"
        />
      </div>

      {selectedCategory && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end mb-6">
          <div>
            <label htmlFor="input-value" className="text-gray-700 font-medium mb-1 block">
              Value:
            </label>
            <input
              id="input-value"
              type="number"
              className="block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-400 focus:border-blue-400 sm:text-sm transition-all duration-200"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter value"
              aria-label="Value to convert"
            />
          </div>

          <div>
            <Select
              id="from-unit-select"
              label="From Unit:"
              options={unitOptions}
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              aria-label="From Unit"
            />
          </div>

          <div>
            <Select
              id="to-unit-select"
              label="To Unit:"
              options={unitOptions}
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              aria-label="To Unit"
            />
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md mb-4" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {result !== null && (
        <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-4 rounded-lg text-lg text-center font-semibold">
          <p>
            {inputValue} {fromUnit} is equal to <span className="text-blue-700 text-xl">{result.toFixed(selectedCategory?.key === 'temperature' ? 2 : 4)}</span> {toUnit}
          </p>
        </div>
      )}

      {!selectedCategory && (
        <div className="text-gray-500 italic p-4 text-center">
          No unit categories available.
        </div>
      )}
    </div>
  );
};

export default UnitConverter;