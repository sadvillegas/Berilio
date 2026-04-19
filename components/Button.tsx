import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center px-8 py-4 text-sm font-mono uppercase tracking-wider transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed border";
  
  const variants = {
    // High contrast white for primary (Gallery style) - No Shadows
    primary: "bg-white border-white text-black lg:hover:bg-brand-teal lg:hover:border-brand-teal lg:hover:text-white font-bold",
    // Gunmetal for secondary
    secondary: "bg-brand-gunmetal border-brand-gunmetal text-brand-white lg:hover:bg-brand-teal lg:hover:border-brand-teal",
    // Technical outline style
    outline: "bg-transparent border-brand-silver/30 text-brand-silver lg:hover:border-brand-teal lg:hover:text-brand-teal",
    // Minimal text style
    text: "border-transparent text-brand-silver lg:hover:text-white px-0 underline-offset-4 lg:hover:underline decoration-brand-teal"
  };

  const widthStyle = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};