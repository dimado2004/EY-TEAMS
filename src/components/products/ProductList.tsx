import React from 'react';
import { Clock, Eye, Edit2, Trash2 } from 'lucide-react';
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

const ProductList: React.FC<ProductListProps> = ({
  products,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  return (
    <div className="space-y-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">{product.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">{product.description}</p>
                
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Mis à jour le {product.updatedAt.toDate().toLocaleDateString()}
                    </span>
                  </div>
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