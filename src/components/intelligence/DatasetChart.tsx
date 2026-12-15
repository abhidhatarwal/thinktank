"use client";

import React from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line, Radar } from "react-chartjs-2";
import type { Dataset } from "@/lib/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Tooltip,
  Legend
);

const PALETTE = ["#101A2C", "#B69A62", "#747D89", "#17191D"];

export function DatasetChart({ dataset }: { dataset: Dataset }) {
  const chartData = {
    labels: dataset.seriesData.labels,
    datasets: dataset.seriesData.datasets.map((ds, idx) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: PALETTE[idx % PALETTE.length],
      borderColor: PALETTE[idx % PALETTE.length],
      borderWidth: 2,
      tension: 0.25,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "#17191D",
          font: { size: 11 },
        },
      },
    },
  };

  return (
    <div className="h-72 w-full">
      {dataset.chartType === "line" ? (
        <Line data={chartData} options={options} />
      ) : dataset.chartType === "doughnut" ? (
        <Doughnut data={chartData} options={options} />
      ) : dataset.chartType === "radar" ? (
        <Radar data={chartData} options={options} />
      ) : (
        <Bar data={chartData} options={options} />
      )}
    </div>
  );
}
