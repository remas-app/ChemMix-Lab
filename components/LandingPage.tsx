
import React from 'react';
import Button from './Button';
import { APP_NAME, APP_DESCRIPTION } from '../constants';

interface LandingPageProps {
  onEnterLab: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onEnterLab }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-800 via-purple-900 to-pink-800 text-white p-4">
      <div className="text-center max-w-3xl space-y-8 animate-fade-in">
        <h1 className="text-6xl font-extrabold leading-tight drop-shadow-lg">
          {APP_NAME}
        </h1>
        <p className="text-2xl font-light leading-relaxed opacity-90 drop-shadow">
          {APP_DESCRIPTION}
        </p>
        <div className="mt-10">
          <Button
            onClick={onEnterLab}
            variant="primary"
            className="px-10 py-5 text-xl font-bold shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
          >
            Enter ChemMix Lab
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;