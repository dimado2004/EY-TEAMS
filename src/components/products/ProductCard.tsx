import React from 'react';
import { Clock, Eye, Edit2, Trash2, Package, ArrowRight, CheckSquare } from 'lucide-react';
import type { Product } from '../../types/product';
import { PRODUCT_STATUS_COLORS, PRODUCT_STATUS_LABELS } from '../../types/product';

interface ProductCardProps {
  product: Product;
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  // Add console logs to debug the issue
  console.log('Product object:', product);
  console.log('startDate type:', typeof product.startDate);
  console.log('startDate value:', product.startDate);
  console.log('endDate type:', typeof product.endDate);
  console.log('endDate value:', product.endDate);

  const isOverdue = () => {
    try {
      if (!product.endDate) return false;
      
      // Add more detailed logging
      console.log('Checking if overdue:', product.name);
      console.log('Has toDate?', typeof product.endDate.toDate === 'function');
      
      // Safe handling of endDate conversion
      let endDate;
      if (typeof product.endDate.toDate === 'function') {
        endDate = product.endDate.toDate();
      } else {
        endDate = new Date(product.endDate);
        console.log('Using fallback date conversion for endDate');
      }
      
      const now = new Date();
      return endDate < now && product.status !== 'deployed';
    } catch (error) {
      console.error('Error checking overdue status:', error);
      return false;
    }
  };

  const formatDate = (timestamp: any) => {
    try {
      // Safe handling of timestamp conversion
      if (typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleDateString();
      } else {
        console.log('Using fallback date conversion');
        return new Date(timestamp).toLocaleDateString();
      }
    } catch (error) {
      console.error('Error formatting date:', error, timestamp);
      return 'Invalid date';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-video w-full overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">{product.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
              {product.description}
            </p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs ${
            PRODUCT_STATUS_COLORS[product.status]?.bg || 'bg-gray-100 dark:bg-gray-700'
          } ${PRODUCT_STATUS_COLORS[product.status]?.text || 'text-gray-800 dark:text-gray-200'}`}>
            {PRODUCT_STATUS_LABELS[product.status]}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {product.metadata?.technologies?.slice(0, 3).map((tech, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs"
            >
              {tech}
            </span>
          ))}
          {(product.metadata?.technologies?.length || 0) > 3 && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-xs">
              +{(product.metadata?.technologies?.length || 0) - 3}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{formatDate(product.startDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onView}
              className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-lg"
              title="Voir"
            >
              <Eye className="w-4 h-4" />
            </button>
            {!isViewer && (
              <button
                onClick={onEdit}
                className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded-lg"
                title="Modifier"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            {isSuperAdmin && (
              <button
                onClick={onDelete}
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
  );
};

export default ProductCard;