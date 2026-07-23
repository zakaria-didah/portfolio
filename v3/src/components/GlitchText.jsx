import React from 'react';
import './GlitchText.css';

const GlitchText = ({ children, tag = 'span', className = '' }) => {
  const Tag = tag;
  return (
    <Tag className={`glitch ${className}`} data-text={children}>
      {children}
    </Tag>
  );
};

export default GlitchText;
