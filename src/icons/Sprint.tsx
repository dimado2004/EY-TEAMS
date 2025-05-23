import React from 'react';
import { Footprints } from 'lucide-react';

const Sprint: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
  // Utiliser l'icône Footprints de lucide-react
  return <Footprints {...props} />;
};

export default Sprint;