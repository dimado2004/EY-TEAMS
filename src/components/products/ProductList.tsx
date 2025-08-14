import React, { useState, useMemo } from 'react';
import { Clock, Eye, Edit2, Trash2, ChevronDown, ChevronRight, Package, Tag, Users } from 'lucide-react';
import type { Product } from '../../types/product';
import { PRODUCT_STATUS_COLORS, PRODUCT_STATUS_LABELS } from '../../types/product';

interface ProductListProps {
  products: Product[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}

interface ProductWithChildren extends Product {
  children: ProductWithChildren[];
  level: number;
}

const ProductList: React.FC<ProductListProps> = ({
  products,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());

  // Organiser les produits en hiérarchie parent-enfant
  const hierarchicalProducts = useMemo(() => {
    const productMap = new Map<string, ProductWithChildren>();
    const rootProducts: ProductWithChildren[] = [];

    // Créer un map de tous les produits
    products.forEach(product => {
      productMap.set(product.id, {
        ...product,
        children: [],
        level: 0
      });
    });

    // Organiser en hiérarchie
    products.forEach(product => {
      const productWithChildren = productMap.get(product.id)!;
      
      if (product.parentId && productMap.has(product.parentId)) {
        const parent = productMap.get(product.parentId)!;
        parent.children.push(productWithChildren);
        productWithChildren.level = parent.level + 1;
      } else {
        rootProducts.push(productWithChildren);
      }
    });

    // Fonction récursive pour aplatir la hiérarchie
    const flattenHierarchy = (items: ProductWithChildren[]): ProductWithChildren[] => {
      const result: ProductWithChildren[] = [];
      
      items.forEach(item => {
        result.push(item);
        if (item.children.length > 0 && expandedParents.has(item.id)) {
          result.push(...flattenHierarchy(item.children));
        }
      });
      
      return result;
    };

    return flattenHierarchy(rootProducts);
  }, [products, expandedParents]);

  const toggleExpanded = (productId: string) => {
    const newExpanded = new Set(expandedParents);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedParents(newExpanded);
  };

  return (
    <div className="space-y-4">
      {hierarchicalProducts.map((product) => (
        <div
          key={product.id}
          className={`border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow ${
            product.level > 0 ? 'bg-gray-50/50 dark:bg-gray-800/50' : ''
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              {/* Indentation et bouton expand/collapse */}
              <div className="flex items-center gap-2" style={{ paddingLeft: `${product.level * 24}px` }}>
                {product.children.length > 0 && (
                  <button
                    onClick={() => toggleExpanded(product.id)}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                  >
                    {expandedParents.has(product.id) ? (
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                )}
                {product.children.length === 0 && product.level > 0 && (
                  <div className="w-6" />
                )}
              </div>

              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium text-gray-900 dark:text-white">{product.name}</h3>
                  {product.parentId && (
                    <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-full">
                      Sous-projet
                    </span>
                  )}
                  {product.children.length > 0 && (
                    <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full">
                      {product.children.length} sous-projet{product.children.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">{product.description}</p>
                
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Mis à jour le {product.updatedAt.toDate().toLocaleDateString()}
                    </span>
                  </div>
                  {product.category && (
                    <div className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {product.category}
                      </span>
                    </div>
                  )}
                  {product.metadata?.teamSize && (
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {product.metadata.teamSize} membre{product.metadata.teamSize > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs ${
                PRODUCT_STATUS_COLORS[product.status]?.bg || 'bg-gray-100 dark:bg-gray-700'
              } ${PRODUCT_STATUS_COLORS[product.status]?.text || 'text-gray-800 dark:text-gray-200'}`}>
                {PRODUCT_STATUS_LABELS[product.status]}
              </span>

              {/* Actions */}
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => onView(product)}
                  className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-lg"
                  title="Voir"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <button
                    onClick={() => onEdit(product)}
                    className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded-lg"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={() => onDelete(product.id)}
                    className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded-lg"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;