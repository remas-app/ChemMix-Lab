
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Select from './components/Select';
import Button from './components/Button';
import ChemicalDetailCard from './components/ChemicalDetailCard';
import ReactionResultDisplay from './components/ReactionResultDisplay';
import Header from './components/Header';
import Footer from './components/Footer';
import UnitConverter from './components/UnitConverter';
import HazardIcon, { HazardLevel } from './components/HazardIcon';
import LandingPage from './components/LandingPage'; // Import LandingPage
import ConfirmationModal from './components/ConfirmationModal'; // Import ConfirmationModal

import { INITIAL_CHEMICALS } from './constants';
import { Chemical, ReactionResult, ChemicalListItem, ChemicalInputSlot, ChemicalWithQuantity } from './types';
import { getChemicalDetails, getReactionDetails } from './services/geminiService';
import { v4 as uuidv4 } from 'uuid';
import { UNIT_CATEGORIES } from './units';

// Helper function to determine hazard level based on chemical details
const determineChemicalHazardLevel = (chemical: Chemical | null): { level: HazardLevel; message: string } => {
  if (!chemical) {
    return { level: 'none', message: '' };
  }

  const text = `${chemical.description.toLowerCase()} ${chemical.properties.toLowerCase()} ${chemical.commonUses.toLowerCase()}`;

  // Danger keywords (more severe hazards)
  const dangerKeywords = ['explosive', 'highly reactive', 'carcinogenic', 'radioactive', 'toxic', 'corrosive', 'poison', 'fatal', 'severe burns'];
  if (dangerKeywords.some(keyword => text.includes(keyword))) {
    return { level: 'danger', message: 'This chemical is classified as highly hazardous. Exercise extreme caution. Refer to details for more information.' };
  }
  // Warning keywords (significant hazards)
  const warningKeywords = ['flammable', 'irritant', 'sensitizer', 'oxidizer', 'harmful', 'hazardous', 'unstable', 'combustible', 'eye contact', 'skin contact'];
  if (warningKeywords.some(keyword => text.includes(keyword))) {
    return { level: 'warning', message: 'This chemical has significant safety warnings. Handle with care. Refer to details for more information.' };
  }

  return { level: 'none', message: '' };
};

const App: React.FC = () => {
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true); // State for landing page visibility

  const [chemicalInputSlots, setChemicalInputSlots] = useState<ChemicalInputSlot[]>([
    { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
    { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
  ]);

  const [chemicalDetailsCache, setChemicalDetailsCache] = useState<{ [key: string]: Chemical }>({});

  const [reactionResult, setReactionResult] = useState<ReactionResult | null>(null);
  const [isReactionLoading, setIsReactionLoading] = useState<boolean>(false);
  const [reactionError, setReactionError] = useState<string | null>(null);

  const [showConfirmationModal, setShowConfirmationModal] = useState<boolean>(false);
  const [chemicalsForConfirmation, setChemicalsForConfirmation] = useState<ChemicalInputSlot[]>([]);


  const setSlotState = (idToUpdate: string, updates: Partial<ChemicalInputSlot>) => {
    setChemicalInputSlots(prevSlots =>
      prevSlots.map(slot =>
        slot.id === idToUpdate ? { ...slot, ...updates } : slot
      )
    );
  };

  const fetchChemicalDetails = useCallback(async (chemicalName: string, slotId: string) => {
    if (!chemicalName) {
      setSlotState(slotId, { error: 'Chemical name cannot be empty.', detail: null, isLoading: false });
      return;
    }

    // Check cache first
    if (chemicalDetailsCache[chemicalName]) {
      setSlotState(slotId, { detail: chemicalDetailsCache[chemicalName], error: null, isLoading: false });
      return;
    }

    setSlotState(slotId, { isLoading: true, error: null, detail: null });
    try {
      const details = await getChemicalDetails(chemicalName);
      setChemicalDetailsCache(prev => ({ ...prev, [chemicalName]: details }));
      setSlotState(slotId, { detail: details, error: null, isLoading: false });
    } catch (err) {
      console.error(`Error fetching details for ${chemicalName}:`, err);
      setSlotState(slotId, { error: `Failed to fetch details for "${chemicalName}". Please try again later.`, detail: null, isLoading: false });
    }
  }, [chemicalDetailsCache]);

  // Effect to automatically fetch details when a chemical is selected (either from dropdown or custom input is confirmed)
  useEffect(() => {
    chemicalInputSlots.forEach(slot => {
      // If a slot has a selectedName and no detail yet, or the detail's name doesn't match selectedName
      // and it's not already loading, fetch details.
      const shouldFetch = slot.selectedName && !slot.isLoading &&
                          (!slot.detail || slot.detail.name !== slot.selectedName);

      if (shouldFetch) {
        fetchChemicalDetails(slot.selectedName, slot.id);
      }
    });
  }, [chemicalInputSlots, fetchChemicalDetails]);

  const handleDropdownChange = (slotId: string, event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = event.target.value;
    const selectedChemical = INITIAL_CHEMICALS.find(c => c.id === selectedId);
    if (selectedChemical) {
      setSlotState(slotId, {
        dropdownId: selectedId,
        customValue: '', // Clear custom value if dropdown is used
        selectedName: selectedChemical.name,
        error: null, // Clear any previous errors
      });
    } else {
      setSlotState(slotId, {
        dropdownId: selectedId, // Keep selectedId, but selectedName might be empty if "placeholder" is selected
        customValue: '',
        selectedName: '',
        detail: null, // Clear detail if nothing valid is selected
        error: null,
      });
    }
  };

  const handleCustomInputChange = (slotId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    setSlotState(slotId, {
      customValue: event.target.value,
      dropdownId: '', // Clear dropdown selection if custom input is used
      selectedName: event.target.value, // Optimistically set selectedName
      detail: null, // Clear detail to indicate it needs refetching
      error: null, // Clear any previous errors
    });
  };

  const handleFetchCustomChemical = (slotId: string) => {
    const slot = chemicalInputSlots.find(s => s.id === slotId);
    if (slot && slot.customValue.trim()) {
      setSlotState(slotId, { selectedName: slot.customValue.trim() }); // Ensure selectedName is set for fetchEffect
    } else if (slot) {
      setSlotState(slotId, { error: 'Please enter a custom chemical name.' });
    }
  };

  const handleAmountChange = (slotId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    setSlotState(slotId, { amount: event.target.value });
  };

  const handleAmountUnitChange = (slotId: string, event: React.ChangeEvent<HTMLSelectElement>) => {
    setSlotState(slotId, { amountUnitSymbol: event.target.value });
  };

  const addChemicalSlot = () => {
    if (chemicalInputSlots.length < 5) {
      setChemicalInputSlots(prevSlots => [
        ...prevSlots,
        { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
      ]);
    }
  };

  const removeChemicalSlot = (idToRemove: string) => {
    setChemicalInputSlots(prevSlots => {
      const newSlots = prevSlots.filter(slot => slot.id !== idToRemove);
      if (newSlots.length < 2) { // Ensure at least two slots remain if needed
        return [
          { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
          { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
        ];
      }
      return newSlots;
    });
    // Clear the reaction result if any of the participating chemicals are removed
    setReactionResult(null);
    setReactionError(null);
  };

  const handleClearAll = () => {
    setChemicalInputSlots([
      { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
      { id: uuidv4(), dropdownId: '', customValue: '', selectedName: '', amount: '', amountUnitSymbol: '', isLoading: false, error: null, detail: null },
    ]);
    setChemicalDetailsCache({});
    setReactionResult(null);
    setIsReactionLoading(false);
    setReactionError(null);
    setShowConfirmationModal(false);
    setChemicalsForConfirmation([]);
  };

  const triggerMixProcess = async () => {
    setReactionResult(null);
    setReactionError(null);
    setIsReactionLoading(true);

    const selectedChemicalsForReaction: ChemicalInputSlot[] = chemicalInputSlots.filter(
      slot => slot.selectedName && slot.detail && !slot.isLoading && !slot.error
    );

    if (selectedChemicalsForReaction.length < 2) {
      setReactionError('Please select at least two chemicals with valid details to mix.');
      setIsReactionLoading(false);
      return;
    }

    const chemicalNamesForPrompt: ChemicalWithQuantity[] = [];
    for (const slot of selectedChemicalsForReaction) {
      // Validate amount input if provided
      if (slot.amount.trim() !== '' && isNaN(parseFloat(slot.amount))) {
        setReactionError(`Invalid amount "${slot.amount}" for ${slot.selectedName}. Please enter a valid number.`);
        setIsReactionLoading(false);
        return; // Exit early
      }
      chemicalNamesForPrompt.push({
        name: slot.selectedName,
        amount: slot.amount.trim() === '' ? undefined : slot.amount.trim(),
        unit: slot.amountUnitSymbol.trim() === '' ? undefined : slot.amountUnitSymbol.trim(),
      });
    }

    const uniqueChemicalNames = new Set(chemicalNamesForPrompt.map(c => c.name));
    if (uniqueChemicalNames.size !== chemicalNamesForPrompt.length) {
      setReactionError('Please select distinct chemicals to mix. Duplicate chemicals are not allowed.');
      setIsReactionLoading(false);
      return;
    }

    // Set chemicals for confirmation and show modal
    setChemicalsForConfirmation(selectedChemicalsForReaction);
    setShowConfirmationModal(true);
    setIsReactionLoading(false); // Stop loading until confirmed
  };

  const handleConfirmMix = async () => {
    setShowConfirmationModal(false); // Hide modal
    setIsReactionLoading(true); // Start loading for actual reaction
    setReactionError(null); // Clear previous errors

    const chemicalNamesForPrompt: ChemicalWithQuantity[] = chemicalsForConfirmation.map(slot => ({
      name: slot.selectedName,
      amount: slot.amount.trim() === '' ? undefined : slot.amount.trim(),
      unit: slot.amountUnitSymbol.trim() === '' ? undefined : slot.amountUnitSymbol.trim(),
    }));

    try {
      const result = await getReactionDetails(chemicalNamesForPrompt);
      setReactionResult(result);
    } catch (err) {
      console.error('Error mixing chemicals:', err);
      setReactionError('Failed to simulate reaction. Please try again later.');
    } finally {
      setIsReactionLoading(false);
      setChemicalsForConfirmation([]); // Clear confirmation chemicals
    }
  };

  const handleCancelMix = () => {
    setShowConfirmationModal(false);
    setChemicalsForConfirmation([]);
    setIsReactionLoading(false); // Ensure loading is off if cancelled
  };

  const isMixButtonDisabled = useMemo(() => {
    const activeChemicals = chemicalInputSlots.filter(
      slot => slot.selectedName && slot.detail && !slot.isLoading && !slot.error
    );

    if (activeChemicals.length < 2) {
      return true;
    }

    // Check for loading states
    if (chemicalInputSlots.some(slot => slot.isLoading) || isReactionLoading) {
      return true;
    }

    // Check for invalid quantity inputs for active chemicals
    for (const slot of activeChemicals) {
      if (slot.amount.trim() !== '') {
        if (isNaN(parseFloat(slot.amount))) {
          return true; // Amount is entered but not a valid number
        }
        if (!slot.amountUnitSymbol.trim()) {
          return true; // Amount is entered, but unit is not selected
        }
      }
    }

    return false;
  }, [chemicalInputSlots, isReactionLoading]);


  const getSlotHeading = (index: number, selectedName: string) => {
    if (selectedName) {
      return `Chemical ${index + 1}: ${selectedName}`;
    }
    return `Chemical ${index + 1}`;
  }

  const massUnits = UNIT_CATEGORIES.find(cat => cat.key === 'mass')?.units || [];
  const volumeUnits = UNIT_CATEGORIES.find(cat => cat.key === 'volume')?.units || [];
  const allAmountUnits = [...massUnits, ...volumeUnits].map(unit => ({id: unit.symbol, name: unit.symbol}));


  if (showLandingPage) {
    return <LandingPage onEnterLab={() => setShowLandingPage(false)} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8"> {/* Centered content */}
        <div className="bg-white/90 backdrop-blur-sm p-6 md:p-10 rounded-3xl shadow-2xl mx-auto my-8 max-w-6xl w-full"> {/* Frosted glass container */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center lg:text-left">Chemical Selection</h2>
              {chemicalInputSlots.map((slot, index) => (
                <div key={slot.id} className="bg-white/95 p-6 rounded-2xl shadow-xl border border-gray-100 relative">
                  <h3 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
                    {getSlotHeading(index, slot.selectedName)}
                    {slot.selectedName && slot.detail && (() => { // Render icon only if chemical is selected and details are fetched
                      const { level, message } = determineChemicalHazardLevel(slot.detail);
                      return level !== 'none' ? <HazardIcon level={level} tooltip={message} /> : null;
                    })()}
                    {chemicalInputSlots.length > 2 && (
                      <Button
                        variant="danger"
                        onClick={() => removeChemicalSlot(slot.id)}
                        className="ml-auto px-2 py-1 text-sm"
                        aria-label={`Remove Chemical ${index + 1}`}
                      >
                        X
                      </Button>
                    )}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      id={`chemical-select-${slot.id}`}
                      label="Select from list:"
                      options={INITIAL_CHEMICALS}
                      value={slot.dropdownId}
                      onChange={(e) => handleDropdownChange(slot.id, e)}
                      placeholder="Choose a chemical"
                    />
                    <div className="flex flex-col">
                      <label htmlFor={`custom-chemical-input-${slot.id}`} className="text-gray-700 font-medium mb-1">
                        Or Enter Custom Name:
                      </label>
                      <div className="flex">
                        <input
                          id={`custom-chemical-input-${slot.id}`}
                          type="text"
                          className="block w-full p-2.5 border border-gray-300 rounded-l-lg shadow-sm focus:outline-none focus:ring-blue-400 focus:border-blue-400 sm:text-sm transition-all duration-200"
                          value={slot.customValue}
                          onChange={(e) => handleCustomInputChange(slot.id, e)}
                          placeholder="e.g., Ethanol"
                          aria-label={`Enter custom chemical name for slot ${index + 1}`}
                        />
                        <Button
                          onClick={() => handleFetchCustomChemical(slot.id)}
                          loading={slot.isLoading}
                          className="rounded-l-none"
                          aria-label={`Fetch details for custom chemical in slot ${index + 1}`}
                        >
                          Fetch Custom
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor={`amount-input-${slot.id}`} className="text-gray-700 font-medium mb-1 block">
                        Amount:
                      </label>
                      <input
                        id={`amount-input-${slot.id}`}
                        type="text"
                        className="block w-full p-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-400 focus:border-blue-400 sm:text-sm transition-all duration-200"
                        value={slot.amount}
                        onChange={(e) => handleAmountChange(slot.id, e)}
                        placeholder="e.g., 10, 0.5"
                        aria-label={`Amount for chemical ${index + 1}`}
                      />
                    </div>
                    <div>
                      <Select
                        id={`amount-unit-select-${slot.id}`}
                        label="Unit:"
                        options={allAmountUnits}
                        value={slot.amountUnitSymbol}
                        onChange={(e) => handleAmountUnitChange(slot.id, e)}
                        placeholder="Select Unit"
                        aria-label={`Unit for chemical ${index + 1}`}
                      />
                    </div>
                  </div>


                  {slot.error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded-lg shadow-md mt-4" role="alert">
                      <p>{slot.error}</p>
                    </div>
                  )}
                </div>
              ))}

              {chemicalInputSlots.length < 5 && (
                <div className="text-center mt-4">
                  <Button onClick={addChemicalSlot} variant="secondary" className="w-full sm:w-auto">
                    Add Another Chemical (Max 5)
                  </Button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                <Button
                  onClick={triggerMixProcess}
                  loading={isReactionLoading}
                  disabled={isMixButtonDisabled}
                  className="w-full sm:w-auto text-lg py-3 px-8"
                >
                  Mix Selected Chemicals
                </Button>
                <Button
                  onClick={handleClearAll}
                  variant="secondary"
                  className="w-full sm:w-auto text-lg py-3 px-8"
                >
                  Clear All
                </Button>
              </div>


              {reactionError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md mx-auto max-w-2xl mt-8" role="alert">
                  <p className="font-bold">Error</p>
                  <p>{reactionError}</p>
                </div>
              )}

              <div className="mt-8">
                <ReactionResultDisplay result={reactionResult} isLoading={isReactionLoading} error={reactionError} />
              </div>
            </div>

            <div className="lg:col-span-1 space-y-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center lg:text-left">Chemical Details</h2>
              {chemicalInputSlots.map((slot) => (
                <ChemicalDetailCard
                  key={slot.id}
                  chemical={slot.detail}
                  isLoading={slot.isLoading}
                  error={slot.error}
                />
              ))}
            </div>
          </div>

          <UnitConverter />

        </div>
      </main>
      <Footer />

      {showConfirmationModal && (
        <ConfirmationModal
          chemicals={chemicalsForConfirmation}
          onConfirm={handleConfirmMix}
          onCancel={handleCancelMix}
          determineChemicalHazardLevel={determineChemicalHazardLevel}
        />
      )}
    </div>
  );
};

export default App;