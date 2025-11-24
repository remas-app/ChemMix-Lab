export interface Chemical {
  name: string;
  formula: string;
  description: string;
  properties: string; // General properties
  commonUses: string;
}

export interface ChemicalWithQuantity {
  name: string;
  amount?: string;
  unit?: string;
}

export interface ReactionResult {
  chemicalNames: ChemicalWithQuantity[]; // Changed from string[] to ChemicalWithQuantity[]
  reactionDescription: string;
  safetyConsiderations: string;
  mixabilityStatus: string; // e.g., "Safe to mix", "Reacts violently", "Not recommended"
  products?: string; // Optional: describes the products formed
  groundingUrls?: { uri: string; title: string }[];
}

export interface ChemicalListItem {
  id: string;
  name: string;
}

export interface ChemicalInputSlot {
  id: string; // Unique ID for the slot
  dropdownId: string; // Value from the dropdown
  customValue: string; // Value from the custom input
  selectedName: string; // The *actual* name currently selected (from dropdown or custom)
  amount: string; // User-input amount (e.g., "10")
  amountUnitSymbol: string; // User-selected unit symbol (e.g., "g", "mL")
  isLoading: boolean;
  error: string | null;
  detail: Chemical | null;
}