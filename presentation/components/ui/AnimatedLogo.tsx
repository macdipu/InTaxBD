import React, { useId } from 'react';
import { logoSvg } from '../../logo/logoSvg';

// The InTaxBD logo drawn in SVG (no image files). `intro` plays the build-up once; otherwise the logo is
// static and reacts to hover/focus of its closest `.ilogo-link` ancestor. Animations live in index.html (.ilogo).

interface AnimatedLogoProps {
  intro?: boolean;
  className?: string;
}

const AnimatedLogo: React.FC<AnimatedLogoProps> = ({ intro = false, className = '' }) => {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  return (
    <span
      role="img"
      aria-label="InTaxBD"
      className={`ilogo ${intro ? 'ilogo--intro' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: logoSvg(id) }}
    />
  );
};

export default AnimatedLogo;
