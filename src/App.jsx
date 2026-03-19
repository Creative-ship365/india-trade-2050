import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  BarChart3,
  ArrowRight,
  Activity,
  Moon,
  Sun,
  PieChart as PieIcon
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, ArcElement, Filler
);

// --- DATA DEFINITIONS ---
const years = ['2026', '2030', '2035', '2040', '2045', '2050'];
const exportsData = [850, 1150, 1650, 2300, 3100, 4200];
const importsData = [1050, 1300, 1750, 2350, 3000, 3800];
const balanceData = exportsData.map((exp, i) => exp - importsData[i]);

const exportsDataMap = {
  '2026': { total: 850, comp: [35, 15, 10, 20, 5, 15] },
  '2030': { total: 1150, comp: [34, 13, 15, 17, 8, 13] },
  '2035': { total: 1650, comp: [33, 11, 20, 14, 11, 11] },
  '2040': { total: 2300, comp: [32, 9, 25, 11, 14, 9] },
  '2045': { total: 3100, comp: [31, 7, 30, 8, 17, 7] },
  '2050': { total: 4200, comp: [30, 5, 35, 5, 20, 5] }
};

const importsDataMap = {
  '2026': { total: 1050, comp: [30, 20, 15, 10, 10, 15] },
  '2030': { total: 1300, comp: [26, 19, 18, 12, 9, 16] },
  '2035': { total: 1750, comp: [22, 18, 21, 14, 8, 17] },
  '2040': { total: 2350, comp: [18, 17, 24, 16, 7, 18] },
  '2045': { total: 3000, comp: [14, 16, 27, 18, 6, 19] },
  '2050': { total: 3800, comp: [10, 15, 30, 20, 5, 20] }
};

const exportSectors = ['IT & Digital Services', 'Traditional Agriculture', 'Advanced Manufacturing', 'Textiles & Garments', 'Green Energy Tech', 'Other Sectors'];
const importSectors = ['Crude Oil & Energy', 'Electronic Goods', 'Machinery & Eqpt.', 'Chemicals & Pharma', 'Gold & Metals', 'Other Imports'];

// Wrapper for multiline chart labels
const wrapLabel = (label) => {
  if (label.length <= 16) return label;
  const words = label.split(' ');
  const lines = [];
  let currentLine = '';
  words.forEach(word => {
    if ((currentLine + word).length > 16) {
      if (currentLine) lines.push(currentLine.trim());
      currentLine = word + ' ';
    } else {
      currentLine += word + ' ';
    }
  });
  if (currentLine) lines.push(currentLine.trim());
  return lines;
};

const wrappedExportSectors = exportSectors.map(wrapLabel);
const wrappedImportSectors = importSectors.map(wrapLabel);

const colors = {
  teal: '#14b8a6',
  purple: '#a855f7',
  orange: '#f97316',
  donutColors: ['#a855f7', '#f59e0b', '#14b8a6', '#f43f5e', '#3b82f6', '#64748b'],
  importDonutColors: ['#f43f5e', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#94a3b8']
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [yearA, setYearA] = useState('2026');
  const [yearB, setYearB] = useState('2050');

  const [exportInsight, setExportInsight] = useState(null);
  const [importInsight, setImportInsight] = useState(null);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    setExportInsight(null);
    setImportInsight(null);
  }, [yearA, yearB]);

  // Global Chart config variables based on theme
  const getTextColor = () => isDark ? '#cbd5e1' : '#475569';
  const getGridColor = () => isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  ChartJS.defaults.font.family = "'Inter', sans-serif";
  ChartJS.defaults.color = getTextColor();

  // Common Tooltip Config
  const tooltipOptions = {
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    titleColor: '#fff',
    bodyColor: '#e2e8f0',
    borderColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    padding: 12,
    cornerRadius: 8,
    callbacks: {
      title: (tooltipItems) => {
        const item = tooltipItems[0];
        let label = item.chart.data.labels[item.dataIndex];
        return Array.isArray(label) ? label.join(' ') : label;
      }
    }
  };

  // Create Gradient Functions for Line Chart
  const createGradient = (ctx, chartArea, colorStart) => {
    if (!ctx || !chartArea) return colorStart;
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    return gradient;
  };

  // --- CHART CONFIGURATIONS ---
  const macroChartData = {
    labels: years,
    datasets: [
      {
        label: 'Total Exports',
        data: exportsData,
        borderColor: colors.teal,
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgba(20, 184, 166, 0.5)');
        },
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: colors.teal,
        pointBorderColor: '#fff',
        pointHoverRadius: 8
      },
      {
        label: 'Total Imports',
        data: importsData,
        borderColor: colors.purple,
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return null;
          return createGradient(ctx, chartArea, 'rgba(168, 85, 247, 0.5)');
        },
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: colors.purple,
        pointBorderColor: '#fff',
        pointHoverRadius: 8
      }
    ]
  };

  const macroChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      tooltip: tooltipOptions,
      legend: { labels: { color: getTextColor(), font: { weight: '600' } } }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: getTextColor(), font: { weight: 'bold' } } },
      y: {
        grid: { color: getGridColor() },
        ticks: { color: getTextColor(), callback: (value) => '$' + value }
      }
    }
  };

  const balanceChartData = {
    labels: years,
    datasets: [{
      label: 'Net Trade Balance',
      data: balanceData,
      backgroundColor: balanceData.map(val => val < 0 ? colors.orange : colors.teal),
      borderRadius: 6,
    }]
  };

  const balanceChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { tooltip: tooltipOptions, legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: getTextColor() } },
      y: {
        grid: { color: getGridColor(), zeroLineColor: getTextColor() },
        ticks: { color: getTextColor() }
      }
    }
  };

  const getDonutOptions = (type, yearData) => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    onClick: (e, elements) => {
      if (!elements || elements.length === 0) return;
      const index = elements[0].index;
      const dataMap = type === 'export' ? exportsDataMap : importsDataMap;
      const sectorNames = type === 'export' ? exportSectors : importSectors;

      const pctA = dataMap[yearA].comp[index];
      const valA = (pctA / 100) * dataMap[yearA].total;
      const pctB = dataMap[yearB].comp[index];
      const valB = (pctB / 100) * dataMap[yearB].total;

      const insight = {
        sector: sectorNames[index],
        pctA, valA, pctB, valB, diff: valB - valA
      };

      if (type === 'export') setExportInsight(insight);
      else setImportInsight(insight);
    },
    onHover: (e, elements) => {
      e.native.target.style.cursor = elements[0] ? 'pointer' : 'default';
    },
    plugins: {
      tooltip: {
        ...tooltipOptions,
        callbacks: {
          ...tooltipOptions.callbacks,
          label: (context) => {
            const percent = context.raw;
            const totalBase = yearData.total;
            const usdValue = ((percent / 100) * totalBase).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
            return ` Share: ${percent}% ($${usdValue} Billion)`;
          }
        }
      },
      legend: { position: 'right', labels: { color: getTextColor(), padding: 15, usePointStyle: true, boxWidth: 8 } }
    }
  });

  // --- RENDER HELPERS ---
  const InsightPanel = ({ data, type, colorHex, borderClass, textClass }) => {
    if (!data) return null;
    const isPositive = data.diff >= 0;
    const changeColor = isPositive ? 'text-teal-500' : 'text-orange-500';

    return (
      <div className={`mt-2 mb-6 backdrop-blur-xl bg-white/70 dark:bg-slate-900/80 border border-white/40 dark:border-slate-700 border-l-4 ${borderClass} shadow-xl rounded-2xl p-6 transition-all duration-300`}>
        <h4 className={`text-sm uppercase tracking-wider font-semibold ${textClass} mb-2`}>{type} Insight</h4>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <p className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white max-w-[200px]">{data.sector}</p>
          <div className="flex flex-wrap items-center justify-between flex-grow gap-4">
            <div className="text-left md:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Year {yearA}</p>
              <p className="font-bold text-lg text-slate-700 dark:text-slate-300">${data.valA.toFixed(1)}B <span className="text-sm font-normal">({data.pctA}%)</span></p>
            </div>
            <div className="hidden md:block text-slate-300 dark:text-slate-600 font-bold text-xl">➔</div>
            <div className="text-left md:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Year {yearB}</p>
              <p className="font-bold text-lg text-slate-700 dark:text-slate-300">${data.valB.toFixed(1)}B <span className="text-sm font-normal">({data.pctB}%)</span></p>
            </div>
            <div className="text-left md:text-right bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-xl min-w-[140px] shadow-sm">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Total Change</p>
              <p className={`font-extrabold text-2xl md:text-3xl ${changeColor}`}>
                {isPositive ? '+' : ''}${data.diff.toFixed(1)}B
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 relative overflow-x-hidden">

      {/* GLOBAL CSS FOR EXACT HTML MATCH */}
      <style>{`
        .glossy-card {
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.3s ease;
        }
        .glossy-card:hover { transform: translateY(-2px); box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.15); }
        .dark .glossy-card {
            background: linear-gradient(145deg, rgba(30,41,59,0.8) 0%, rgba(15,23,42,0.9) 100%);
            border-top: 1px solid rgba(255,255,255,0.1); border-left: 1px solid rgba(255,255,255,0.05);
            border-right: 1px solid rgba(0,0,0,0.4); border-bottom: 1px solid rgba(0,0,0,0.6);
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }
        .light .glossy-card {
            background: linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.7) 100%);
            border: 1px solid rgba(255,255,255,0.6); box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.1);
        }
        .text-gradient {
            background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            background-image: linear-gradient(to right, #14b8a6, #a855f7, #f97316);
        }
        /* Custom Toggle exactly like HTML version */
        .toggle-checkbox:checked { transform: translateX(100%); border-color: #14b8a6; }
        .toggle-checkbox:checked + .toggle-label { background-color: #14b8a6; }
        
        .table-wrapper { max-height: 400px; overflow-y: auto; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .dark ::-webkit-scrollbar-thumb { background: #475569; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>

      {/* Decorative Background Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-teal-500/20 blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed top-[20%] right-[-10%] w-[30%] h-[50%] rounded-full bg-purple-500/20 blur-[100px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-orange-500/10 blur-[120px] pointer-events-none z-0"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">

        {/* Header & Controls */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 glossy-card rounded-2xl p-6 sm:p-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-2">
              India Trade <span className="text-gradient">2050</span>
            </h1>
            <p className="text-sm md:text-lg text-slate-500 dark:text-slate-400 font-medium">Strategic 5-Year Milestone Projections</p>
          </div>

          {/* Theme Toggle (Exact HTML Match) */}
          <div className="mt-6 md:mt-0 flex items-center space-x-3 bg-slate-200 dark:bg-slate-800 py-2 px-4 rounded-full border border-slate-300 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Light</span>
            <div className="relative inline-block w-12 align-middle select-none transition duration-200 ease-in">
              <input type="checkbox" id="themeToggle" checked={isDark} onChange={() => setIsDark(!isDark)} className="toggle-checkbox absolute left-0 block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-300 ease-in-out z-10" />
              <label htmlFor="themeToggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-slate-400 cursor-pointer transition-colors duration-300"></label>
            </div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Dark</span>
          </div>
        </header>

        {/* KPI Data Tiles */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="glossy-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/20 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
            <p className="text-sm uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mb-1">2050 Export Target</p>
            <h3 className="text-3xl lg:text-4xl font-bold text-teal-500">$4.20 Trillion</h3>
            <p className="text-xs mt-2 text-slate-500 dark:text-slate-400">Up from $850B in 2026</p>
          </div>

          <div className="glossy-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/20 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
            <p className="text-sm uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mb-1">Trade Balance Flip</p>
            <h3 className="text-3xl lg:text-4xl font-bold text-purple-500">2045 Est.</h3>
            <p className="text-xs mt-2 text-slate-500 dark:text-slate-400">Transition from Deficit to Surplus</p>
          </div>

          <div className="glossy-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/20 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
            <p className="text-sm uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 mb-1">Growth Catalyst</p>
            <h3 className="text-3xl lg:text-4xl font-bold text-orange-500">Adv. Mfg.</h3>
            <p className="text-xs mt-2 text-slate-500 dark:text-slate-400">Dominant export sector by 2040</p>
          </div>

          <div className="glossy-card rounded-2xl p-6 relative overflow-hidden group flex flex-col justify-center border-l-4 border-l-teal-500">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              "Strategic policies accelerating domestic production will narrow the gap over 5-year intervals."
            </p>
          </div>
        </section>

        {/* Main Data Visualizations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <section className="lg:col-span-2 glossy-card rounded-3xl p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
                <span className="w-3 h-8 bg-teal-500 rounded-full mr-3 inline-block"></span> Import vs. Export Trajectory
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Cumulative volume in USD Billions over 5-year intervals. Highlights the projected inflection point where exports surpass imports.</p>
            </div>
            <div className="w-full h-[300px] md:h-[400px]">
              <Line data={macroChartData} options={macroChartOptions} />
            </div>
          </section>

          <section className="lg:col-span-1 glossy-card rounded-3xl p-6 sm:p-8 flex flex-col">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
                <span className="w-3 h-8 bg-orange-500 rounded-full mr-3 inline-block"></span> Net Balance
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">The closing of the trade deficit gap.</p>
            </div>
            <div className="flex-grow w-full min-h-[300px]">
              <Bar data={balanceChartData} options={balanceChartOptions} />
            </div>
          </section>
        </div>

        {/* Composition Shifts */}
        <section className="glossy-card rounded-3xl p-6 sm:p-8 mb-12">
          <div className="mb-8 text-center max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white mb-3">Structural Trade Shifts</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-2">Compare the composition of imports and exports across any two projected milestones.</p>
            <p className="text-teal-500 text-sm font-semibold mb-6 animate-pulse">👆 Click on any chart segment to see the total change below.</p>

            {/* Interactive Year Selectors */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 bg-slate-100 dark:bg-slate-800/80 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Compare</label>
                <select value={yearA} onChange={(e) => setYearA(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md px-4 py-2 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold cursor-pointer">
                  {years.map(y => <option key={`A-${y}`} value={y}>{y}</option>)}
                </select>
              </div>
              <span className="text-slate-400 dark:text-slate-500 font-bold mx-2">VS</span>
              <div className="flex items-center gap-2">
                <select value={yearB} onChange={(e) => setYearB(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md px-4 py-2 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 font-bold cursor-pointer">
                  {years.map(y => <option key={`B-${y}`} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Export Row */}
          <h3 className="text-xl font-bold text-teal-500 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Export Composition</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-2">
            <div className="bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 relative">
              <h3 className="text-center font-semibold text-slate-600 dark:text-slate-300 mb-4 tracking-wide uppercase text-sm">{yearA} Exports (${exportsDataMap[yearA].total}B)</h3>
              <div className="h-[250px] md:h-[300px] w-full">
                <Doughnut
                  data={{ labels: wrappedExportSectors, datasets: [{ data: exportsDataMap[yearA].comp, backgroundColor: colors.donutColors, borderWidth: 0 }] }}
                  options={getDonutOptions('export', exportsDataMap[yearA])}
                />
              </div>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 relative">
              <h3 className="text-center font-semibold text-slate-600 dark:text-slate-300 mb-4 tracking-wide uppercase text-sm">{yearB} Exports (${exportsDataMap[yearB].total}B)</h3>
              <div className="h-[250px] md:h-[300px] w-full">
                <Doughnut
                  data={{ labels: wrappedExportSectors, datasets: [{ data: exportsDataMap[yearB].comp, backgroundColor: colors.donutColors, borderWidth: 0 }] }}
                  options={getDonutOptions('export', exportsDataMap[yearB])}
                />
              </div>
            </div>
          </div>
          <InsightPanel data={exportInsight} type="Export" borderClass="border-teal-500" textClass="text-teal-500" />

          {/* Import Row */}
          <h3 className="text-xl font-bold text-purple-500 mt-6 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">Import Composition</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-2">
            <div className="bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 relative">
              <h3 className="text-center font-semibold text-slate-600 dark:text-slate-300 mb-4 tracking-wide uppercase text-sm">{yearA} Imports (${importsDataMap[yearA].total}B)</h3>
              <div className="h-[250px] md:h-[300px] w-full">
                <Doughnut
                  data={{ labels: wrappedImportSectors, datasets: [{ data: importsDataMap[yearA].comp, backgroundColor: colors.importDonutColors, borderWidth: 0 }] }}
                  options={getDonutOptions('import', importsDataMap[yearA])}
                />
              </div>
            </div>
            <div className="bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 relative">
              <h3 className="text-center font-semibold text-slate-600 dark:text-slate-300 mb-4 tracking-wide uppercase text-sm">{yearB} Imports (${importsDataMap[yearB].total}B)</h3>
              <div className="h-[250px] md:h-[300px] w-full">
                <Doughnut
                  data={{ labels: wrappedImportSectors, datasets: [{ data: importsDataMap[yearB].comp, backgroundColor: colors.importDonutColors, borderWidth: 0 }] }}
                  options={getDonutOptions('import', importsDataMap[yearB])}
                />
              </div>
            </div>
          </div>
          <InsightPanel data={importInsight} type="Import" borderClass="border-purple-500" textClass="text-purple-500" />
        </section>

        {/* Data Table */}
        <section className="glossy-card rounded-3xl p-6 sm:p-8 mb-12">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <span className="w-3 h-8 bg-purple-500 rounded-full mr-3 inline-block"></span> 5-Year Interval Data Log
          </h2>
          <div className="table-wrapper rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="py-4 px-6 font-semibold text-sm uppercase tracking-wider text-slate-600 dark:text-slate-300">Milestone Year</th>
                  <th className="py-4 px-6 font-semibold text-sm uppercase tracking-wider text-teal-500">Exports (USD Bn)</th>
                  <th className="py-4 px-6 font-semibold text-sm uppercase tracking-wider text-purple-500">Imports (USD Bn)</th>
                  <th className="py-4 px-6 font-semibold text-sm uppercase tracking-wider text-orange-500">Trade Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
                {years.map((year, index) => {
                  const isSurplus = balanceData[index] >= 0;
                  return (
                    <tr key={year} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-4 px-6 font-semibold">{year}</td>
                      <td className="py-4 px-6">${exportsData[index].toLocaleString()} B</td>
                      <td className="py-4 px-6">${importsData[index].toLocaleString()} B</td>
                      <td className={`py-4 px-6 font-bold ${isSurplus ? 'text-teal-500' : 'text-orange-500'}`}>
                        {isSurplus ? '+' : ''}${balanceData[index].toLocaleString()} B
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}