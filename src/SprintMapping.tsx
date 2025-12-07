import React, { useState, useEffect, useRef } from "react";
import { Map, RefreshCcw } from "lucide-react";

interface SprintNode {
  id: string;
  name: string;
  status: "planning" | "active" | "completed";
}

const SprintMapping: React.FC = () => {
  const [nodes, setNodes] = useState<SprintNode[]>([]);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    // Simulation d’un fetch (remplaçable par Firestore)
    setTimeout(() => {
      setNodes([
        { id: "1", name: "Sprint Alpha", status: "active" },
        { id: "2", name: "Sprint Beta", status: "planning" },
        { id: "3", name: "Sprint Release", status: "completed" },
      ]);
      setLoading(false);
    }, 700);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => {
        console.error("Fullscreen error:", err.message);
      });
    } else {
      document.exitFullscreen().catch((err) => {
        console.error("Exit fullscreen error:", err.message);
      });
    }
  };

  return (
    <div className="space-y-6" ref={containerRef}>
      {/* HEADER */}
      <div className="flex items-center justify-between py-4">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Map className="w-8 h-8 text-purple-600" />
          Cartographie des Sprints
        </h1>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white"
          >
            {viewMode === "grid" ? "Vue Liste" : "Vue Grille"}
          </button>

          <button
            onClick={toggleFullscreen}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            {isFullscreen ? "Quitter plein écran" : "Plein écran"}
          </button>

          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
          >
            <RefreshCcw className="w-4 h-4" />
            Actualiser
          </button>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">
          Liste des Sprints
        </h3>

        {loading ? (
          <p className="text-gray-700 dark:text-gray-300">Chargement...</p>
        ) : nodes.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            Aucun sprint disponible
          </p>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nodes.map((sprint) => (
              <div
                key={sprint.id}
                className="rounded-lg shadow p-4 border bg-white dark:bg-gray-800"
              >
                <h2 className="text-xl font-semibold">{sprint.name}</h2>

                <span
                  className={`inline-block mt-2 px-3 py-1 text-sm rounded-full text-white ${
                    sprint.status === "active"
                      ? "bg-green-600"
                      : sprint.status === "planning"
                      ? "bg-blue-600"
                      : "bg-gray-500"
                  }`}
                >
                  {sprint.status === "active"
                    ? "Actif"
                    : sprint.status === "planning"
                    ? "Planification"
                    : "Terminé"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <ul className="space-y-4">
            {nodes.map((sprint) => (
              <li
                key={sprint.id}
                className="flex justify-between items-center p-4 rounded-lg shadow border bg-white dark:bg-gray-800"
              >
                <span className="text-lg font-semibold">{sprint.name}</span>

                <span
                  className={`px-3 py-1 text-sm rounded-full text-white ${
                    sprint.status === "active"
                      ? "bg-green-600"
                      : sprint.status === "planning"
                      ? "bg-blue-600"
                      : "bg-gray-500"
                  }`}
                >
                  {sprint.status === "active"
                    ? "Actif"
                    : sprint.status === "planning"
                    ? "Planification"
                    : "Terminé"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SprintMapping;
