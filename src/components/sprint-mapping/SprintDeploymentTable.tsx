import React, { useState } from "react";
import {
  ExternalLink,
  Edit,
  GitBranch,
  Calendar,
  Globe,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronDown,
  ChevronRight,
  Users,
  Tag
} from "lucide-react";

import type { Product } from "../../types/product";
import { ENVIRONMENT_LABELS } from "../../types/product";
import ExportButtons from "./ExportButtons";


interface DeploymentTableProps {
  products: Product[];
  isViewer: boolean;
  showDependencies: boolean;
  onEditDeployment: (product: Product) => void;
  onEditDependencies: (product: Product) => void;
}

interface DeploymentInfo {
  environment: string;
  label: string;
  url?: string;
  lastDeployment?: string;
  status: "deployed" | "not-deployed" | "error";
}

const SprintDeploymentTable: React.FC<DeploymentTableProps> = ({
  products,
  isViewer,
  showDependencies,
  onEditDeployment,
  onEditDependencies
}) => {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Product | "deploymentCount";
    direction: "asc" | "desc";
  }>({ key: "name", direction: "asc" });

  const getAllEnvironments = () => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.metadata?.deployments)
        Object.keys(p.metadata.deployments).forEach(e => set.add(e));
    });
    return [...set].sort();
  };

  const environments = getAllEnvironments();

  const getDeploymentInfo = (product: Product, env: string): DeploymentInfo => {
    const d = product.metadata?.deployments?.[env];
    const label = ENVIRONMENT_LABELS[env as keyof typeof ENVIRONMENT_LABELS] || env;

    if (!d) return { environment: env, label, status: "not-deployed" };

    return {
      environment: env,
      label,
      url: d.url,
      lastDeployment: d.lastDeployment,
      status: d.url ? "deployed" : "error"
    };
  };

  const getDeploymentCount = (product: Product) =>
    product.metadata?.deployments
      ? Object.values(product.metadata.deployments).filter(d => d?.url).length
      : 0;

  const sortedProducts = [...products].sort((a, b) => {
    let aVal: any = a[sortConfig.key];
    let bVal: any = b[sortConfig.key];

    if (sortConfig.key === "deploymentCount") {
      aVal = getDeploymentCount(a);
      bVal = getDeploymentCount(b);
    }

    if (typeof aVal === "string") {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }

    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const toggle = (id: string) => {
    const n = new Set(expanded);
    n.has(id) ? n.delete(id) : n.add(id);
    setExpanded(n);
  };

  const getStatusIcon = (status: DeploymentInfo["status"]) =>
    status === "deployed" ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : status === "error" ? (
      <AlertCircle className="w-4 h-4 text-red-500" />
    ) : (
      <Clock className="w-4 h-4 text-gray-400" />
    );

  const getStatusText = (status: DeploymentInfo["status"]) =>
    status === "deployed"
      ? "Livré"
      : status === "error"
      ? "Erreur"
      : "Non livré";

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {products.length} sprint{products.length > 1 ? "s" : ""} •{" "}
          {environments.length} environnement{environments.length > 1 ? "s" : ""}
        </div>

        <ExportButtons
          products={products}
          filteredProducts={products}
          title="Tableau des Livraisons par Environnement"
          showDropdown={false}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4">Sprint</th>
              <th className="text-left py-3 px-4">Livraisons</th>

              {environments.map(env => (
                <th key={env} className="text-left py-3 px-4">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    {ENVIRONMENT_LABELS[env as keyof typeof ENVIRONMENT_LABELS] ||
                      env}
                  </div>
                </th>
              ))}

              {showDependencies && (
                <th className="text-left py-3 px-4">Dépendances</th>
              )}

              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {sortedProducts.map(product => {
              const isOpen = expanded.has(product.id);
              const depIn = product.metadata?.dependencies_in?.length || 0;
              const depOut = product.metadata?.dependencies_out?.length || 0;
              const count = getDeploymentCount(product);

              return (
                <React.Fragment key={product.id}>
                  <tr className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggle(product.id)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        >
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>

                        <div className="flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-blue-500" />
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {product.description}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      {count} / {environments.length}
                    </td>

                    {environments.map(env => {
                      const d = getDeploymentInfo(product, env);
                      return (
                        <td key={env} className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(d.status)}
                            <div className="flex flex-col">
                              <span className="text-sm">{getStatusText(d.status)}</span>

                              {d.url && (
                                <a
                                  href={d.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Voir
                                </a>
                              )}
                            </div>
                          </div>
                        </td>
                      );
                    })}

                    {showDependencies && (
                      <td className="py-4 px-4">
                        {depIn + depOut} ({depIn} in, {depOut} out)
                      </td>
                    )}

                    <td className="py-4 px-4">
                      <button
                        onClick={() => onEditDeployment(product)}
                        className="p-2 text-gray-400 hover:text-blue-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {showDependencies && (
                        <button
                          onClick={() => onEditDependencies(product)}
                          className="p-2 text-gray-400 hover:text-green-600"
                        >
                          <GitBranch className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <td
                        colSpan={
                          environments.length + (showDependencies ? 4 : 3)
                        }
                        className="py-4 px-4"
                      >
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div className="bg-white dark:bg-gray-700 p-3 rounded-lg">
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <Tag className="w-4 h-4" />
                                Informations Sprint
                              </h4>
                              <div className="text-sm space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-gray-400">Catégorie :</span>
                                  <span>{product.category || "N/A"}</span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-white dark:bg-gray-700 p-3 rounded-lg">
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <Globe className="w-4 h-4" />
                                Environnements
                              </h4>

                              {environments.map(env => {
                                const d = getDeploymentInfo(product, env);
                                return (
                                  <div
                                    key={env}
                                    className="flex justify-between text-sm"
                                  >
                                    <span className="text-gray-400">
                                      {d.label} :
                                    </span>
                                    <span>{getStatusText(d.status)}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SprintDeploymentTable;
