
import React from 'react';
import { ReactionResult, ChemicalWithQuantity } from '../types';
import Spinner from './Spinner';
import { formatTextWithParagraphsAndLists } from '../utils/formatText';

interface ReactionResultDisplayProps {
  result: ReactionResult | null;
  isLoading: boolean;
  error: string | null;
}

const ReactionResultDisplay: React.FC<ReactionResultDisplayProps> = ({ result, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8 bg-white/95 rounded-2xl shadow-xl border border-gray-100">
        <Spinner />
        <p className="ml-3 text-gray-600">Analyzing reaction, please wait...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-2xl shadow-md mx-auto max-w-2xl" role="alert">
        <p className="font-bold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-gray-500 italic p-8 text-center bg-white/95 rounded-2xl shadow-xl border border-gray-100">
        Select at least two chemicals and click "Mix Selected Chemicals" to see the reaction.
      </div>
    );
  }

  const getMixabilityStatusColor = (status: string) => {
    status = status.toLowerCase();
    if (status.includes('safe to mix') || status.includes('no significant reaction') || status.includes('generally safe')) {
      return 'text-green-700 bg-green-100/70 border-green-500';
    }
    if (status.includes('violent') || status.includes('not recommended') || status.includes('dangerous') || status.includes('extremely dangerous') || status.includes('hazardous')) {
      return 'text-red-700 bg-red-100/70 border-red-500';
    }
    return 'text-yellow-700 bg-yellow-100/70 border-yellow-500';
  };

  const formatChemicalNameWithQuantity = (chemical: ChemicalWithQuantity) => {
    if (chemical.amount && chemical.unit) {
      return `${chemical.name} (${chemical.amount} ${chemical.unit})`;
    }
    return chemical.name;
  };

  return (
    <div className="bg-white/95 p-8 rounded-2xl shadow-xl border border-gray-100">
      <h3 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        Reaction between {result.chemicalNames.map(formatChemicalNameWithQuantity).join(', ')}
      </h3>

      <div className="space-y-6">
        <div>
          <p className="text-gray-600 font-semibold text-lg mb-1">Mixability Status:</p>
          <div className={`p-3 rounded-lg border-l-4 ${getMixabilityStatusColor(result.mixabilityStatus)}`}>
            <p className="text-xl font-bold">{result.mixabilityStatus}</p>
          </div>
        </div>

        <div>
          <p className="text-gray-600 font-semibold text-lg mb-1">What Happens:</p>
          <div className="text-gray-800 leading-relaxed">{formatTextWithParagraphsAndLists(result.reactionDescription)}</div>
        </div>

        {result.products && (
          <div>
            <p className="text-gray-600 font-semibold text-lg mb-1">Reaction Products:</p>
            <div className="text-gray-800 leading-relaxed">{formatTextWithParagraphsAndLists(result.products)}</div>
          </div>
        )}

        <div>
          <p className="text-gray-600 font-semibold text-lg mb-1">Safety Considerations:</p>
          <div className="text-gray-800 leading-relaxed">{formatTextWithParagraphsAndLists(result.safetyConsiderations)}</div>
        </div>

        {result.groundingUrls && result.groundingUrls.length > 0 && (
          <div>
            <p className="text-gray-600 font-semibold text-lg mb-1">Source Information:</p>
            <ul className="list-disc list-inside text-blue-600">
              {result.groundingUrls.map((link, index) => (
                <li key={index}>
                  <a href={link.uri} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {link.title || link.uri}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReactionResultDisplay;