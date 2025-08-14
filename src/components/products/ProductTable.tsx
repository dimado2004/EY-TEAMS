import React, { useState, useMemo } from 'react';
import { 
  Clock, 
  Eye, 
  Edit2, 
  Trash2, 
  ChevronDown, 
  ChevronRight, 
  Package, 
  GitBranch,
  Users,
  Calendar,
  Tag,
  ExternalLink
} from 'lucide-react';
import type { Product } from '../../types/product';
import { PRODUCT_STATUS_COLORS, PRODUCT_STATUS_LABELS } from '../../types/product';

interface ProductTableProps {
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
  isExpanded?: boolean;
}

const ProductTable: React.FC<ProductTableProps> = ({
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
        level: 0,
        isExpanded: expandedParents.has(product.id)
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

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('fr-FR');
  };

  const getStatusIcon = (status: Product['status']) => {
    const colors = PRODUCT_STATUS_COLORS[status];
    return (
      <div className={`w-2 h-2 rounded-full ${colors?.bg || 'bg-gray-300'}`} />
    );
  };

  return (
    <>
      {/* Version Desktop - Tableau complet */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Projet
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Statut
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Client
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Équipe
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Technologies
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Dates
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {hierarchicalProducts.map((product) => (
              <tr
                key={product.id}
                className={`hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${
                  product.level > 0 ? 'bg-gray-50/50 dark:bg-gray-800/50' : ''
                }`}
              >
                {/* Colonne Projet */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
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

                    {/* Image et infos du projet */}
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {product.name}
                          </h3>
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
                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                          {product.description}
                        </p>
                        {product.category && (
                          <div className="flex items-center gap-1 mt-1">
                            <Tag className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {product.category}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Colonne Statut */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(product.status)}
                    <span className={`text-sm px-2 py-1 rounded-full ${
                      PRODUCT_STATUS_COLORS[product.status]?.bg || 'bg-gray-100 dark:bg-gray-700'
                    } ${PRODUCT_STATUS_COLORS[product.status]?.text || 'text-gray-800 dark:text-gray-200'}`}>
                      {PRODUCT_STATUS_LABELS[product.status]}
                    </span>
                  </div>
                </td>

                {/* Colonne Client */}
                <td className="py-4 px-4">
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {product.metadata?.client || '-'}
                  </span>
                </td>

                {/* Colonne Équipe */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {product.metadata?.teamSize || 1} membre{product.metadata?.teamSize > 1 ? 's' : ''}
                    </span>
                  </div>
                </td>

                {/* Colonne Technologies */}
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {product.metadata?.technologies?.slice(0, 3).map((tech, index) => (
                      <span
                        key={index}
                        className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                    {product.metadata?.technologies && product.metadata.technologies.length > 3 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        +{product.metadata.technologies.length - 3}
                      </span>
                    )}
                  </div>
                </td>

                {/* Colonne Dates */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <div className="text-sm">
                      <div className="text-gray-700 dark:text-gray-300">
                        {formatDate(product.startDate)}
                      </div>
                      {product.endDate && (
                        <div className="text-gray-500 dark:text-gray-400">
                          → {formatDate(product.endDate)}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Colonne Actions */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onView(product)}
                      className="p-2 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      title="Voir"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {!isViewer && (
                      <button
                        onClick={() => onEdit(product)}
                        className="p-2 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {isSuperAdmin && (
                      <button
                        onClick={() => onDelete(product.id)}
                        className="p-2 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Version Mobile/Tablette - Cards responsives */}
      <div className="lg:hidden space-y-4">
        {hierarchicalProducts.map((product) => (
          <div
            key={product.id}
            className={`border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg transition-shadow ${
              product.level > 0 ? 'bg-gray-50/50 dark:bg-gray-800/50' : ''
            }`}
          >
            {/* Header avec indentation */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3 flex-1">
                {/* Indentation et bouton expand/collapse */}
                <div className="flex items-center gap-2" style={{ paddingLeft: `${product.level * 16}px` }}>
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
                    <div className="w-4" />
                  )}
                </div>

                {/* Image et nom */}
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-900 dark:text-white truncate">
                      {product.name}
                    </h3>
                    {product.parentId && (
                      <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-full flex-shrink-0">
                        Sous-projet
                      </span>
                    )}
                    {product.children.length > 0 && (
                      <span className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full flex-shrink-0">
                        {product.children.length} sous-projet{product.children.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 ml-2">
                <button
                  onClick={() => onView(product)}
                  className="p-2 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                  title="Voir"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <button
                    onClick={() => onEdit(product)}
                    className="p-2 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={() => onDelete(product.id)}
                    className="p-2 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Informations détaillées */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {/* Statut */}
              <div className="flex items-center gap-2">
                {getStatusIcon(product.status)}
                <span className={`px-2 py-1 rounded-full text-xs ${
                  PRODUCT_STATUS_COLORS[product.status]?.bg || 'bg-gray-100 dark:bg-gray-700'
                } ${PRODUCT_STATUS_COLORS[product.status]?.text || 'text-gray-800 dark:text-gray-200'}`}>
                  {PRODUCT_STATUS_LABELS[product.status]}
                </span>
              </div>

              {/* Client */}
              <div>
                <span className="text-gray-500 dark:text-gray-400 text-xs">Client:</span>
                <div className="text-gray-700 dark:text-gray-300">
                  {product.metadata?.client || '-'}
                </div>
              </div>

              {/* Équipe */}
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Équipe:</span>
                  <div className="text-gray-700 dark:text-gray-300">
                    {product.metadata?.teamSize || 1} membre{product.metadata?.teamSize > 1 ? 's' : ''}
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Dates:</span>
                  <div className="text-gray-700 dark:text-gray-300">
                    {formatDate(product.startDate)}
                    {product.endDate && (
                      <div className="text-gray-500 dark:text-gray-400">
                        → {formatDate(product.endDate)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Technologies et catégorie */}
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {product.category && (
                    <div className="flex items-center gap-1">
                      <Tag className="w-3 h-3 text-gray-400" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {product.category}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {product.metadata?.technologies?.slice(0, 2).map((tech, index) => (
                    <span
                      key={index}
                      className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded"
                    >
                      {tech}
                    </span>
                  ))}
                  {product.metadata?.technologies && product.metadata.technologies.length > 2 && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      +{product.metadata.technologies.length - 2}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hierarchicalProducts.length === 0 && (
        <div className="text-center py-8">
          <Package className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Aucun projet trouvé</p>
        </div>
      )}
    </>
  );
};

export default ProductTable;
