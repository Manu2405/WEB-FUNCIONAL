import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Printer, Calendar, TrendingUp, DollarSign, Package, Users, ShoppingCart, BarChart3, PieChart } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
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
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(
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
);

const API_URL = 'http://localhost:5000/api';

const ReportsManager = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState({
    ventas: [],
    productos: [],
    usuarios: [],
    totalVentas: 0,
    totalProductos: 0,
    totalUsuarios: 0,
    ventasPorMes: [],
    ventasPorEstado: [],
    productosPorCategoria: []
  });
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [chartType, setChartType] = useState('line');

  useEffect(() => {
    fetchReportData();
  }, [dateRange]);

  const formatPrice = (price) => {
    return `Bs. ${parseFloat(price).toFixed(2)}`;
  };

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [ventasRes, productosRes, usuariosRes] = await Promise.all([
        axios.get(`${API_URL}/Ventas`),
        axios.get(`${API_URL}/Productos`),
        axios.get(`${API_URL}/Usuarios`)
      ]);

      const filteredVentas = ventasRes.data.filter(v => 
        new Date(v.fecha) >= new Date(dateRange.start) && 
        new Date(v.fecha) <= new Date(dateRange.end)
      );

      const ventasPorMes = agruparVentasPorMes(filteredVentas);
      const ventasPorEstado = agruparVentasPorEstado(filteredVentas);
      const productosPorCategoria = agruparProductosPorCategoria(productosRes.data);
      const totalVentas = filteredVentas.reduce((sum, v) => sum + v.total, 0);

      setReportData({
        ventas: filteredVentas,
        productos: productosRes.data,
        usuarios: usuariosRes.data,
        totalVentas: totalVentas,
        totalProductos: productosRes.data.length,
        totalUsuarios: usuariosRes.data.length,
        ventasPorMes: ventasPorMes,
        ventasPorEstado: ventasPorEstado,
        productosPorCategoria: productosPorCategoria
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Error al cargar datos del reporte');
    } finally {
      setLoading(false);
    }
  };

  const agruparVentasPorMes = (ventas) => {
    const meses = {};
    ventas.forEach(venta => {
      const mes = new Date(venta.fecha).toLocaleString('es', { month: 'long', year: 'numeric' });
      if (!meses[mes]) {
        meses[mes] = { total: 0, cantidad: 0 };
      }
      meses[mes].total += venta.total;
      meses[mes].cantidad++;
    });
    return Object.entries(meses).map(([mes, data]) => ({ mes, ...data }));
  };

  const agruparVentasPorEstado = (ventas) => {
    const estados = {};
    ventas.forEach(venta => {
      if (!estados[venta.estado]) {
        estados[venta.estado] = 0;
      }
      estados[venta.estado]++;
    });
    return Object.entries(estados).map(([estado, cantidad]) => ({ estado, cantidad }));
  };

  const agruparProductosPorCategoria = (productos) => {
    const categorias = {};
    productos.forEach(producto => {
      const cat = producto.categoriaNombre || 'Sin categoría';
      if (!categorias[cat]) {
        categorias[cat] = 0;
      }
      categorias[cat]++;
    });
    return Object.entries(categorias).map(([categoria, cantidad]) => ({ categoria, cantidad }));
  };

  const generatePDF = async () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFillColor(236, 72, 153);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('Ecoment Belleza', pageWidth / 2, 25, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(18);
    doc.text('REPORTE GENERAL', pageWidth / 2, 55, { align: 'center' });

    doc.setFontSize(10);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 20, 70);
    doc.text(`Período: ${dateRange.start} al ${dateRange.end}`, 20, 77);

    doc.setFontSize(12);
    doc.text('ESTADÍSTICAS GENERALES', 20, 95);
    doc.setFontSize(10);
    doc.text(`Total de Ventas: ${formatPrice(reportData.totalVentas)}`, 20, 105);
    doc.text(`Total de Productos: ${reportData.totalProductos}`, 20, 112);
    doc.text(`Total de Usuarios: ${reportData.totalUsuarios}`, 20, 119);

    if (reportData.ventasPorMes.length > 0) {
      doc.text('VENTAS POR MES', 20, 140);
      autoTable(doc, {
        startY: 145,
        head: [['Mes', 'Cantidad', 'Total']],
        body: reportData.ventasPorMes.map(item => [
          item.mes,
          item.cantidad,
          formatPrice(item.total)
        ]),
        theme: 'striped',
        headStyles: { fillColor: [236, 72, 153], textColor: [255, 255, 255] },
        margin: { left: 20, right: 20 }
      });
    }

    const ultimasVentas = reportData.ventas.slice(0, 10);
    if (ultimasVentas.length > 0) {
      const finalY = doc.lastAutoTable?.finalY + 15 || 180;
      doc.text('ÚLTIMAS VENTAS', 20, finalY);
      autoTable(doc, {
        startY: finalY + 5,
        head: [['ID', 'Fecha', 'Cliente', 'Total', 'Estado']],
        body: ultimasVentas.map(v => [
          `#${v.idVenta}`,
          new Date(v.fecha).toLocaleDateString(),
          v.usuario?.nombre || 'Cliente',
          formatPrice(v.total),
          v.estado
        ]),
        theme: 'striped',
        headStyles: { fillColor: [236, 72, 153], textColor: [255, 255, 255] },
        margin: { left: 20, right: 20 }
      });
    }

    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Reporte generado automáticamente - Ecoment Belleza', pageWidth / 2, 280, { align: 'center' });

    doc.save(`reporte_${dateRange.start}_${dateRange.end}.pdf`);
    toast.success('Reporte descargado');
  };

  const handlePrint = () => {
    window.print();
  };

  // Datos para gráficas
  const ventasPorMesData = {
    labels: reportData.ventasPorMes.map(item => item.mes),
    datasets: [
      {
        label: 'Ventas (Bs.)',
        data: reportData.ventasPorMes.map(item => item.total),
        borderColor: 'rgb(236, 72, 153)',
        backgroundColor: 'rgba(236, 72, 153, 0.2)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Cantidad de Ventas',
        data: reportData.ventasPorMes.map(item => item.cantidad),
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        fill: true,
        tension: 0.4,
        yAxisID: 'y1',
      }
    ]
  };

  const ventasPorEstadoData = {
    labels: reportData.ventasPorEstado.map(item => item.estado),
    datasets: [
      {
        data: reportData.ventasPorEstado.map(item => item.cantidad),
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 0,
      }
    ]
  };

  const productosPorCategoriaData = {
    labels: reportData.productosPorCategoria.map(item => item.categoria),
    datasets: [
      {
        data: reportData.productosPorCategoria.map(item => item.cantidad),
        backgroundColor: [
          '#ff6b6b', '#4ecdc4', '#ffe66d', '#a8e6cf', 
          '#ffd93d', '#6c5ce7', '#a29bfe', '#fd79a8'
        ],
        borderWidth: 0,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) label += ': ';
            if (context.dataset.label === 'Ventas (Bs.)') {
              label += `Bs. ${context.raw.toFixed(2)}`;
            } else {
              label += context.raw;
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return 'Bs. ' + value;
          }
        }
      },
      y1: {
        position: 'right',
        beginAtZero: true,
        grid: {
          drawOnChartArea: false,
        },
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  const stats = [
    { title: 'Total Ventas', value: formatPrice(reportData.totalVentas), icon: DollarSign, color: 'green' },
    { title: 'Productos', value: reportData.totalProductos, icon: Package, color: 'pink' },
    { title: 'Usuarios', value: reportData.totalUsuarios, icon: Users, color: 'blue' },
    { title: 'Pedidos', value: reportData.ventas.length, icon: ShoppingCart, color: 'orange' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h3 className="text-xl font-bold">Reportes y Estadísticas</h3>
          <p className="text-gray-500 text-sm">Genera reportes detallados de tu negocio</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={generatePDF}
            className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-600 transition-colors"
          >
            <Download size={18} />
            <span>Exportar PDF</span>
          </button>
          <button
            onClick={handlePrint}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-600 transition-colors"
          >
            <Printer size={18} />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-gray-50 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Fecha Inicio</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Fecha Fin</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 border rounded-lg"
            />
          </div>
          <button
            onClick={fetchReportData}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Actualizar
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-gradient-to-r from-${stat.color}-50 to-${stat.color}-100 rounded-xl p-4`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <stat.icon size={32} className={`text-${stat.color}-500 opacity-50`} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tipo de gráfica selector */}
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => setChartType('line')}
          className={`px-3 py-1 rounded-lg text-sm transition-colors ${chartType === 'line' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          <BarChart3 size={16} className="inline mr-1" /> Línea
        </button>
        <button
          onClick={() => setChartType('bar')}
          className={`px-3 py-1 rounded-lg text-sm transition-colors ${chartType === 'bar' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          <BarChart3 size={16} className="inline mr-1" /> Barras
        </button>
      </div>

      {/* Gráfica de Ventas por Mes */}
      {reportData.ventasPorMes.length > 0 && (
        <div className="bg-white rounded-xl border p-6">
          <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary" />
            Ventas por Mes
          </h4>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="h-80">
              {chartType === 'line' ? (
                <Line data={ventasPorMesData} options={chartOptions} />
              ) : (
                <Bar data={ventasPorMesData} options={chartOptions} />
              )}
            </div>
          )}
        </div>
      )}

      {/* Gráficas de Estado y Categorías */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Estado de Ventas */}
        {reportData.ventasPorEstado.length > 0 && (
          <div className="bg-white rounded-xl border p-6">
            <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <PieChart size={20} className="text-primary" />
              Estado de Ventas
            </h4>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="h-64">
                <Doughnut data={ventasPorEstadoData} options={pieOptions} />
              </div>
            )}
          </div>
        )}

        {/* Productos por Categoría */}
        {reportData.productosPorCategoria.length > 0 && (
          <div className="bg-white rounded-xl border p-6">
            <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Package size={20} className="text-primary" />
              Productos por Categoría
            </h4>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="h-64">
                <Pie data={productosPorCategoriaData} options={pieOptions} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tabla de Ventas por Mes */}
      <div className="bg-white rounded-xl border p-6">
        <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-primary" />
          Detalle de Ventas por Mes
        </h4>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : reportData.ventasPorMes.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No hay datos disponibles</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Mes</th>
                  <th className="text-right py-2">Cantidad</th>
                  <th className="text-right py-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {reportData.ventasPorMes.map((item, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="py-2">{item.mes}</td>
                    <td className="text-right py-2">{item.cantidad}</td>
                    <td className="text-right py-2 font-semibold">{formatPrice(item.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t font-bold">
                  <td className="py-2">Total</td>
                  <td className="text-right py-2">{reportData.ventas.reduce((sum, v) => sum + 1, 0)}</td>
                  <td className="text-right py-2">{formatPrice(reportData.totalVentas)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Últimas Ventas */}
      <div className="bg-white rounded-xl border p-6">
        <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <ShoppingCart size={20} className="text-primary" />
          Últimas Ventas
        </h4>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : reportData.ventas.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No hay ventas registradas</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">ID</th>
                  <th className="text-left py-2">Fecha</th>
                  <th className="text-left py-2">Cliente</th>
                  <th className="text-right py-2">Total</th>
                  <th className="text-left py-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {reportData.ventas.slice(0, 10).map((venta) => (
                  <tr key={venta.idVenta} className="border-b">
                    <td className="py-2">#{venta.idVenta}</td>
                    <td className="py-2">{new Date(venta.fecha).toLocaleDateString()}</td>
                    <td className="py-2">{venta.usuario?.nombre || 'Cliente'}</td>
                    <td className="text-right py-2 font-semibold">{formatPrice(venta.total)}</td>
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        venta.estado === 'Entregado' ? 'bg-green-100 text-green-700' :
                        venta.estado === 'Enviado' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {venta.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsManager;