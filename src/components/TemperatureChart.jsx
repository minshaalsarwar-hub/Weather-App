import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";
import { useRef } from "react";
const zeroLinePlugin = {
  id: "zeroLine",
  afterDraw: (chart) => {
    const { ctx, chartArea, scales } = chart;
    const yScale = scales.y;

    if (!yScale) return;

    // get pixel position of 0°C
    const zeroY = yScale.getPixelForValue(0);

    // Agar 0 scale ke range me nahi hai to line draw na kare
    if (zeroY < chartArea.top || zeroY > chartArea.bottom) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(chartArea.left, zeroY);
    ctx.lineTo(chartArea.right, zeroY);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "white";
    ctx.stroke();
    ctx.restore();
  }
};

ChartJS.register(zeroLinePlugin);

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function TemperatureChart({ temp, nextTemps = [], city }) {
  const chartRef = useRef();

  const temps = [temp, ...(nextTemps || [])];

  const data = {
    labels: ["Today", "Tomorrow", "Day 3"],
    datasets: [
      {
        data: temps,
        backgroundColor: (context) => {
          const chart = chartRef.current;
          if (!chart) return "gray";
          const ctx = chart.ctx;
          const gradient = ctx.createLinearGradient(0, 400, 0, 0);

          const value = context.raw;

          if (value >= 0) {
            gradient.addColorStop(0, "rgba(0,255,100,0.8)");
            gradient.addColorStop(1, "rgba(255,0,0,0.9)");
          } else {
            gradient.addColorStop(0, "rgba(0,0,255,0.9)");
            gradient.addColorStop(1, "rgba(0,255,100,0.8)");
          }

          return gradient;
        },
        borderRadius: 8,
        barThickness: 45
      }
    ]
  };

 const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },

  scales: {
    x: {
      grid: {
        display: false, // ❌ vertical grid lines band
        drawBorder: true // ✔ bottom wali line
      },
      ticks: {
        color: "white"
      }
    },

    y: {
      min: -80,
      max: 80,
      ticks: {
        stepSize: 3,
        callback: (v) => v + "°",
        color: "white"
      },
      grid: {
        drawBorder: true,      // ✔ left wali vertical line
        color: (ctx) => {
          if (ctx.tick.value === 0) return "white"; 
          return "transparent"; // baaki grid lines hide
        },
        lineWidth: (ctx) => (ctx.tick.value === 0 ? 2 : 0)
      }
    }
  }
};
  return (
    <div style={{ height: "420px", width: "280px", margin: "20px auto" }}>
      <Bar ref={chartRef} data={data} options={options} />
    </div>
  );
}

export default TemperatureChart;