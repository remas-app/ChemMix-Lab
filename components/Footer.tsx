
import React from 'react';
import { APP_NAME, DISCLAIMER_TEXT } from '../constants';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-gray-900 text-gray-400 p-8 mt-12 shadow-2xl rounded-t-3xl">
      <div className="container mx-auto text-center">
        <div className="mb-4 text-sm max-w-3xl mx-auto leading-relaxed opacity-80">
          <p className="font-bold text-red-400 mb-2">Disclaimer:</p>
          <p>{DISCLAIMER_TEXT}</p>
        </div>
        <p className="text-sm">&copy; {currentYear} {APP_NAME}. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;