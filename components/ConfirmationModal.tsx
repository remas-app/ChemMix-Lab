
import React from 'react';
import Button from './Button';
import HazardIcon, { HazardLevel } from './HazardIcon';
import { Chemical, ChemicalInputSlot } from '../types';

interface ConfirmationModalProps {
  chemicals: ChemicalInputSlot[];
  onConfirm: () => void;
  onCancel: () => void;
  determineChemicalHazardLevel: (chemical: Chemical | null) => { level: HazardLevel; message: string };
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  chemicals,
  onConfirm,
  onCancel,
  determineChemicalHazardLevel,
}) => {
  const hasDangerChemicals = chemicals.some(
    (c) => c.detail && determineChemicalHazardLevel(c.detail).level === 'danger'
  );

  const formatChemicalNameWithQuantity = (chemical: ChemicalInputSlot) => {
    let text = chemical.selectedName;
    if (chemical.amount && chemical.amountUnitSymbol) {
      text += ` (${chemical.amount} ${chemical.amountUnitSymbol})`;
    }
    return text;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white/95 p-8 rounded-3xl shadow-2xl max-w-lg w-full transform transition-all duration-300 scale-100 opacity-100">
        <h3 className="text-3xl font-bold text-gray-900 mb-6 text-center">Confirm Chemical Mix</h3>

        <p className="text-gray-700 mb-4 text-center">
          You are about to simulate mixing the following chemicals:
        </p>

        <ul className="list-none space-y-3 mb-6">
          {chemicals.map((chem) => (
            <li key={chem.id} className="flex items-center text-lg text-gray-800">
              <span className="font-semibold mr-2">{formatChemicalNameWithQuantity(chem)}</span>
              {chem.detail && (() => {
                const { level, message } = determineChemicalHazardLevel(chem.detail);
                return level !== 'none' ? <HazardIcon level={level} tooltip={message} /> : null;
              })()}
            </li>
          ))}
        </ul>

        {hasDangerChemicals && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md mb-6" role="alert">
            <p className="font-bold text-lg">⚠️ Extreme Caution Advised! ⚠️</p>
            <p>One or more selected chemicals are classified as highly hazardous. Proceeding may simulate a dangerous reaction. Ensure you understand the risks.</p>
          </div>
        )}

        <p className="text-gray-700 mb-6 text-center">
          Do you want to proceed with this mixture simulation?
        </p>

        <div className="flex justify-center space-x-4">
          <Button variant="secondary" onClick={onCancel} className="px-6 py-2">
            Cancel
          </Button>
          <Button variant="primary" onClick={onConfirm} className="px-6 py-2">
            Confirm Mix
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;