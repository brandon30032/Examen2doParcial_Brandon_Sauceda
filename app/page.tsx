 "use client";

import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

type Analytics = {
  totalProducts: number;
  categoryAverages: { category: string; averageValue: number }[];
  brandCounts: { brand: string; quantity: number }[];
};

export default function Home() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await fetch("/api/analytics");
        if (!response.ok) throw new Error("Error al consultar los datos.");
        const result: Analytics = await response.json();
        setAnalytics(result);
      } catch {
        setError("No se pudieron cargar los datos. Verifica el archivo CSV.");
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const lineData = {
    labels: analytics?.categoryAverages.map((item) => item.category) ?? [],
    datasets: [
      {
        label: "Valor promedio (USD)",
        data: analytics?.categoryAverages.map((item) => item.averageValue) ?? [],
        borderColor: "#0f9f9a",
        backgroundColor: "rgba(15, 159, 154, 0.12)",
        pointBackgroundColor: "#0f9f9a",
        pointRadius: 4,
        borderWidth: 2,
        tension: 0.3,
        fill: true,
      },
    ],
  };

  const pieData = {
    labels: analytics?.brandCounts.map((item) => item.brand) ?? [],
    datasets: [
      {
        label: "Cantidad de productos",
        data: analytics?.brandCounts.map((item) => item.quantity) ?? [],
        backgroundColor: ["#f45b79", "#3298d4", "#ffc857", "#8b78c6", "#58b89b"],
        borderColor: "#ffffff",
        borderWidth: 3,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" as const },
      tooltip: {
        callbacks: {
          label: (context: { parsed: { y: number | null } }) =>
            ` Promedio: $${(context.parsed.y ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: string | number) => `$${Number(value).toLocaleString("en-US")}`,
        },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" as const },
      tooltip: {
        callbacks: {
          label: (context: { label: string; parsed: number }) =>
            ` ${context.label}: ${context.parsed} productos`,
        },
      },
    },
  };

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-mark">P</div>
        <div>
          <p className="eyebrow">DASHBOARD · DESARROLLO WEB II</p>
          <h1>Análisis de productos</h1>
        </div>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">INFORMACIÓN GENERAL</p>
          <h2>Visualización de datos</h2>
          <p className="intro-copy">
            Explora el valor promedio de los productos por categoría y la distribución
            de productos por marca.
          </p>
        </div>
        <div className="summary-card">
          <span>Total de productos</span>
          <strong>{loading ? "…" : analytics?.totalProducts ?? "—"}</strong>
          <small>Registros del archivo CSV</small>
        </div>
      </section>

      {loading && <p className="status">Cargando información del archivo…</p>}
      {error && <p className="error-message">{error}</p>}

      {analytics && (
        <section className="charts-grid">
          <article className="chart-card line-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">EJERCICIO 01</p>
                <h3>Valor promedio por categoría</h3>
                <p>Promedio del campo value, agrupado por category.code.</p>
              </div>
              <span className="chart-tag">Gráfico lineal</span>
            </div>
            <div className="chart-area line-area">
              <Line data={lineData} options={lineOptions} />
            </div>
          </article>

          <article className="chart-card pie-card">
            <div className="card-heading">
              <div>
                <p className="eyebrow">EJERCICIO 02</p>
                <h3>Cantidad de productos por marca</h3>
                <p>Conteo de registros agrupados por brand.code.</p>
              </div>
              <span className="chart-tag">Gráfico circular</span>
            </div>
            <div className="chart-area pie-area">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </article>
        </section>
      )}

      {analytics && (
        <section className="details-grid">
          <article className="detail-card">
            <h3>Promedios por categoría</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Categoría</th><th>Valor promedio</th></tr></thead>
                <tbody>
                  {analytics.categoryAverages.map((item) => (
                    <tr key={item.category}>
                      <td>{item.category}</td>
                      <td>${item.averageValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
          <article className="detail-card">
            <h3>Productos por marca</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Marca</th><th>Cantidad</th></tr></thead>
                <tbody>
                  {analytics.brandCounts.map((item) => (
                    <tr key={item.brand}>
                      <td>{item.brand}</td>
                      <td>{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      <footer>Dashboard de productos · Datos procesados desde CSV mediante un servicio backend.</footer>
    </main>
  );
}
