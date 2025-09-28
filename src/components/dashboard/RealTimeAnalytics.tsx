import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
  Database, Activity, TrendingUp, Zap, AlertTriangle, CheckCircle,
  RefreshCw, Download, Clock, MapPin, Cpu, Thermometer, Brain
} from 'lucide-react';

interface DatabaseRecord {
  id: number;
  device_id: string;
  sensor_type: string;
  value: number;
  unit: string;
  safety_level: string;
  category: string;
  color_code: string;
  location: string;
  zone: string;
  status: string;
  energy_consumption: number;
  timestamp: string;
  processing_timestamp: string;
  created_at: string;
}

interface AnalyticsStats {
  total_records: number;
  categories: { [key: string]: number };
  zones: string[];
  sensor_types: string[];
  avg_values: { [key: string]: number };
  latest_timestamp: string;
}

const RealTimeAnalytics: React.FC = () => {
  const [data, setData] = useState<DatabaseRecord[]>([]);
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Colors for different categories
  const categoryColors = {
    'NORMAL': '#10B981',    // Green
    'WARNING': '#F59E0B',   // Yellow
    'CRITICAL': '#EF4444'   // Red
  };

  const sensorTypeColors = [
    '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5A2B'
  ];

  // Fetch real-time data from Supabase
  const fetchRealTimeData = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/iot/database/recent-data?limit=500');
      const result = await response.json();

      if (result.success && result.data) {
        setData(result.data);
        calculateStats(result.data);
        setLastUpdate(new Date().toLocaleTimeString());
        toast.success(`📊 Loaded ${result.data.length} real-time records from database`);
      } else {
        toast.error('Failed to fetch real-time data');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Error connecting to database');
    } finally {
      setLoading(false);
    }
  };

  // Calculate comprehensive statistics
  const calculateStats = (records: DatabaseRecord[]) => {
    if (!records.length) return;

    const categories: { [key: string]: number } = {};
    const zones = new Set<string>();
    const sensorTypes = new Set<string>();
    const sensorValues: { [key: string]: number[] } = {};

    records.forEach(record => {
      // Category counts
      categories[record.category] = (categories[record.category] || 0) + 1;
      
      // Unique zones and sensor types
      if (record.zone) zones.add(record.zone);
      if (record.sensor_type) sensorTypes.add(record.sensor_type);
      
      // Sensor value aggregation
      if (!sensorValues[record.sensor_type]) {
        sensorValues[record.sensor_type] = [];
      }
      sensorValues[record.sensor_type].push(record.value);
    });

    // Calculate averages
    const avgValues: { [key: string]: number } = {};
    Object.keys(sensorValues).forEach(sensorType => {
      const values = sensorValues[sensorType];
      avgValues[sensorType] = values.reduce((a, b) => a + b, 0) / values.length;
    });

    setStats({
      total_records: records.length,
      categories,
      zones: Array.from(zones),
      sensor_types: Array.from(sensorTypes),
      avg_values: avgValues,
      latest_timestamp: records[0]?.created_at || ''
    });
  };

  // Auto-refresh effect
  useEffect(() => {
    fetchRealTimeData();
    
    if (autoRefresh) {
      const interval = setInterval(fetchRealTimeData, 5000); // Refresh every 5 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  // Prepare chart data
  const categoryChartData = stats ? Object.entries(stats.categories).map(([category, count]) => ({
    category,
    count,
    color: categoryColors[category as keyof typeof categoryColors] || '#6B7280'
  })) : [];

  const sensorTypeChartData = stats ? Object.entries(stats.avg_values).map(([sensor, avgValue]) => ({
    sensor_type: sensor,
    avg_value: Number(avgValue.toFixed(2)),
    count: data.filter(d => d.sensor_type === sensor).length
  })) : [];

  const zoneDistributionData = stats ? stats.zones.map(zone => ({
    zone,
    count: data.filter(d => d.zone === zone).length,
    normal: data.filter(d => d.zone === zone && d.category === 'NORMAL').length,
    warning: data.filter(d => d.zone === zone && d.category === 'WARNING').length
  })) : [];

  // Time series data (last 24 hours)
  const timeSeriesData = data.slice(0, 50).reverse().map((record, index) => ({
    time: new Date(record.created_at).toLocaleTimeString(),
    value: record.value,
    category: record.category,
    sensor_type: record.sensor_type
  }));

  // Export real-time analytics
  const exportAnalytics = () => {
    if (!data.length) {
      toast.error('No data to export');
      return;
    }

    const csvContent = [
      ['Device_ID', 'Sensor_Type', 'Value', 'Unit', 'Category', 'Zone', 'Timestamp', 'Safety_Level'].join(','),
      ...data.map(record => [
        record.device_id,
        record.sensor_type,
        record.value,
        record.unit,
        record.category,
        record.zone,
        record.timestamp,
        record.safety_level
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `real_time_analytics_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast.success(`📊 Exported ${data.length} real-time records`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <Card className="bg-gradient-to-r from-slate-800/90 via-purple-900/50 to-slate-800/90 border-purple-500/30 shadow-2xl shadow-purple-500/10">
          <CardHeader className="pb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
                  <Database className="h-10 w-10 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
                    Real-Time IoT Analytics
                  </CardTitle>
                  <p className="text-slate-300 text-lg font-medium">Live data streaming from Supabase database</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
                  <span className="text-sm text-slate-300">
                    {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
                  </span>
                </div>
                
                <Button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  variant="outline"
                  size="sm"
                  className="border-purple-500/30"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  {autoRefresh ? 'Disable' : 'Enable'} Auto-refresh
                </Button>
                
                <Button
                  onClick={fetchRealTimeData}
                  disabled={loading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh Now
                </Button>
                
                <Button
                  onClick={exportAnalytics}
                  disabled={!data.length}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/25"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Analytics
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Real-Time Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <Card className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border-blue-400/30 shadow-xl shadow-blue-500/10 hover:shadow-blue-500/20 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg">
                    <Database className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-blue-300">{stats.total_records.toLocaleString()}</p>
                    <p className="text-sm font-semibold text-blue-200">Total Records</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-900/40 to-green-800/20 border-green-400/30 shadow-xl shadow-green-500/10 hover:shadow-green-500/20 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-lg">
                    <CheckCircle className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-green-300">{stats.categories.NORMAL || 0}</p>
                    <p className="text-sm font-semibold text-green-200">Normal Data</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-900/40 to-orange-800/20 border-yellow-400/30 shadow-xl shadow-yellow-500/10 hover:shadow-yellow-500/20 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl shadow-lg">
                    <AlertTriangle className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-yellow-300">{stats.categories.WARNING || 0}</p>
                    <p className="text-sm font-semibold text-yellow-200">Warning Data</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-900/40 to-pink-800/20 border-purple-400/30 shadow-xl shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
                    <MapPin className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-purple-300">{stats.zones.length}</p>
                    <p className="text-sm font-semibold text-purple-200">Active Zones</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-900/40 to-red-800/20 border-orange-400/30 shadow-xl shadow-orange-500/10 hover:shadow-orange-500/20 transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl shadow-lg">
                    <Cpu className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-orange-300">{stats.sensor_types.length}</p>
                    <p className="text-sm font-semibold text-orange-200">Sensor Types</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Category Distribution */}
          <Card className="bg-gradient-to-br from-purple-900/30 to-pink-900/20 border-purple-400/40 shadow-2xl shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300">
            <CardHeader className="pb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                  Data Category Distribution
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                    label={({ category, count }) => `${category}: ${count}`}
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Sensor Type Analysis */}
          <Card className="bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border-blue-400/40 shadow-2xl shadow-blue-500/10 hover:shadow-blue-500/20 transition-all duration-300">
            <CardHeader className="pb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
                  Average Values by Sensor Type
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sensorTypeChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="sensor_type" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="avg_value" fill="url(#blueGradient)" />
                  <defs>
                    <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.3}/>
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Zone Distribution */}
          <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/20 border-green-400/40 shadow-2xl shadow-green-500/10 hover:shadow-green-500/20 transition-all duration-300">
            <CardHeader className="pb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-green-300 to-emerald-300 bg-clip-text text-transparent">
                  Zone-wise Data Distribution
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={zoneDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="zone" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="normal" stackId="a" fill="#10B981" name="Normal" />
                  <Bar dataKey="warning" stackId="a" fill="#F59E0B" name="Warning" />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Time Series */}
          <Card className="bg-gradient-to-br from-yellow-900/30 to-orange-900/20 border-yellow-400/40 shadow-2xl shadow-yellow-500/10 hover:shadow-yellow-500/20 transition-all duration-300">
            <CardHeader className="pb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Recent Data Trends
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#F59E0B" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Data Table */}
        <Card className="bg-gradient-to-br from-slate-800/60 to-slate-900/40 border-slate-400/30 shadow-2xl shadow-slate-500/10">
          <CardHeader className="pb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-slate-500 to-slate-600 rounded-lg">
                <Database className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-slate-200 to-slate-300 bg-clip-text text-transparent">
                  Recent Database Records
                </CardTitle>
                <p className="text-slate-400 font-medium">Last updated: {lastUpdate}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {data.slice(0, 20).map((record, index) => (
                  <div key={record.id} className="bg-gradient-to-r from-slate-700/60 to-slate-800/40 p-4 rounded-xl border border-slate-500/30 hover:border-slate-400/50 transition-all duration-300 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Badge 
                          className={`px-3 py-1 font-bold shadow-lg ${
                            record.category === 'NORMAL' ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' :
                            record.category === 'WARNING' ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' : 
                            'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                          }`}
                        >
                          {record.device_id}
                        </Badge>
                        <span className="text-slate-200 font-semibold">{record.sensor_type}</span>
                        <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold px-3 py-1 shadow-lg">
                          {record.value} {record.unit}
                        </Badge>
                        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold px-3 py-1 shadow-lg">
                          {record.zone}
                        </Badge>
                      </div>
                      <span className="text-xs text-slate-300 font-medium bg-slate-600/30 px-2 py-1 rounded">
                        {new Date(record.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default RealTimeAnalytics;
