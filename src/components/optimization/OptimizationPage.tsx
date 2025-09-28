import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Upload, 
  Settings, 
  FileText, 
  TrendingUp,
  Zap,
  Target,
  BarChart3,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';

interface CSVData {
  [key: string]: any;
}

interface OptimizationResult {
  parameter: string;
  currentValue: number;
  optimizedValue: number;
  improvement: number;
  recommendation: string;
}

interface OptimizedDevice {
  deviceId: string;
  parameter: string;
  zone: string;
  location: string;
  currentValue: number;
  feasibleRange: string;
  optimizationScore: number;
  recommendation: string;
}

const OptimizationPage: React.FC = () => {
  const [csvData, setCsvData] = useState<CSVData[]>([]);
  const [cleanedData, setCleanedData] = useState<CSVData[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [cleanedFileName, setCleanedFileName] = useState<string>('');
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [optimizationResults, setOptimizationResults] = useState<OptimizationResult[]>([]);
  const [optimizedDevices, setOptimizedDevices] = useState<OptimizedDevice[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cleanedFileInputRef = useRef<HTMLInputElement>(null);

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
        setOptimizationResults([]); // Reset results when new file is loaded
        toast.success(`✅ Loaded ${data.length} records for optimization analysis`);
      } catch (error) {
        toast.error('Error parsing CSV file');
        console.error('CSV parsing error:', error);
      }
    };

    reader.readAsText(file);
  };

  const handleCleanedFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setCleanedFileName(file.name);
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

        setCleanedData(data);
        setOptimizedDevices([]); // Reset device results when new file is loaded
        toast.success(`✅ Loaded ${data.length} cleaned records for device optimization`);
      } catch (error) {
        toast.error('Error parsing cleaned CSV file');
        console.error('Cleaned CSV parsing error:', error);
      }
    };

    reader.readAsText(file);
  };

  const runOptimization = async () => {
    if (!csvData.length) {
      toast.error('Please upload a CSV file first');
      return;
    }

    setIsOptimizing(true);
    toast.info('🔄 Running optimization analysis...');

    // Simulate optimization processing
    await new Promise(resolve => setTimeout(resolve, 3000));

    const parameters = ['cpu_usage', 'memory_usage', 'temperature', 'power_consumption', 'network_io', 'disk_io'];
    const results: OptimizationResult[] = [];

    parameters.forEach(param => {
      const paramData = csvData.filter(row => {
        const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
        return sensorType.includes(param.replace('_', ' ')) || sensorType.includes(param);
      });

      if (paramData.length > 0) {
        const values = paramData
          .map(row => parseFloat(row['Value'] || row['value'] || '0'))
          .filter(val => !isNaN(val));

        if (values.length > 0) {
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          const max = Math.max(...values);
          const min = Math.min(...values);
          
          // Calculate optimized value (target: 70% of current average for efficiency)
          const optimizedValue = avg * 0.7;
          const improvement = ((avg - optimizedValue) / avg) * 100;

          let recommendation = '';
          if (param === 'cpu_usage') {
            recommendation = 'Implement load balancing and optimize algorithms';
          } else if (param === 'memory_usage') {
            recommendation = 'Enable memory compression and cleanup unused processes';
          } else if (param === 'temperature') {
            recommendation = 'Improve cooling system and reduce thermal load';
          } else if (param === 'power_consumption') {
            recommendation = 'Use power-efficient components and dynamic scaling';
          } else if (param === 'network_io') {
            recommendation = 'Optimize data transfer protocols and caching';
          } else if (param === 'disk_io') {
            recommendation = 'Implement SSD storage and optimize file operations';
          }

          results.push({
            parameter: param.replace('_', ' ').toUpperCase(),
            currentValue: parseFloat(avg.toFixed(2)),
            optimizedValue: parseFloat(optimizedValue.toFixed(2)),
            improvement: parseFloat(improvement.toFixed(1)),
            recommendation
          });
        }
      }
    });

    setOptimizationResults(results);
    setIsOptimizing(false);
    toast.success(`✅ Optimization complete! Found ${results.length} optimization opportunities`);
  };

  // AI Algorithm for Device Optimization
  const runDeviceOptimization = async () => {
    if (!csvData.length || !cleanedData.length) {
      toast.error('Please upload both feasible data CSV and cleaned data CSV files');
      return;
    }

    setIsOptimizing(true);
    toast.info('🤖 Running AI device optimization algorithm...');

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 4000));

    const parameters = ['cpu_usage', 'memory_usage', 'temperature', 'power_consumption', 'network_io', 'disk_io'];
    const optimizedDevices: OptimizedDevice[] = [];

    // Step 1: Calculate feasible ranges from original CSV data
    const feasibleRanges: { [key: string]: { min: number; max: number; avg: number } } = {};
    
    parameters.forEach(param => {
      const paramData = csvData.filter(row => {
        const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
        return sensorType.includes(param.replace('_', ' ')) || sensorType.includes(param);
      });

      if (paramData.length > 0) {
        const values = paramData
          .map(row => parseFloat(row['Value'] || row['value'] || '0'))
          .filter(val => !isNaN(val));

        if (values.length > 0) {
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          const stdDev = Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / values.length);
          const min = Math.max(Math.min(...values), avg - stdDev);
          const max = Math.min(Math.max(...values), avg + stdDev);
          
          feasibleRanges[param] = { min, max, avg };
        }
      }
    });

    // Step 2: AI Algorithm - Match cleaned devices with feasible ranges
    parameters.forEach(param => {
      if (!feasibleRanges[param]) return;

      const cleanedDevices = cleanedData.filter(row => {
        const sensorType = (row['Sensor Type'] || row['sensor_type'] || '').toLowerCase();
        return sensorType.includes(param.replace('_', ' ')) || sensorType.includes(param);
      });

      cleanedDevices.forEach(device => {
        const deviceValue = parseFloat(device['Value'] || device['value'] || '0');
        const zone = device['Zone'] || device['zone'] || 'Unknown';
        const location = device['Location'] || device['location'] || 'Unknown';
        const deviceId = device['Device ID'] || device['device_id'] || 'Unknown';

        if (!isNaN(deviceValue)) {
          const feasible = feasibleRanges[param];
          
          // AI Scoring Algorithm
          let optimizationScore = 0;
          let recommendation = '';

          // Check if device value is within feasible range
          if (deviceValue >= feasible.min && deviceValue <= feasible.max) {
            // Device is already optimized
            optimizationScore = 95 - Math.abs(deviceValue - feasible.avg) / feasible.avg * 20;
            recommendation = `✅ Device is operating within optimal range. Maintain current settings.`;
          } else if (deviceValue < feasible.min) {
            // Device is underutilized
            optimizationScore = 70 - (feasible.min - deviceValue) / feasible.avg * 30;
            recommendation = `⬆️ Device is underutilized. Increase load to ${feasible.min.toFixed(2)} for better efficiency.`;
          } else {
            // Device is overutilized
            optimizationScore = 60 - (deviceValue - feasible.max) / feasible.avg * 40;
            recommendation = `⬇️ Device is overloaded. Reduce load to ${feasible.max.toFixed(2)} to prevent issues.`;
          }

          // Bonus points for specific zones and locations
          if (zone.includes('PRODUCTION') || zone.includes('DATA_CENTER')) {
            optimizationScore += 5; // Critical zones get priority
          }
          if (location.includes('Server') || location.includes('Control')) {
            optimizationScore += 3; // Important locations
          }

          // Ensure score is between 0-100
          optimizationScore = Math.max(0, Math.min(100, optimizationScore));

          optimizedDevices.push({
            deviceId,
            parameter: param.replace('_', ' ').toUpperCase(),
            zone,
            location,
            currentValue: deviceValue,
            feasibleRange: `${feasible.min.toFixed(2)} - ${feasible.max.toFixed(2)}`,
            optimizationScore: Math.round(optimizationScore),
            recommendation
          });
        }
      });
    });

    // Sort by optimization score (highest first)
    optimizedDevices.sort((a, b) => b.optimizationScore - a.optimizationScore);

    setOptimizedDevices(optimizedDevices);
    setIsOptimizing(false);
    toast.success(`🤖 AI optimization complete! Analyzed ${optimizedDevices.length} devices across zones and parameters`);
  };

  const downloadDeviceOptimizationReport = () => {
    if (optimizedDevices.length === 0) {
      toast.error('No device optimization results to download');
      return;
    }

    const reportData = optimizedDevices.map(device => ({
      'Device_ID': device.deviceId,
      'Parameter': device.parameter,
      'Zone': device.zone,
      'Location': device.location,
      'Current_Value': device.currentValue,
      'Feasible_Range': device.feasibleRange,
      'Optimization_Score': device.optimizationScore,
      'Recommendation': device.recommendation,
      'Analysis_Timestamp': new Date().toISOString()
    }));

    // Convert to CSV format
    const headers = Object.keys(reportData[0]);
    const csvContent = [
      headers.join(','),
      ...reportData.map(row => 
        headers.map(header => `"${row[header as keyof typeof row]}"`).join(',')
      )
    ].join('\n');

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `ai_device_optimization_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('✅ Downloaded AI device optimization report!');
  };

  const downloadOptimizationReport = () => {
    if (optimizationResults.length === 0) {
      toast.error('No optimization results to download');
      return;
    }

    const reportData = optimizationResults.map(result => ({
      'Parameter': result.parameter,
      'Current_Average_Value': result.currentValue,
      'Optimized_Target_Value': result.optimizedValue,
      'Improvement_Percentage': `${result.improvement}%`,
      'Recommendation': result.recommendation,
      'Generated_Timestamp': new Date().toISOString()
    }));

    // Convert to CSV format
    const headers = Object.keys(reportData[0]);
    const csvContent = [
      headers.join(','),
      ...reportData.map(row => 
        headers.map(header => `"${row[header as keyof typeof row]}"`).join(',')
      )
    ].join('\n');

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `optimization_report_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('✅ Downloaded optimization report!');
  };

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
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Settings className="h-10 w-10 text-orange-400" />
            IoT System Optimization
          </h1>
          <p className="text-slate-300 text-lg">
            Upload your CSV data to analyze and optimize system performance parameters
          </p>
        </div>

        {/* File Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Feasible Data CSV Upload */}
          <Card className="bg-slate-800/50 border-orange-500/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Upload className="h-5 w-5 text-orange-400" />
                Feasible Data CSV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="csv-upload" className="text-slate-300">
                    Upload Feasible Values CSV
                  </Label>
                  <div className="flex items-center gap-4 mt-2">
                    <Input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      ref={fileInputRef}
                      className="bg-slate-700/50 border-slate-600 text-white file:bg-orange-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2"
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
                      <span className="font-medium">Feasible Data Loaded!</span>
                    </div>
                    <div className="mt-2">
                      <p className="text-slate-300 text-sm">
                        <span className="font-bold text-white">{csvData.length}</span> feasible records loaded
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cleaned Data CSV Upload */}
          <Card className="bg-slate-800/50 border-blue-500/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Upload className="h-5 w-5 text-blue-400" />
                Cleaned Data CSV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cleaned-csv-upload" className="text-slate-300">
                    Upload Cleaned Device Data CSV
                  </Label>
                  <div className="flex items-center gap-4 mt-2">
                    <Input
                      id="cleaned-csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleCleanedFileUpload}
                      ref={cleanedFileInputRef}
                      className="bg-slate-700/50 border-slate-600 text-white file:bg-blue-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2"
                    />
                    {cleanedFileName && (
                      <div className="flex items-center gap-2 text-green-400">
                        <FileText className="h-4 w-4" />
                        <span className="text-sm">{cleanedFileName}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {cleanedData.length > 0 && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-blue-400">
                      <CheckCircle className="h-4 w-4" />
                      <span className="font-medium">Cleaned Data Loaded!</span>
                    </div>
                    <div className="mt-2">
                      <p className="text-slate-300 text-sm">
                        <span className="font-bold text-white">{cleanedData.length}</span> cleaned device records loaded
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Optimization Controls */}
        <Card className="bg-slate-800/50 border-orange-500/20 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-400" />
              Optimization Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* System Optimization */}
              <div>
                <h4 className="text-white font-medium mb-2">System Parameter Optimization</h4>
                <div className="flex items-center gap-4">
                  <Button
                    onClick={runOptimization}
                    disabled={!csvData.length || isOptimizing}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    {isOptimizing ? 'Optimizing...' : 'Run System Optimization'}
                  </Button>
                  
                  {optimizationResults.length > 0 && (
                    <Button
                      onClick={downloadOptimizationReport}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Download System Report
                    </Button>
                  )}
                </div>
              </div>

              {/* AI Device Optimization */}
              <div className="border-t border-slate-600 pt-4">
                <h4 className="text-white font-medium mb-2">🤖 AI Device Optimization</h4>
                <p className="text-slate-400 text-sm mb-3">
                  Compare feasible values with cleaned device data to recommend optimal devices by zone and location
                </p>
                <div className="flex items-center gap-4">
                  <Button
                    onClick={runDeviceOptimization}
                    disabled={!csvData.length || !cleanedData.length || isOptimizing}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <Target className="h-4 w-4 mr-2" />
                    {isOptimizing ? 'AI Processing...' : 'Run AI Device Optimization'}
                  </Button>
                  
                  {optimizedDevices.length > 0 && (
                    <Button
                      onClick={downloadDeviceOptimizationReport}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Download AI Report
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Optimization Results */}
        {optimizationResults.length > 0 && (
          <Card className="bg-slate-800/50 border-orange-500/20 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-400" />
                Optimization Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {optimizationResults.map((result, index) => (
                  <div key={index} className="bg-slate-700/30 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-semibold text-lg">{result.parameter}</h3>
                      <div className="flex items-center gap-2">
                        {result.improvement > 20 ? (
                          <CheckCircle className="h-5 w-5 text-green-400" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-yellow-400" />
                        )}
                        <span className={`font-bold ${result.improvement > 20 ? 'text-green-400' : 'text-yellow-400'}`}>
                          {result.improvement}% Improvement
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                        <div className="text-red-400 text-sm">Current Average</div>
                        <div className="text-white text-xl font-bold">{result.currentValue}</div>
                      </div>
                      
                      <div className="bg-green-500/10 border border-green-500/20 rounded p-3">
                        <div className="text-green-400 text-sm">Optimized Target</div>
                        <div className="text-white text-xl font-bold">{result.optimizedValue}</div>
                      </div>
                      
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded p-3">
                        <div className="text-blue-400 text-sm">Potential Savings</div>
                        <div className="text-white text-xl font-bold">{result.improvement}%</div>
                      </div>
                    </div>
                    
                    <div className="bg-slate-600/30 rounded p-3">
                      <div className="text-slate-300 text-sm font-medium mb-1">Recommendation:</div>
                      <div className="text-white text-sm">{result.recommendation}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Device Optimization Results */}
        {optimizedDevices.length > 0 && (
          <Card className="bg-slate-800/50 border-purple-500/20 backdrop-blur-sm mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-400" />
                🤖 AI Device Optimization Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-slate-300 text-sm mb-4">
                  Analyzed <span className="text-white font-bold">{optimizedDevices.length}</span> devices across zones and parameters. 
                  Devices are ranked by optimization score (higher is better).
                </div>
                
                {/* Top 10 Optimized Devices */}
                <div className="grid gap-4">
                  {optimizedDevices.slice(0, 10).map((device, index) => (
                    <div key={index} className="bg-slate-700/30 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                            index === 0 ? 'bg-yellow-500' : 
                            index === 1 ? 'bg-gray-400' : 
                            index === 2 ? 'bg-orange-600' : 'bg-slate-600'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-white font-semibold">{device.deviceId}</h3>
                            <p className="text-slate-400 text-sm">{device.parameter} • {device.zone}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${
                            device.optimizationScore >= 90 ? 'text-green-400' :
                            device.optimizationScore >= 70 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {device.optimizationScore}
                          </div>
                          <div className="text-slate-400 text-xs">Score</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                        <div className="bg-slate-600/30 rounded p-2">
                          <div className="text-slate-400 text-xs">Location</div>
                          <div className="text-white text-sm font-medium">{device.location}</div>
                        </div>
                        
                        <div className="bg-slate-600/30 rounded p-2">
                          <div className="text-slate-400 text-xs">Current Value</div>
                          <div className="text-white text-sm font-bold">{device.currentValue}</div>
                        </div>
                        
                        <div className="bg-slate-600/30 rounded p-2">
                          <div className="text-slate-400 text-xs">Feasible Range</div>
                          <div className="text-white text-sm font-medium">{device.feasibleRange}</div>
                        </div>
                        
                        <div className="bg-slate-600/30 rounded p-2">
                          <div className="text-slate-400 text-xs">Status</div>
                          <div className={`text-sm font-medium ${
                            device.optimizationScore >= 90 ? 'text-green-400' :
                            device.optimizationScore >= 70 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {device.optimizationScore >= 90 ? 'Optimal' :
                             device.optimizationScore >= 70 ? 'Good' : 'Needs Attention'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-slate-600/20 rounded p-3">
                        <div className="text-slate-300 text-sm font-medium mb-1">AI Recommendation:</div>
                        <div className="text-white text-sm">{device.recommendation}</div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {optimizedDevices.length > 10 && (
                  <div className="text-center text-slate-400 text-sm">
                    Showing top 10 of {optimizedDevices.length} optimized devices. Download full report for complete analysis.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        {!csvData.length && (
          <Card className="bg-slate-800/50 border-slate-600/20 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <Upload className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Upload CSV to Start Optimization
              </h3>
              <p className="text-slate-400">
                Upload your IoT sensor data CSV file to analyze system performance and get optimization recommendations
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OptimizationPage;
