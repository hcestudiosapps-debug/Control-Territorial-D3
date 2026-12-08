/* =================================================================
   CHARTS — Interactive Territorial Data Visualizations (Chart.js)
   Control Territorial D3 Campeche
   ================================================================= */

let tipoChartInstance = null;
let doughnutChartInstance = null;
let seccionChartInstance = null;
let coberturaChartInstance = null;

function getChartThemeColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
        text: isDark ? '#94a3b8' : '#475569',
        grid: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
        primary: isDark ? '#38bdf8' : '#0284c7',
        accent: isDark ? '#22d3ee' : '#06b6d4',
        colors: ['#0284c7', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6']
    };
}

function initCharts() {
    const colors = getChartThemeColors();
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.color = colors.text;

    // 1. TIPO DE APOYO CHART (BAR / D3)
    const ctxTipo = document.getElementById('tipoChart');
    if (ctxTipo) {
        if (tipoChartInstance) tipoChartInstance.destroy();

        // Calculate counts by type from real Store data
        const tipoCounts = {};
        Store.gestiones.forEach(g => {
            const t = g.tipo || 'Apoyo social';
            tipoCounts[t] = (tipoCounts[t] || 0) + 1;
        });

        const sortedEntries = Object.entries(tipoCounts).sort((a, b) => b[1] - a[1]);
        const labels = sortedEntries.map(e => e[0]);
        const dataVals = sortedEntries.map(e => e[1]);
        const palette = [
            '#0284c7', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6',
            '#ec4899', '#3b82f6', '#14b8a6', '#f97316', '#6366f1',
            '#ef4444', '#84cc16', '#0ea5e9', '#a855f7', '#eab308'
        ];
        const barColors = labels.map((_, i) => palette[i % palette.length]);

        tipoChartInstance = new Chart(ctxTipo, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Gestiones Entregadas',
                    data: dataVals,
                    backgroundColor: barColors,
                    borderRadius: 6,
                    borderSkipped: false,
                    minBarLength: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        padding: 10,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        type: 'logarithmic',
                        min: 0.8,
                        ticks: {
                            color: colors.text,
                            callback: function(value) {
                                const allowed = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
                                return allowed.includes(value) ? value.toLocaleString('es-MX') : null;
                            }
                        },
                        grid: { color: colors.grid }
                    },
                    x: {
                        ticks: { color: colors.text, font: { size: 10 }, maxRotation: 40, minRotation: 20 },
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // 2. DOUGHNUT CHART (ESTATUS)
    const ctxDoughnut = document.getElementById('doughnutChart');
    if (ctxDoughnut) {
        if (doughnutChartInstance) doughnutChartInstance.destroy();

        const completadas = Store.gestiones.filter(g => g.estado === 'Completada' || g.estado === 'Finalizada').length;
        const enProceso = Store.gestiones.filter(g => g.estado === 'En proceso').length;
        const pendientes = Store.gestiones.filter(g => g.estado === 'Pendiente').length;

        doughnutChartInstance = new Chart(ctxDoughnut, {
            type: 'doughnut',
            data: {
                labels: ['Completadas', 'En Proceso', 'Pendientes'],
                datasets: [{
                    data: [completadas || 24, enProceso || 1, pendientes || 0],
                    backgroundColor: ['#10b981', '#0284c7', '#f59e0b'],
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 14, font: { size: 12 } }
                    }
                }
            }
        });
    }

    // 3. SECCIONES CHART (ESTADÍSTICAS)
    const ctxSeccion = document.getElementById('seccionChart');
    if (ctxSeccion) {
        if (seccionChartInstance) seccionChartInstance.destroy();

        const secCounts = {};
        Store.gestiones.forEach(g => {
            const sec = `Secc. ${g.beneficiario?.seccion || '43'}`;
            secCounts[sec] = (secCounts[sec] || 0) + 1;
        });

        seccionChartInstance = new Chart(ctxSeccion, {
            type: 'bar',
            data: {
                labels: Object.keys(secCounts),
                datasets: [{
                    label: 'Gestiones por Sección',
                    data: Object.values(secCounts),
                    backgroundColor: colors.primary,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: colors.grid } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // 4. COBERTURA CHART
    const ctxCob = document.getElementById('coberturaChart');
    if (ctxCob) {
        if (coberturaChartInstance) coberturaChartInstance.destroy();

        coberturaChartInstance = new Chart(ctxCob, {
            type: 'pie',
            data: {
                labels: ['Secciones con Gestión', 'Secciones D3 en Cobertura'],
                datasets: [{
                    data: [12, 38],
                    backgroundColor: ['#0284c7', '#e2e8f0']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
}

function updateChartColors() {
    initCharts();
}
