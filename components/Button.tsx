
import React from 'react';
import Spinner from './Spinner';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

const Button: React.FC<ButtonProps> = ({
  children,
  loading = false,
  variant = 'primary',
  className = '',
  disabled,
  ...rest
}) => {
  const baseStyles = 'flex items-center justify-center px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ease-in-out transform';
  let variantStyles = '';

  switch (variant) {
    case 'primary':
      variantStyles = 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 active:translate-y-0.5';
      break;
    case 'secondary':
      variantStyles = 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-800 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 active:translate-y-0.5';
      break;
    case 'danger':
      variantStyles = 'bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 active:translate-y-0.5';
      break;
  }

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${className} ${
        (disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
};

export default Button;