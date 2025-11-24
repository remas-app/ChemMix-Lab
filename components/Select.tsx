
import React from 'react';
import { ChemicalListItem } from '../types';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: ChemicalListItem[];
  label?: string;
  placeholder?: string;
  value: string;
}

const Select: React.FC<SelectProps> = ({
  options,
  label,
  placeholder,
  value,
  className = '',
  ...rest
}) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label htmlFor={rest.id} className="text-gray-700 font-medium mb-1">
          {label}
        </label>
      )}
      <select
        value={value}
        className="block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-400 focus:border-blue-400 sm:text-sm transition-all duration-200"
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;