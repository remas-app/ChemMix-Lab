
import React from 'react';
import { Chemical } from '../types';
import Spinner from './Spinner';
import { formatTextWithParagraphsAndLists } from '../utils/formatText';

interface ChemicalDetailCardProps {
  chemical: Chemical | null;
  isLoading: boolean;
  error: string | null;
}

const ChemicalDetailCard: React.FC<ChemicalDetailCardProps> = ({ chemical, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-6 bg-white/95 rounded-2xl shadow-xl border border-gray-100 min-h-[200px]">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-2xl shadow-md" role="alert">
        <p className="font-bold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!chemical) {
    return (
      <div className="text-gray-500 italic p-6 text-center bg-white/95 rounded-2xl shadow-xl border border-gray-100 min-h-[200px] flex items-center justify-center">
        Select a chemical to view its details.
      </div>
    );
  }

  return (
    <div className="bg-white/95 p-6 rounded-2xl shadow-xl border border-gray-100">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">{chemical.name}</h3>
      <div className="space-y-3">
        <div>
          <p className="text-gray-600 font-semibold">Formula:</p>
          <p className="text-gray-800 text-lg">
            <span className="font-mono bg-gray-100 px-2 py-1 rounded">
              {chemical.formula}
            </span>
          </p>
        </div>
        <div>
          <p className="text-gray-600 font-semibold">Description:</p>
          <div className="text-gray-800">{formatTextWithParagraphsAndLists(chemical.description)}</div>
        </div>
        <div>
          <p className="text-gray-600 font-semibold">Properties:</p>
          <div className="text-gray-800">{formatTextWithParagraphsAndLists(chemical.properties)}</div>
        </div>
        <div>
          <p className="text-gray-600 font-semibold">Common Uses:</p>
          <div className="text-gray-800">{formatTextWithParagraphsAndLists(chemical.commonUses)}</div>
        </div>
      </div>
    </div>
  );
};

export default ChemicalDetailCard;