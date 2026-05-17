import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function TrafficChart({ labels, data }) {
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Detected Threat Score',
        data,
        borderColor: '#0d6efd',
        backgroundColor: 'rgba(13,110,253,0.2)',
        tension: 0.3,
      },
    ],
  };

  return <Line data={chartData} />;
}

export default TrafficChart;
