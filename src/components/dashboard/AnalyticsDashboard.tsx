import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Upload, 
  Cpu, 
  Thermometer, 
  Network, 
  Zap, 
  HardDrive, 
  MemoryStick,
  MonitorSpeaker,
  BarChart3,
  FileText,
  TrendingUp,
  Download,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

interface CSVData {
  [key: string]: any;
}

const AnalyticsDashboard: React.FC = () => {
  const [csvData, setCsvData] = useState<CSVData[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Threshold values from data cleaning constraints
  const thresholds = {
    'cpu_usage': {
      'max_safe': 90.0,
      'critical': 95.0,
      'extreme': 98.0
    },
    'memory_usage': {
      'max_safe': 85.0,
      'critical': 95.0,
      'extreme': 98.0
    },
    'disk_io': {
      'max_safe': 800.0,
      'critical': 1000.0,
      'extreme': 1500.0
    },
    'network_io': {
      'max_safe': 900.0,
      'critical': 1000.0,
      'extreme': 1200.0
    },
    'gpu_usage': {
      'max_safe': 95.0,
      'critical': 98.0,
      'extreme': 99.5
    },
    'temperature': {
      'max_safe': 75.0,
      'critical': 85.0,
      'extreme': 100.0
    },
    'power_consumption': {
      'max_safe': 150.0,
      'critical': 200.0,
      'extreme': 250.0
    }
  };

  const metrics = [
    { id: 'gpu_usage', label: 'GPU Usage', icon: MonitorSpeaker, color: 'bg-green-500' },
    { id: 'temperature', label: 'Temperature', icon: Thermometer, color: 'bg-red-500' },
    { id: 'network_io', label: 'Network I/O', icon: Network, color: 'bg-blue-500' },
    { id: 'power_consumption', label: 'Power Consumption', icon: Zap, color: 'bg-yellow-500' },
    { id: 'disk_io', label: 'Disk I/O', icon: HardDrive, color: 'bg-purple-500' },
    { id: 'memory_usage', label: 'Memory Usage', icon: MemoryStick, color: 'bg-orange-500' },
    { id: 'cpu_usage', label: 'CPU Usage', icon: Cpu, color: 'bg-cyan-500' }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        
        const data = lines.slice(1)
          .filter(line => line.trim())
          .map(line => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const row: CSVData = {};
            headers.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            return row;
          });

        setCsvData(data);
        setSelectedMetric(''); // Reset selected metric when new file is loaded
        toast.success(`✅ Loaded ${data.length} records from ${file.name}`);
      } catch (error) {
        toast.error('Error parsing CSV file');
        console.error('CSV parsing error:', error);
      }
    };

    reader.readAsText(file);
  };

  const handleMetricClick = (metricId: string) => {
    if (!csvData.length) {
      toast.error('Please upload a CSV file first');
      return;
    }

    setSelectedMetric(metricId);
    
    // Enhanced filtering logic for better parameter matching
    const metricData = csvData.filter(row => {
      const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
      const metricName = metricId.replace('_', ' ').toLowerCase();
      
      // Direct match or partial match
      return sensorType.includes(metricName) || 
             sensorType.includes(metricId.toLowerCase()) ||
             sensorType === metricName ||
             sensorType === metricId.toLowerCase();
    });

    if (metricData.length === 0) {
      toast.warning(`No ${metricId.replace('_', ' ')} data found in CSV`);
      console.log('Available sensor types:', [...new Set(csvData.map(row => row['Sensor Type'] || row['sensor_type']))]);
    } else {
      const zones = [...new Set(metricData.map(row => row['Zone'] || row['zone']))];
      toast.success(`📊 Found ${metricData.length} ${metricId.replace('_', ' ')} records across ${zones.length} zones`);
    }
  };

  const getMetricStats = (metricId: string) => {
    if (!csvData.length || !selectedMetric) return null;

    // Enhanced filtering logic matching handleMetricClick
    const metricData = csvData.filter(row => {
      const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
      const metricName = metricId.replace('_', ' ').toLowerCase();
      
      return sensorType.includes(metricName) || 
             sensorType.includes(metricId.toLowerCase()) ||
             sensorType === metricName ||
             sensorType === metricId.toLowerCase();
    });

    if (metricData.length === 0) return null;

    const values = metricData
      .map(row => parseFloat(row['Value'] || row['value'] || '0'))
      .filter(val => !isNaN(val));

    if (values.length === 0) return null;

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    // Calculate feasible range (within 1 standard deviation)
    const stdDev = Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / values.length);
    const feasibleMin = Math.max(min, avg - stdDev);
    const feasibleMax = Math.min(max, avg + stdDev);

    // Get unique zones and devices for this metric
    const zones = [...new Set(metricData.map(row => row['Zone'] || row['zone']))].filter(Boolean);
    const devices = [...new Set(metricData.map(row => row['Device ID'] || row['device_id']))].filter(Boolean);

    return {
      count: metricData.length,
      average: avg.toFixed(2),
      maximum: max.toFixed(2),
      minimum: min.toFixed(2),
      feasibleMin: feasibleMin.toFixed(2),
      feasibleMax: feasibleMax.toFixed(2),
      zones: zones.length,
      devices: devices.length,
      rawValues: values,
      metricData: metricData, // Include raw data for detailed analysis
      zoneList: zones,
      deviceList: devices.slice(0, 10) // Show first 10 devices
    };
  };

  const getChartData = (metricId: string) => {
    const stats = getMetricStats(metricId);
    if (!stats) return [];

    const min = parseFloat(stats.minimum);
    const max = parseFloat(stats.maximum);
    const avg = parseFloat(stats.average);
    const feasibleMin = parseFloat(stats.feasibleMin);
    const feasibleMax = parseFloat(stats.feasibleMax);

    return [
      {
        name: 'Minimum',
        value: min,
        color: '#ef4444', // red
        description: 'Lowest recorded value'
      },
      {
        name: 'Feasible Min',
        value: feasibleMin,
        color: '#f97316', // orange
        description: 'Lower feasible range'
      },
      {
        name: 'Average',
        value: avg,
        color: '#22c55e', // green
        description: 'Average value'
      },
      {
        name: 'Feasible Max',
        value: feasibleMax,
        color: '#3b82f6', // blue
        description: 'Upper feasible range'
      },
      {
        name: 'Maximum',
        value: max,
        color: '#8b5cf6', // purple
        description: 'Highest recorded value'
      }
    ];
  };

  // Generate red line threshold chart data
  const getThresholdLineData = (metricId: string) => {
    const stats = getMetricStats(metricId);
    const thresholdData = thresholds[metricId as keyof typeof thresholds];
    
    if (!stats || !thresholdData) return [];

    const min = parseFloat(stats.minimum);
    const max = parseFloat(stats.maximum);
    const avg = parseFloat(stats.average);

    // Create data points for the line chart
    return [
      {
        name: 'Min Value',
        csvValue: min,
        maxSafe: thresholdData.max_safe,
        critical: thresholdData.critical,
        extreme: thresholdData.extreme,
        position: 1
      },
      {
        name: 'Average',
        csvValue: avg,
        maxSafe: thresholdData.max_safe,
        critical: thresholdData.critical,
        extreme: thresholdData.extreme,
        position: 2
      },
      {
        name: 'Max Value',
        csvValue: max,
        maxSafe: thresholdData.max_safe,
        critical: thresholdData.critical,
        extreme: thresholdData.extreme,
        position: 3
      }
    ];
  };

  // Download feasible values for all parameters
  const downloadFeasibleValues = () => {
    if (!csvData.length) {
      toast.error('Please upload a CSV file first');
      return;
    }

    const feasibleData = [];
    
    // Calculate feasible values for each metric
    metrics.forEach(metric => {
      const metricData = csvData.filter(row => {
        const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
        const metricName = metric.id.replace('_', ' ').toLowerCase();
        
        return sensorType.includes(metricName) || 
               sensorType.includes(metric.id.toLowerCase()) ||
               sensorType === metricName ||
               sensorType === metric.id.toLowerCase();
      });

      if (metricData.length > 0) {
        const values = metricData
          .map(row => parseFloat(row['Value'] || row['value'] || '0'))
          .filter(val => !isNaN(val));

        if (values.length > 0) {
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          const max = Math.max(...values);
          const min = Math.min(...values);
          const stdDev = Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / values.length);
          const feasibleMin = Math.max(min, avg - stdDev);
          const feasibleMax = Math.min(max, avg + stdDev);

          feasibleData.push({
            'Parameter': metric.label,
            'Parameter_ID': metric.id,
            'Total_Records': metricData.length,
            'Minimum_Value': min.toFixed(2),
            'Maximum_Value': max.toFixed(2),
            'Average_Value': avg.toFixed(2),
            'Standard_Deviation': stdDev.toFixed(2),
            'Feasible_Min': feasibleMin.toFixed(2),
            'Feasible_Max': feasibleMax.toFixed(2),
            'Feasible_Range': `${feasibleMin.toFixed(2)} - ${feasibleMax.toFixed(2)}`,
            'Unit': metricData[0]['Unit'] || metricData[0]['unit'] || 'N/A',
            'Zones_Count': [...new Set(metricData.map(row => row['Zone'] || row['zone']))].filter(Boolean).length,
            'Devices_Count': [...new Set(metricData.map(row => row['Device ID'] || row['device_id']))].filter(Boolean).length,
            'Calculation_Timestamp': new Date().toISOString()
          });
        }
      }
    });

    if (feasibleData.length === 0) {
      toast.error('No feasible values could be calculated from your CSV data');
      return;
    }

    // Convert to CSV format
    const headers = Object.keys(feasibleData[0]);
    const csvContent = [
      headers.join(','),
      ...feasibleData.map(row => 
        headers.map(header => `"${row[header]}"`).join(',')
      )
    ].join('\n');

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `feasible_values_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success(`✅ Downloaded feasible values for ${feasibleData.length} parameters!`);
  };

  // Redirect to optimization page
  const openOptimizePage = () => {
    window.open('/optimize', '_blank');
    toast.success('🚀 Opening Optimization Page!');
  };

  const stats = selectedMetric ? getMetricStats(selectedMetric) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Galaxy Background Effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="relative mb-8">

          {/* Title */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
              <BarChart3 className="h-10 w-10 text-purple-400" />
              IoT Analytics Dashboard
            </h1>
            <p className="text-slate-300 text-lg">
              Upload your CSV data and analyze sensor metrics across industrial zones
            </p>
          </div>
        </div>

        {/* File Upload Section */}
        <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Upload className="h-5 w-5 text-purple-400" />
              CSV File Upload
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="csv-upload" className="text-slate-300">
                  Select CSV File
                </Label>
                <div className="flex items-center gap-4 mt-2">
                  <Input
                    id="csv-upload"
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    ref={fileInputRef}
                    className="bg-slate-700/50 border-slate-600 text-white file:bg-purple-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2"
                  />
                  {fileName && (
                    <div className="flex items-center gap-2 text-green-400">
                      <FileText className="h-4 w-4" />
                      <span className="text-sm">{fileName}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {csvData.length > 0 && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-400">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-medium">Data Loaded Successfully!</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-slate-300 text-sm">
                      <span className="font-bold text-white">{csvData.length}</span> records loaded from CSV file
                    </p>
                    <p className="text-slate-400 text-xs">
                      Available columns: {csvData.length > 0 ? Object.keys(csvData[0]).join(', ') : 'None'}
                    </p>
                    <p className="text-green-300 text-xs font-medium">
                      ✅ Ready for parameter analysis
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* CSV File Information */}
        {csvData.length > 0 && (
          <Card className="bg-slate-800/50 border-blue-500/20 backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-400" />
                CSV File Analysis Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                  <div className="text-blue-400 text-sm font-medium">Total Rows</div>
                  <div className="text-white text-xl font-bold">{csvData.length}</div>
                </div>
                
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <div className="text-green-400 text-sm font-medium">Columns</div>
                  <div className="text-white text-xl font-bold">
                    {csvData.length > 0 ? Object.keys(csvData[0]).length : 0}
                  </div>
                </div>
                
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
                  <div className="text-purple-400 text-sm font-medium">Unique Zones</div>
                  <div className="text-white text-xl font-bold">
                    {csvData.length > 0 ? [...new Set(csvData.map(row => row['Zone'] || row['zone']))].filter(Boolean).length : 0}
                  </div>
                </div>
                
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                  <div className="text-orange-400 text-sm font-medium">Sensor Types</div>
                  <div className="text-white text-xl font-bold">
                    {csvData.length > 0 ? [...new Set(csvData.map(row => row['Sensor Type'] || row['sensor_type']))].filter(Boolean).length : 0}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Metrics Buttons */}
        <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-white">
              Select Sensor Metric to Analyze
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {metrics.map((metric) => {
                const Icon = metric.icon;
                const isSelected = selectedMetric === metric.id;
                
                return (
                  <Button
                    key={metric.id}
                    onClick={() => handleMetricClick(metric.id)}
                    className={`h-20 flex flex-col items-center gap-2 transition-all duration-300 ${
                      isSelected 
                        ? `${metric.color} text-white shadow-lg scale-105` 
                        : 'bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 hover:text-white border border-slate-600'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-xs font-medium text-center leading-tight">
                      {metric.label}
                    </span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Analytics Results */}
        {stats && selectedMetric && (
          <div className="space-y-6">
            {/* Statistics Cards */}
            <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-400" />
                  {metrics.find(m => m.id === selectedMetric)?.label} Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                    <div className="text-blue-400 text-sm font-medium">Total Records</div>
                    <div className="text-white text-2xl font-bold">{stats.count}</div>
                  </div>
                  
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                    <div className="text-green-400 text-sm font-medium">Average</div>
                    <div className="text-white text-2xl font-bold">{stats.average}</div>
                  </div>
                  
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                    <div className="text-red-400 text-sm font-medium">Maximum</div>
                    <div className="text-white text-2xl font-bold">{stats.maximum}</div>
                  </div>
                  
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                    <div className="text-yellow-400 text-sm font-medium">Minimum</div>
                    <div className="text-white text-2xl font-bold">{stats.minimum}</div>
                  </div>
                  
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
                    <div className="text-orange-400 text-sm font-medium">Feasible Range</div>
                    <div className="text-white text-lg font-bold">{stats.feasibleMin} - {stats.feasibleMax}</div>
                  </div>
                  
                  <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
                    <div className="text-purple-400 text-sm font-medium">Zones</div>
                    <div className="text-white text-2xl font-bold">{stats.zones}</div>
                  </div>
                  
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-4">
                    <div className="text-cyan-400 text-sm font-medium">Devices</div>
                    <div className="text-white text-2xl font-bold">{stats.devices}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bar Chart Visualization */}
            <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-400" />
                  {metrics.find(m => m.id === selectedMetric)?.label} Distribution Chart
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getChartData(selectedMetric)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#9ca3af"
                        fontSize={12}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: '1px solid #475569',
                          borderRadius: '8px',
                          color: '#f1f5f9'
                        }}
                        formatter={(value: any, name: any, props: any) => [
                          `${value}`,
                          props.payload.description
                        ]}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {getChartData(selectedMetric).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Chart Legend */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
                  {getChartData(selectedMetric).map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <span className="text-slate-300">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Red Line Threshold Chart */}
            <Card className="bg-slate-800/50 border-red-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-red-400" />
                  {metrics.find(m => m.id === selectedMetric)?.label} Threshold Analysis
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Red lines show critical thresholds from data cleaning constraints vs CSV values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={getThresholdLineData(selectedMetric)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#9ca3af"
                        fontSize={12}
                      />
                      <YAxis stroke="#9ca3af" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          border: '1px solid #475569',
                          borderRadius: '8px',
                          color: '#f1f5f9'
                        }}
                        formatter={(value: any, name: any) => [
                          `${value}`,
                          name === 'csvValue' ? 'CSV Data Value' :
                          name === 'maxSafe' ? 'Max Safe Threshold' :
                          name === 'critical' ? 'Critical Threshold' :
                          name === 'extreme' ? 'Extreme Threshold' : name
                        ]}
                      />
                      <Legend />
                      
                      {/* CSV Data Line (Blue) */}
                      <Line 
                        type="monotone" 
                        dataKey="csvValue" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                        name="CSV Values"
                      />
                      
                      {/* Max Safe Threshold (Green) */}
                      <Line 
                        type="monotone" 
                        dataKey="maxSafe" 
                        stroke="#22c55e" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
                        name="Max Safe"
                      />
                      
                      {/* Critical Threshold (Orange) */}
                      <Line 
                        type="monotone" 
                        dataKey="critical" 
                        stroke="#f97316" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
                        name="Critical"
                      />
                      
                      {/* Extreme Threshold (RED) */}
                      <Line 
                        type="monotone" 
                        dataKey="extreme" 
                        stroke="#ef4444" 
                        strokeWidth={3}
                        strokeDasharray="10 5"
                        dot={{ fill: '#ef4444', strokeWidth: 2, r: 6 }}
                        name="Extreme (RED)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Threshold Legend */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-slate-300">CSV Values</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-slate-300">Max Safe</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-slate-300">Critical</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-slate-300">Extreme (RED)</span>
                  </div>
                </div>

                {/* Threshold Values Display */}
                {thresholds[selectedMetric as keyof typeof thresholds] && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                      <div className="text-green-400 text-sm font-medium">Max Safe Threshold</div>
                      <div className="text-white text-xl font-bold">
                        {thresholds[selectedMetric as keyof typeof thresholds]?.max_safe}
                      </div>
                    </div>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                      <div className="text-orange-400 text-sm font-medium">Critical Threshold</div>
                      <div className="text-white text-xl font-bold">
                        {thresholds[selectedMetric as keyof typeof thresholds]?.critical}
                      </div>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                      <div className="text-red-400 text-sm font-medium">Extreme Threshold (RED)</div>
                      <div className="text-white text-xl font-bold">
                        {thresholds[selectedMetric as keyof typeof thresholds]?.extreme}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Parameter-Specific Data Table */}
            <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-400" />
                  {metrics.find(m => m.id === selectedMetric)?.label} Data Records
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Zone Distribution */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <h4 className="text-white font-medium mb-2">Zones with {metrics.find(m => m.id === selectedMetric)?.label}</h4>
                      <div className="flex flex-wrap gap-2">
                        {stats.zoneList.map((zone, index) => (
                          <span 
                            key={index}
                            className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm"
                          >
                            {zone}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-slate-700/30 rounded-lg p-4">
                      <h4 className="text-white font-medium mb-2">Sample Devices</h4>
                      <div className="space-y-1 max-h-24 overflow-y-auto">
                        {stats.deviceList.map((device, index) => (
                          <div key={index} className="text-slate-300 text-sm font-mono">
                            {device}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Data Sample Table */}
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <h4 className="text-white font-medium mb-3">Sample Data Records (First 10)</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-600">
                            <th className="text-left text-slate-300 py-2 px-3">Device ID</th>
                            <th className="text-left text-slate-300 py-2 px-3">Value</th>
                            <th className="text-left text-slate-300 py-2 px-3">Unit</th>
                            <th className="text-left text-slate-300 py-2 px-3">Zone</th>
                            <th className="text-left text-slate-300 py-2 px-3">Safety Level</th>
                            <th className="text-left text-slate-300 py-2 px-3">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.metricData.slice(0, 10).map((row, index) => (
                            <tr key={index} className="border-b border-slate-700/50 hover:bg-slate-600/20">
                              <td className="py-2 px-3 text-cyan-300 font-mono text-xs">
                                {row['Device ID'] || row['device_id'] || 'N/A'}
                              </td>
                              <td className="py-2 px-3 text-white font-bold">
                                {row['Value'] || row['value'] || '0'}
                              </td>
                              <td className="py-2 px-3 text-slate-300">
                                {row['Unit'] || row['unit'] || ''}
                              </td>
                              <td className="py-2 px-3">
                                <span className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded text-xs">
                                  {row['Zone'] || row['zone'] || 'Unknown'}
                                </span>
                              </td>
                              <td className="py-2 px-3">
                                <span className={`px-2 py-1 rounded text-xs ${
                                  (row['Safety Level'] || row['safety_level']) === 'CRITICAL' 
                                    ? 'bg-red-500/20 text-red-300'
                                    : (row['Safety Level'] || row['safety_level']) === 'WARNING'
                                    ? 'bg-yellow-500/20 text-yellow-300'
                                    : 'bg-green-500/20 text-green-300'
                                }`}>
                                  {row['Safety Level'] || row['safety_level'] || 'NORMAL'}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-slate-400 text-xs">
                                {row['Timestamp'] || row['timestamp'] ? 
                                  new Date(row['Timestamp'] || row['timestamp']).toLocaleString() 
                                  : 'N/A'
                                }
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    {stats.count > 10 && (
                      <div className="mt-3 text-center">
                        <span className="text-slate-400 text-sm">
                          Showing 10 of <span className="text-white font-bold">{stats.count}</span> {metrics.find(m => m.id === selectedMetric)?.label.toLowerCase()} records from your CSV file
                        </span>
                      </div>
                    )}
                    
                    {stats.count <= 10 && stats.count > 0 && (
                      <div className="mt-3 text-center">
                        <span className="text-slate-400 text-sm">
                          Showing all <span className="text-white font-bold">{stats.count}</span> {metrics.find(m => m.id === selectedMetric)?.label.toLowerCase()} records from your CSV file
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Instructions */}
        {!csvData.length && (
          <Card className="bg-slate-800/50 border-slate-600/20 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <Upload className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Upload CSV to Get Started
              </h3>
              <p className="text-slate-400">
                Upload your IoT sensor data CSV file to analyze metrics across different zones and devices
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
