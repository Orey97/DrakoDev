import React from 'react';
export const DrakoIcon = ({className = "h-8 w-8"}: {className?: string}): React.ReactNode => (
  <svg 
    className={className}
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="drakoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#c026d3' }} /> 
        <stop offset="100%" style={{ stopColor: '#7c3aed' }} /> 
      </linearGradient>
    </defs>
    <path 
      d="M10.184 3.012c.302-.524.93-.524 1.232 0l1.18 2.043a.7.7 0 00.607.35h2.366c.59 0 1.01.627.765 1.159l-1.577 3.415a.7.7 0 000 .692l1.577 3.415c.245.532-.176 1.159-.765 1.159h-2.366a.7.7 0 00-.607.35l-1.18 2.043c-.302.524-.93.524-1.232 0l-1.18-2.043a.7.7 0 00-.607-.35H5.03c-.59 0-1.01-.627-.765-1.159l1.577-3.415a.7.7 0 000-.692L4.266 6.564c-.245-.532.176-1.159.765-1.159h2.366a.7.7 0 00.607-.35l1.18-2.043zM12 12c-2 0-3.333-1.333-3.333-4S10 4 12 4s3.333 1.333 3.333 4v8c0 2.667-1.333 4-3.333 4S8.667 18.667 8.667 16"
      stroke="url(#drakoGradient)" 
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);