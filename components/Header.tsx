
import React from 'react';
import { APP_NAME, APP_DESCRIPTION } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="bg-gradient-to-r from-blue-700 to-purple-800 text-white p-8 shadow-2xl rounded-b-3xl">
      <div className="container mx-auto text-center">
        <h1 className="text-4xl font-extrabold mb-2">{APP_NAME}</h1>
        <p className="text-lg max-w-3xl mx-auto opacity-90">{APP_DESCRIPTION}</p>
      </div>
    </header>
  );
};

export default Header;