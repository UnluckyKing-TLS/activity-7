// W3.5 Activity 7: Data Visualization with Chart.js
// Learning Objectives: Transform API data into visual charts

class DataVisualizationManager {
    constructor() {
        this.charts = {};
        this.apiData = {};
        this.colors = {
            weather: {
                temperature: '#4CAF50',
                humidity: '#2196F3'
            }
        };
        // Doughnut chart filtering state
        this.userChartFilters = {
            hiddenSegments: new Set(),
            showOnlyAbove15: false,
            hideBelow5: false,
            originalData: null
        };
        this.initializeEventListeners();
        this.initializeCharts();
        this.loadColorPreferences();
    }

    loadColorPreferences() {
        const savedColors = localStorage.getItem('chartColors');
        if (savedColors) {
            this.colors = JSON.parse(savedColors);
            this.applySavedColors();
        }
    }

    saveColorPreferences() {
        localStorage.setItem('chartColors', JSON.stringify(this.colors));
        this.applySavedColors();
    }

    resetColorPreferences() {
        this.colors = {
            weather: {
                temperature: '#4CAF50',
                humidity: '#2196F3'
            }
        };
        localStorage.removeItem('chartColors');
        this.applySavedColors();
    }

    applySavedColors() {
        if (document.getElementById('tempColor')) {
            document.getElementById('tempColor').value = this.colors.weather.temperature;
            document.getElementById('humidityColor').value = this.colors.weather.humidity;
        }
        this.updateChartColors();
    }

    updateChartColors() {
        if (this.charts.weather) {
            const tempDataset = this.charts.weather.data.datasets[0];
            const humidityDataset = this.charts.weather.data.datasets[1];
            
            tempDataset.borderColor = this.colors.weather.temperature;
            tempDataset.backgroundColor = this.hexToRgba(this.colors.weather.temperature, 0.1);
            
            humidityDataset.borderColor = this.colors.weather.humidity;
            humidityDataset.backgroundColor = this.hexToRgba(this.colors.weather.humidity, 0.1);
            
            this.charts.weather.update();
        }
    }

    hexToRgba(hex, alpha = 1) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    initializeEventListeners() {
        // Chart data loading buttons
        document.getElementById('loadWeatherData').addEventListener('click', () => this.loadWeatherData());
        document.getElementById('loadStockData').addEventListener('click', () => this.loadStockData());
        document.getElementById('loadUserData').addEventListener('click', () => this.loadUserData());
        document.getElementById('clearCharts').addEventListener('click', () => this.clearAllCharts());
        
        // Color picker events
        document.getElementById('saveColors').addEventListener('click', () => {
            this.colors.weather.temperature = document.getElementById('tempColor').value;
            this.colors.weather.humidity = document.getElementById('humidityColor').value;
            this.saveColorPreferences();
            this.updateStatus('Color preferences saved!', 'success');
        });
        
        document.getElementById('resetColors').addEventListener('click', () => {
            this.resetColorPreferences();
            this.updateStatus('Colors reset to defaults', 'info');
        });

        // Stock chart sort events
        document.getElementById('sortAZ')?.addEventListener('click', () => this.sortStockChart('az'));
        document.getElementById('sortZA')?.addEventListener('click', () => this.sortStockChart('za'));
        document.getElementById('sortPrice')?.addEventListener('click', () => this.sortStockChart('price'));

        // Doughnut chart filter events
        document.getElementById('toggleFilter15')?.addEventListener('click', () => this.toggleAbove15Filter());
        document.getElementById('toggleFilter5')?.addEventListener('click', () => this.toggleBelow5Filter());
        document.getElementById('resetFilters')?.addEventListener('click', () => this.resetUserChartFilters());

        // Chart export events
        document.getElementById('downloadWeather')?.addEventListener('click', () => this.exportChart('weather'));
        document.getElementById('downloadStock')?.addEventListener('click', () => this.exportChart('stock'));
        document.getElementById('downloadUser')?.addEventListener('click', () => this.exportChart('user'));
        document.getElementById('downloadPerformance')?.addEventListener('click', () => this.exportChart('performance'));
    }

    initializeCharts() {
        // Initialize empty charts with default configurations
        this.initializeWeatherChart();
        this.initializeStockChart();
        this.initializeUserChart();
        this.initializePerformanceChart();
    }

    updateStatus(message, type = 'info') {
        const statusElement = document.getElementById('status');
        const indicator = statusElement.querySelector('.status-indicator');

        indicator.textContent = message;
        indicator.className = `status-indicator ${type}`;

        // Auto-clear status after 3 seconds
        setTimeout(() => {
            indicator.textContent = 'Ready';
            indicator.className = 'status-indicator';
        }, 3000);
    }

    async loadWeatherData() {
        this.updateStatus('Loading weather data...', 'loading');

        try {
            // Simulate API call with mock weather data
            const weatherData = await this.simulateWeatherAPI();
            this.apiData.weather = weatherData;

            this.updateWeatherChart(weatherData);
            this.updateDataPreview('Weather', weatherData);
            this.updateStatus('Weather data loaded successfully!', 'success');

        } catch (error) {
            console.error('Weather data loading failed:', error);
            this.updateStatus('Failed to load weather data', 'error');
        }
    }

    async loadStockData() {
        this.updateStatus('Loading stock data...', 'loading');

        try {
            // Simulate API call with mock stock data
            const stockData = await this.simulateStockAPI();
            this.apiData.stock = stockData;
            
            // Store original data for sorting (including colors)
            this.stockData = { 
                labels: [...stockData.labels], 
                prices: [...stockData.prices],
                colors: [
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)'
                ]
            };
            
            // Update chart first
            this.updateStockChart(stockData);
            
            // Apply current sort
            this.sortStockChart(this.currentSort || 'az');
            
            this.updateDataPreview('Stock', stockData);
            this.updateStatus('Stock data loaded successfully!', 'success');

        } catch (error) {
            console.error('Stock data loading failed:', error);
            this.updateStatus('Failed to load stock data', 'error');
        }
    }

    async loadUserData() {
        this.updateStatus('Loading user analytics...', 'loading');

        try {
            // Simulate API call with mock user data
            const userData = await this.simulateUserAPI();
            this.apiData.users = userData;

            this.updateUserChart(userData);
            this.updatePerformanceChart(userData.performance);
            this.updateDataPreview('Users', userData);
            this.updateStatus('User data loaded successfully!', 'success');

        } catch (error) {
            console.error('User data loading failed:', error);
            this.updateStatus('Failed to load user data', 'error');
        }
    }

    // Mock API Simulators
    async simulateWeatherAPI() {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const temperatures = [];
        const humidity = [];

        for (let i = 0; i < 7; i++) {
            temperatures.push(Math.floor(Math.random() * 20) + 15); // 15-35°C
            humidity.push(Math.floor(Math.random() * 40) + 30); // 30-70%
        }

        return {
            labels: days,
            temperature: temperatures,
            humidity: humidity,
            location: 'Sample City',
            timestamp: new Date().toISOString()
        };
    }

    async simulateStockAPI() {
        await new Promise(resolve => setTimeout(resolve, 800));

        const companies = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];
        const prices = companies.map(() => Math.floor(Math.random() * 200) + 100);
        const changes = companies.map(() => (Math.random() - 0.5) * 10);

        return {
            labels: companies,
            prices: prices,
            changes: changes,
            timestamp: new Date().toISOString()
        };
    }

    async simulateUserAPI() {
        await new Promise(resolve => setTimeout(resolve, 1200));

        return {
            demographics: {
                labels: ['Desktop', 'Mobile', 'Tablet', 'Smart TV', 'Wearables'],
                data: [45, 35, 12, 6, 2] // Varied percentages to test filtering
            },
            activity: {
                labels: ['Active', 'Inactive', 'New'],
                data: [60, 25, 15]
            },
            performance: {
                labels: ['Speed', 'Reliability', 'Usability', 'Security', 'Scalability'],
                data: [85, 92, 78, 88, 75]
            },
            timestamp: new Date().toISOString()
        };
    }

    // Chart Initialization Methods
    initializeWeatherChart() {
        const ctx = document.getElementById('weatherChart').getContext('2d');
        this.charts.weather = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Temperature (°C)',
                    data: [],
                    borderColor: this.colors.weather.temperature,
                    backgroundColor: this.hexToRgba(this.colors.weather.temperature, 0.1),
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Humidity (%)',
                    data: [],
                    borderColor: this.colors.weather.humidity,
                    backgroundColor: this.hexToRgba(this.colors.weather.humidity, 0.1),
                    tension: 0.4,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Weather Trends'
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeStockChart() {
        const ctx = document.getElementById('stockChart').getContext('2d');
        
        // Initial data - will be populated by loadStockData()
        this.stockData = {
            labels: [],
            prices: [],
            colors: [
                'rgba(255, 99, 132, 0.7)',
                'rgba(54, 162, 235, 0.7)',
                'rgba(255, 206, 86, 0.7)',
                'rgba(75, 192, 192, 0.7)',
                'rgba(153, 102, 255, 0.7)'
            ]
        };
        
        this.charts.stock = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.stockData.labels,
                datasets: [{
                    label: 'Stock Price ($)',
                    data: this.stockData.prices,
                    backgroundColor: this.stockData.colors,
                    borderColor: this.stockData.colors.map(color => color.replace('0.7', '1')),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Stock Prices',
                        font: {
                            size: 16
                        }
                    },
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `$${context.parsed.y.toFixed(2)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
        
        // Set default sort to A-Z
        this.currentSort = 'az';
    }

    initializeUserChart() {
        const ctx = document.getElementById('userChart').getContext('2d');
        this.charts.user = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                animation: {
                    duration: 800,
                    easing: 'easeInOutQuart'
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'User Demographics'
                    },
                    legend: {
                        position: 'bottom',
                        onClick: (e, legendItem, legend) => {
                            const index = legendItem.index;
                            this.toggleSegmentVisibility(index);
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${percentage}%`;
                            }
                        }
                    }
                },
                onClick: (event, elements) => {
                    if (elements.length > 0) {
                        const index = elements[0].index;
                        this.toggleSegmentVisibility(index);
                    }
                }
            }
        });
    }

    initializePerformanceChart() {
        const ctx = document.getElementById('performanceChart').getContext('2d');
        this.charts.performance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Performance Score',
                    data: [],
                    fill: true,
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderColor: 'rgb(255, 99, 132)',
                    pointBackgroundColor: 'rgb(255, 99, 132)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgb(255, 99, 132)'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'System Performance'
                    }
                },
                scales: {
                    r: {
                        angleLines: {
                            display: false
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    }

    // Chart Update Methods
    updateWeatherChart(data) {
        this.charts.weather.data.labels = data.labels;
        this.charts.weather.data.datasets[0].data = data.temperature;
        this.charts.weather.data.datasets[1].data = data.humidity;
        this.charts.weather.update();
    }

    updateStockChart(data = null) {
        if (!this.charts.stock || !this.stockData) return;
        
        this.charts.stock.data.labels = this.stockData.labels;
        this.charts.stock.data.datasets[0].data = this.stockData.prices;
        this.charts.stock.data.datasets[0].backgroundColor = this.stockData.colors;
        this.charts.stock.data.datasets[0].borderColor = this.stockData.colors.map(color => color.replace('0.7', '1'));
        this.charts.stock.update();
    }
    
    sortStockChart(sortType) {
        if (!this.apiData.stock || !this.stockData || this.stockData.labels.length === 0) return;
        
        // Update active button
        document.querySelectorAll('.btn-sort').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`sort${sortType.toUpperCase()}`)?.classList.add('active');
        
        // Store current sort type
        this.currentSort = sortType;
        
        // Create array of indices to sort
        const indices = this.stockData.labels.map((_, i) => i);
        
        // Sort indices based on sort type
        indices.sort((a, b) => {
            switch (sortType) {
                case 'az':
                    return this.stockData.labels[a].localeCompare(this.stockData.labels[b]);
                case 'za':
                    return this.stockData.labels[b].localeCompare(this.stockData.labels[a]);
                case 'price':
                    return this.stockData.prices[b] - this.stockData.prices[a];
                default:
                    return 0;
            }
        });
        
        // Create new sorted arrays
        const newLabels = indices.map(i => this.stockData.labels[i]);
        const newPrices = indices.map(i => this.stockData.prices[i]);
        const newColors = indices.map(i => this.stockData.colors[i]);
        
        // Update data
        this.stockData.labels = newLabels;
        this.stockData.prices = newPrices;
        this.stockData.colors = newColors;
        
        // Update chart with animation
        this.updateStockChart();
        
        // Update status
        const sortNames = { 'az': 'A-Z', 'za': 'Z-A', 'price': 'Price' };
        this.updateStatus(`Sorted by ${sortNames[sortType]}`, 'info');
    }

    updateUserChart(data) {
        // Store original data if not already stored
        if (!this.userChartFilters.originalData) {
            this.userChartFilters.originalData = {
                labels: [...data.demographics.labels],
                values: [...data.demographics.data]
            };
        }
        
        this.applyUserChartFilters();
    }

    updatePerformanceChart(data) {
        this.charts.performance.data.labels = data.labels;
        this.charts.performance.data.datasets[0].data = data.data;
        this.charts.performance.update();
    }

    updateDataPreview(type, data) {
        const preview = document.getElementById('dataPreview');
        preview.textContent = `${type} Data:\n\n${JSON.stringify(data, null, 2)}`;
    }

    clearAllCharts() {
        Object.values(this.charts).forEach(chart => {
            chart.data.labels = [];
            chart.data.datasets.forEach(dataset => {
                dataset.data = [];
            });
            chart.update();
        });

        document.getElementById('dataPreview').textContent = 'All charts cleared. Click a button above to load data...';
        this.updateStatus('All charts cleared', 'info');
    }

    // Doughnut Chart Filtering Methods
    toggleSegmentVisibility(index) {
        if (!this.userChartFilters.originalData) return;
        
        const segmentKey = this.userChartFilters.originalData.labels[index];
        
        if (this.userChartFilters.hiddenSegments.has(segmentKey)) {
            this.userChartFilters.hiddenSegments.delete(segmentKey);
        } else {
            // Ensure at least one segment remains visible
            if (this.userChartFilters.hiddenSegments.size < this.userChartFilters.originalData.labels.length - 1) {
                this.userChartFilters.hiddenSegments.add(segmentKey);
            } else {
                this.updateStatus('At least one segment must remain visible', 'warning');
                return;
            }
        }
        
        this.applyUserChartFilters();
    }

    toggleAbove15Filter() {
        this.userChartFilters.showOnlyAbove15 = !this.userChartFilters.showOnlyAbove15;
        const button = document.getElementById('toggleFilter15');
        button.classList.toggle('active');
        button.textContent = this.userChartFilters.showOnlyAbove15 ? 'Show All' : 'Show >15% Only';
        
        this.applyUserChartFilters();
    }

    toggleBelow5Filter() {
        this.userChartFilters.hideBelow5 = !this.userChartFilters.hideBelow5;
        const button = document.getElementById('toggleFilter5');
        button.classList.toggle('active');
        button.textContent = this.userChartFilters.hideBelow5 ? 'Show Small Segments' : 'Hide <5% Segments';
        
        this.applyUserChartFilters();
    }

    resetUserChartFilters() {
        this.userChartFilters.hiddenSegments.clear();
        this.userChartFilters.showOnlyAbove15 = false;
        this.userChartFilters.hideBelow5 = false;
        
        // Reset button states
        document.getElementById('toggleFilter15').classList.remove('active');
        document.getElementById('toggleFilter15').textContent = 'Show >15% Only';
        document.getElementById('toggleFilter5').classList.remove('active');
        document.getElementById('toggleFilter5').textContent = 'Hide <5% Segments';
        
        this.applyUserChartFilters();
        this.updateStatus('Filters reset', 'info');
    }

    applyUserChartFilters() {
        if (!this.userChartFilters.originalData || !this.charts.user) return;
        
        const original = this.userChartFilters.originalData;
        let filteredLabels = [];
        let filteredValues = [];
        
        // Calculate total for percentage calculations
        const total = original.values.reduce((sum, val) => sum + val, 0);
        
        // Apply filters
        original.labels.forEach((label, index) => {
            const value = original.values[index];
            const percentage = (value / total) * 100;
            
            // Skip if manually hidden
            if (this.userChartFilters.hiddenSegments.has(label)) {
                return;
            }
            
            // Apply >15% filter
            if (this.userChartFilters.showOnlyAbove15 && percentage <= 15) {
                return;
            }
            
            // Apply <5% filter
            if (this.userChartFilters.hideBelow5 && percentage < 5) {
                return;
            }
            
            filteredLabels.push(label);
            filteredValues.push(value);
        });
        
        // Ensure at least one segment remains visible
        if (filteredValues.length === 0) {
            // Show the largest segment
            const maxIndex = original.values.indexOf(Math.max(...original.values));
            filteredLabels = [original.labels[maxIndex]];
            filteredValues = [original.values[maxIndex]];
        }
        
        // Update chart with filtered data
        this.charts.user.data.labels = filteredLabels;
        this.charts.user.data.datasets[0].data = filteredValues;
        
        // Update colors to match filtered data
        const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
        this.charts.user.data.datasets[0].backgroundColor = filteredValues.map((_, index) => colors[index % colors.length]);
        
        // Update chart with animation
        this.charts.user.update('active');
        
        // Update status with current filter state
        const activeFilters = [];
        if (this.userChartFilters.showOnlyAbove15) activeFilters.push('>15% only');
        if (this.userChartFilters.hideBelow5) activeFilters.push('no <5%');
        if (this.userChartFilters.hiddenSegments.size > 0) activeFilters.push(`${this.userChartFilters.hiddenSegments.size} hidden`);
        
        if (activeFilters.length > 0) {
            this.updateStatus(`Filters active: ${activeFilters.join(', ')}`, 'info');
        }
    }

    // Chart Export Methods
    exportChart(chartType) {
        const chart = this.charts[chartType];
        if (!chart) {
            this.updateStatus(`Chart not found: ${chartType}`, 'error');
            return;
        }

        // Check if chart has data
        if (chart.data.labels.length === 0 || chart.data.datasets[0].data.length === 0) {
            this.updateStatus(`No data to export for ${chartType} chart`, 'warning');
            return;
        }

        try {
            // Get transparent background option
            const transparentId = `transparent${chartType.charAt(0).toUpperCase() + chartType.slice(1)}`;
            const isTransparent = document.getElementById(transparentId)?.checked || false;

            // Configure export options
            const exportOptions = {
                format: 'png',
                quality: 1.0,
                pixelRatio: window.devicePixelRatio || 2,
                backgroundColor: isTransparent ? 'transparent' : 'white'
            };

            // Generate base64 image
            const base64Image = chart.toBase64Image(exportOptions.format, exportOptions.quality);
            
            // Generate filename
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const filename = `chart-${chartType}-${timestamp}.png`;

            // Trigger download
            this.downloadImage(base64Image, filename);
            
            this.updateStatus(`${chartType.charAt(0).toUpperCase() + chartType.slice(1)} chart exported successfully!`, 'success');

        } catch (error) {
            console.error('Export failed:', error);
            this.updateStatus(`Failed to export ${chartType} chart`, 'error');
        }
    }

    downloadImage(base64Data, filename) {
        // Create download link
        const link = document.createElement('a');
        link.download = filename;
        link.href = base64Data;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dataViz = new DataVisualizationManager();
});
