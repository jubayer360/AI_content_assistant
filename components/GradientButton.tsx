import React from 'react';

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  children: React.ReactNode;
}

export const GradientButton: React.FC<GradientButtonProps> = ({ 
  children, 
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  return (
    <button
      className={`
        relative overflow-hidden rounded-lg px-8 py-3.5 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-white
        bg-gradient-to-br from-accent to-sky-500 shadow-accent transition-all duration-300 ease-spring
        hover:-translate-y-0.5 hover:shadow-accent-lg active:translate-y-0
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-accent
        ${className}
      `}
      disabled={isLoading || disabled}
      {...props}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {isLoading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
};
