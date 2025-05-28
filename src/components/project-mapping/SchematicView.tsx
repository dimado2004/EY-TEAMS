import React, { useState, useRef, useEffect } from 'react';
import { Maximize, Minimize, ZoomIn, ZoomOut, Package, ArrowRight, ArrowLeft, Workflow } from 'lucide-react';
import type { Product } from '../../types/product';
import { PRODUCT_STATUS_COLORS, ENVIRONMENT_COLORS } from '../../types/product';

interface SchematicViewProps {
  products: Product[];
  showDependencies: boolean;
  isViewer: boolean;
  onEditDeployment: (product: Product) => void;
}

const SchematicView: React.FC<SchematicViewProps> = ({ 
  products, 
  showDependencies,
  isViewer,
  onEditDeployment
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  
  // Handle fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
      document.exitFullscreen()
        .then(() => {
          setIsFullscreen(false);
        })
        .catch(err => {
          console.error(`Error attempting to exit fullscreen: ${err.message}`);
        });
    }
  };
  
  // Handle zoom
  const handleZoom = (direction: 'in' | 'out') => {
    setZoom(prev => {
      if (direction === 'in' && prev < 2) return prev + 0.1;
      if (direction === 'out' && prev > 0.5) return prev - 0.1;
      return prev;
    });
  };
  
  // Handle pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Calculate node positions - simple grid layout for now
  const calculateNodePositions = () => {
    const positions: Record<string, { x: number; y: number }> = {};
    const cols = Math.ceil(Math.sqrt(products.length));
    const spacing = 300;
    
    products.forEach((product, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      
      positions[product.id] = {
        x: col * spacing,
        y: row * spacing
      };
    });
    
    return positions;
  };
  
  const nodePositions = calculateNodePositions();
  
  // Draw dependency lines
  const renderDependencyLines = () => {
    if (!showDependencies) return null;
    
    const lines: JSX.Element[] = [];
    
    products.forEach(product => {
      const dependencies = product.metadata?.dependencies_in || [];
      
      dependencies.forEach(depId => {
        const source = nodePositions[depId];
        const target = nodePositions[product.id];
        
        if (source && target) {
          const id = `line-${depId}-${product.id}`;
          const isHovered = hoveredProduct === depId || hoveredProduct === product.id;
          
          lines.push(
            <g key={id} className="dependency-line">
              <line 
                x1={source.x + 90} 
                y1={source.y + 60} 
                x2={target.x + 90} 
                y2={target.y + 60}
                stroke={isHovered ? "#6366f1" : "#9ca3af"}
                strokeWidth={isHovered ? 3 : 2}
                strokeDasharray={isHovered ? "none" : "5,5"}
                markerEnd="url(#arrowhead)"
              />
              {isHovered && (
                <text
                  x={(source.x + target.x) / 2 + 90}
                  y={(source.y + target.y) / 2 + 60 - 10}
                  textAnchor="middle"
                  fill="#6366f1"
                  fontSize={12}
                  className="dependency-label"
                >
                  dépend de
                </text>
              )}
            </g>
          );
        }
      });
    });
    
    return (
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <defs>
          <marker 
            id="arrowhead" 
            markerWidth="10" 
            markerHeight="7" 
            refX="10" 
            refY="3.5" 
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
          </marker>
        </defs>
        {lines}
      </svg>
    );
  };

  // Render product nodes
  const renderProductNodes = () => {
    return products.map(product => {
      const pos = nodePositions[product.id];
      const deployments = product.metadata?.deployments || {};
      const environmentKeys = Object.keys(deployments).filter(
        key => deployments[key as keyof typeof deployments]?.url
      );
      
      // Status color for the card border
      const statusColor = PRODUCT_STATUS_COLORS[product.status]?.bg || 'border-gray-200';
      
      return (
        <div
          key={product.id}
          className={`absolute bg-white dark:bg-gray-800 rounded-lg shadow-md border ${statusColor.replace('bg-', 'border-')} w-64 transition-all ${
            hoveredProduct === product.id ? 'shadow-lg scale-105 z-10' : ''
          }`}
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px)`,
            transitionProperty: 'transform, box-shadow',
            transitionDuration: '0.2s'
          }}
          onMouseEnter={() => setHoveredProduct(product.id)}
          onMouseLeave={() => setHoveredProduct(null)}
        >
          <div className="p-4">
            <div className="flex justify-between items-start">
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">{product.name}</h4>
              {!isViewer && (
                <button
                  onClick={() => onEditDeployment(product)}
                  className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded"
                >
                  <Workflow className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Mini environments */}
            {environmentKeys.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-2">
                {environmentKeys.map(env => {
                  const envKey = env as keyof typeof ENVIRONMENT_COLORS;
                  return (
                    <span 
                      key={env} 
                      className={`px-2 py-0.5 text-xs rounded-full ${ENVIRONMENT_COLORS[envKey].bg} ${ENVIRONMENT_COLORS[envKey].text}`}
                    >
                      {env}
                    </span>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Aucun déploiement
              </div>
            )}
            
            {/* Dependencies count */}
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
              {(product.metadata?.dependencies_in?.length || 0) > 0 && (
                <span className="flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" />
                  {product.metadata?.dependencies_in?.length}
                </span>
              )}
              
              {(product.metadata?.dependencies_out?.length || 0) > 0 && (
                <span className="flex items-center gap-1 ml-auto">
                  {product.metadata?.dependencies_out?.length}
                  <ArrowRight className="w-3 h-3" />
                </span>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div 
      ref={containerRef}
      className={`relative border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden ${
        isFullscreen ? 'w-screen h-screen' : 'h-[600px]'
      } bg-gray-50 dark:bg-gray-900`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Controls */}
      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <button 
          onClick={() => handleZoom('in')} 
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md text-gray-700 dark:text-gray-200"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button 
          onClick={() => handleZoom('out')} 
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md text-gray-700 dark:text-gray-200"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
        <button 
          onClick={toggleFullscreen} 
          className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md text-gray-700 dark:text-gray-200"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>
      </div>
      
      {/* Legend */}
      <div className="absolute top-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 z-20">
        <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Légende</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
            <span className="text-xs text-gray-600 dark:text-gray-300">Dépendance</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 border-t-2 border-dashed border-gray-400"></div>
            <span className="text-xs text-gray-600 dark:text-gray-300">Relation</span>
          </div>
        </div>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 z-20 text-xs text-gray-600 dark:text-gray-300">
        <p>Cliquez et glissez pour déplacer la vue</p>
        <p>Utilisez les boutons pour zoomer et passer en plein écran</p>
      </div>
      
      {/* Visualization container */}
      <div 
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ 
          transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
          transformOrigin: 'center',
          transition: isDragging ? 'none' : 'transform 0.3s ease-out'
        }}
      >
        {renderDependencyLines()}
        {renderProductNodes()}
      </div>
      
      {/* Message if no products */}
      {products.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Aucun projet à afficher</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchematicView;