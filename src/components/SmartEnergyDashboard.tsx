import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Zap, 
  Shield, 
  Settings, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Activity,
  Factory,
  Thermometer,
  Gauge,
  Power,
  BarChart3
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface SensorReading {
  sensor_id: string;
  sensor_type: string;
  location: string;
  zone: string;
  timestamp: string;
  value: number;
  unit: string;
  status: string;
  device_id: string;
  energy_consumption: number;
  safety_level: string;
}

interface DeviceStatus {
  device_id: string;
  device_type: string;
  location: string;
  zone: string;
  is_active: boolean;
  power_consumption: number;
  temperature: number;
  control_status: string;
}

interface EnergyData {
  total_consumption_kw: number;
  active_devices: number;
  total_devices: number;
  zone_consumption: Record<string, number>;
  efficiency_score: number;
}

interface SafetyAlert {
  alert_id: string;
  device_id: string;
  sensor_type: string;
  location: string;
  zone: string;
  severity: string;
  value: number;
  unit: string;
  message: string;
  timestamp: string;
}

interface FailurePrediction {
  device_id: string;
  device_type: string;
  location: string;
  zone: string;
  failure_probability: number;
  risk_level: string;
  recommended_action: string;
  days_until_maintenance: number;
}

const SmartEnergyDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [sensorReadings, setSensorReadings] = useState<SensorReading[]>([]);
  const [devices, setDevices] = useState<Record<string, DeviceStatus>>({});
  const [energyData, setEnergyData] = useState<EnergyData | null>(null);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);
  const [predictions, setPredictions] = useState<FailurePrediction[]>([]);
  const [temperatureVisualization, setTemperatureVisualization] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    // Initialize dashboard data
    fetchDashboardSummary();
    fetchDevices();
    fetchEnergyData();
    fetchSafetyAlerts();
    fetchFailurePredictions();
    fetchTemperatureVisualization();

    // Set up real-time sensor data streaming
    const eventSource = new EventSource('http://localhost:5001/api/iot/sensors/stream');
    
    eventSource.onopen = () => {
      setIsConnected(true);
      setLoading(false);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.readings) {
          setSensorReadings(data.readings.slice(-50)); // Keep last 50 readings
        }
      } catch (error) {
        console.error('Error parsing sensor data:', error);
      }
    };

    eventSource.onerror = () => {
      setIsConnected(false);
    };

    // Refresh other data every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardSummary();
      fetchEnergyData();
      fetchSafetyAlerts();
      fetchTemperatureVisualization();
    }, 30000);

    return () => {
      eventSource.close();
      clearInterval(interval);
    };
  }, []);

  const fetchDashboardSummary = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/dashboard/summary');
      const data = await response.json();
      if (data.success) {
        setDashboardData(data.summary);
      }
    } catch (error) {
      console.error('Error fetching dashboard summary:', error);
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/devices');
      const data = await response.json();
      if (data.success) {
        setDevices(data.devices);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const fetchEnergyData = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/energy/consumption');
      const data = await response.json();
      if (data.success) {
        setEnergyData(data.energy_data);
      }
    } catch (error) {
      console.error('Error fetching energy data:', error);
    }
  };

  const fetchSafetyAlerts = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/safety/alerts');
      const data = await response.json();
      if (data.success) {
        setSafetyAlerts(data.alerts.slice(0, 10)); // Top 10 alerts
      }
    } catch (error) {
      console.error('Error fetching safety alerts:', error);
    }
  };

  const fetchFailurePredictions = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/predictions/failures');
      const data = await response.json();
      if (data.success) {
        setPredictions(data.predictions.slice(0, 5)); // Top 5 predictions
      }
    } catch (error) {
      console.error('Error fetching failure predictions:', error);
    }
  };

  const fetchTemperatureVisualization = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/analytics/temperature-graph');
      const data = await response.json();
      if (data.success) {
        setTemperatureVisualization(data);
      }
    } catch (error) {
      console.error('Error fetching temperature visualization:', error);
    }
  };

  const controlDevice = async (deviceId: string, action: string) => {
    try {
      const response = await fetch(`http://localhost:5001/api/iot/devices/${deviceId}/control`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (data.success) {
        // Refresh devices data
        fetchDevices();
      }
    } catch (error) {
      console.error('Error controlling device:', error);
    }
  };

  // Prepare chart data
  const energyChartData = energyData ? Object.entries(energyData.zone_consumption).map(([zone, consumption]) => ({
    zone: zone.replace('_', ' '),
    consumption: consumption / 1000, // Convert to kW
  })) : [];

  const temperatureData = sensorReadings
    .filter(reading => reading.sensor_type === 'temperature')
    .slice(-20)
    .map((reading, index) => ({
      time: index,
      temperature: reading.value,
      device: reading.device_id.split('_')[0],
    }));

  const systemHealthColor = dashboardData?.system_status?.system_health === 'GOOD' ? 'text-green-600' : 
                           dashboardData?.system_status?.system_health === 'WARNING' ? 'text-yellow-600' : 'text-red-600';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="h-12 w-12 animate-spin mx-auto mb-4" />
          <p>Initializing Smart Energy Management System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Smart Energy Management System
              </h1>
              <p className="text-lg text-gray-600">
                IoT-Based Energy Consumption and Safety Monitor
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant={isConnected ? "default" : "destructive"} className="px-3 py-1">
                {isConnected ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Connected
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 mr-1" />
                    Disconnected
                  </>
                )}
              </Badge>
              <Badge variant="outline" className="px-3 py-1">
                <Factory className="h-4 w-4 mr-1" />
                {energyData?.active_devices || 0} / {energyData?.total_devices || 0} Devices Active
              </Badge>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Energy Consumption</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{energyData?.total_consumption_kw || 0} kW</div>
              <p className="text-xs text-muted-foreground">
                Efficiency: {energyData?.efficiency_score || 0}%
              </p>
              <Progress value={energyData?.efficiency_score || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Safety Status</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${systemHealthColor}`}>
                {dashboardData?.system_status?.system_health || 'UNKNOWN'}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData?.safety?.critical_alerts || 0} Critical, {dashboardData?.safety?.warning_alerts || 0} Warnings
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Predictive Maintenance</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {dashboardData?.maintenance?.high_risk_devices || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                High-risk devices requiring attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Performance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {((energyData?.active_devices || 0) / (energyData?.total_devices || 1) * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Device uptime and availability
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="energy">Energy</TabsTrigger>
            <TabsTrigger value="temperature">Temperature</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="safety">Safety</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Energy Consumption by Zone */}
              <Card>
                <CardHeader>
                  <CardTitle>Energy Consumption by Zone</CardTitle>
                  <CardDescription>Real-time power usage across factory zones</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={energyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="zone" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="consumption" fill="#0088FE" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Temperature Monitoring */}
              <Card>
                <CardHeader>
                  <CardTitle>Temperature Monitoring</CardTitle>
                  <CardDescription>Real-time temperature readings from sensors</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={temperatureData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="temperature" stroke="#FF8042" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Safety Alerts</CardTitle>
                <CardDescription>Latest safety alerts from IoT sensors</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {safetyAlerts.slice(0, 5).map((alert) => (
                    <Alert key={alert.alert_id} className={alert.severity === 'CRITICAL' ? 'border-red-500' : 'border-yellow-500'}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle className="flex items-center justify-between">
                        <span>{alert.message}</span>
                        <Badge variant={alert.severity === 'CRITICAL' ? 'destructive' : 'secondary'}>
                          {alert.severity}
                        </Badge>
                      </AlertTitle>
                      <AlertDescription>
                        {alert.location} - {alert.zone} | Value: {alert.value} {alert.unit}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Energy Tab */}
          <TabsContent value="energy" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Energy Consumption Trends</CardTitle>
                  <CardDescription>Historical energy usage patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={energyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="zone" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="consumption" stroke="#0088FE" fill="#0088FE" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Zone Distribution</CardTitle>
                  <CardDescription>Energy consumption breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={energyChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ zone, percent }) => `${zone} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="consumption"
                      >
                        {energyChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Temperature Tab */}
          <TabsContent value="temperature" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Temperature Graph with Threshold Lines */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Thermometer className="h-5 w-5 mr-2" />
                    Temperature Analysis with Safety Thresholds
                  </CardTitle>
                  <CardDescription>
                    Real-time temperature monitoring with data cleaning constraints (Red line = Critical threshold)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {temperatureVisualization && temperatureVisualization.graph_data ? (
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={temperatureVisualization.graph_data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="x" 
                          label={{ value: 'Time Sequence', position: 'insideBottom', offset: -5 }}
                        />
                        <YAxis 
                          label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip 
                          formatter={(value, name, props) => [
                            `${value}°C`,
                            `Device: ${props.payload.device_id}`
                          ]}
                          labelFormatter={(label) => `Time: ${label}`}
                        />
                        <Legend />
                        
                        {/* Temperature Data Line */}
                        <Line 
                          type="monotone" 
                          dataKey="y" 
                          stroke="#1E90FF" 
                          strokeWidth={2}
                          dot={{ fill: '#1E90FF', strokeWidth: 2, r: 4 }}
                          name="Temperature"
                        />
                        
                        {/* Threshold Lines */}
                        {temperatureVisualization.threshold_lines && Object.entries(temperatureVisualization.threshold_lines).map(([key, threshold]: [string, any]) => (
                          <Line
                            key={key}
                            type="monotone"
                            dataKey={() => threshold.value}
                            stroke={threshold.color}
                            strokeDasharray="5 5"
                            strokeWidth={2}
                            dot={false}
                            name={threshold.label}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-96">
                      <div className="text-center">
                        <Thermometer className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-500">No temperature data available</p>
                        <p className="text-sm text-gray-400">Start Kafka streaming to see live temperature data</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Temperature Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>Temperature Statistics</CardTitle>
                  <CardDescription>Current temperature metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  {temperatureVisualization && temperatureVisualization.statistics ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <p className="text-2xl font-bold text-blue-600">
                            {temperatureVisualization.statistics.min_temperature}°C
                          </p>
                          <p className="text-sm text-gray-600">Min Temp</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                          <p className="text-2xl font-bold text-red-600">
                            {temperatureVisualization.statistics.max_temperature}°C
                          </p>
                          <p className="text-sm text-gray-600">Max Temp</p>
                        </div>
                      </div>
                      
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {temperatureVisualization.statistics.average_temperature}°C
                        </p>
                        <p className="text-sm text-gray-600">Average Temp</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Total Readings:</span>
                          <span className="font-medium">{temperatureVisualization.statistics.total_readings}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Unique Devices:</span>
                          <span className="font-medium">{temperatureVisualization.statistics.unique_devices}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Unique Zones:</span>
                          <span className="font-medium">{temperatureVisualization.statistics.unique_zones}</span>
                        </div>
                      </div>

                      {/* Safety Level Distribution */}
                      {temperatureVisualization.statistics.safety_distribution && (
                        <div className="mt-4">
                          <h4 className="font-medium mb-2">Safety Level Distribution</h4>
                          <div className="space-y-2">
                            {Object.entries(temperatureVisualization.statistics.safety_distribution).map(([level, count]: [string, any]) => (
                              <div key={level} className="flex justify-between">
                                <Badge variant={level === 'CRITICAL' ? 'destructive' : level === 'WARNING' ? 'secondary' : 'default'}>
                                  {level}
                                </Badge>
                                <span className="font-medium">{count}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                      <p>No statistics available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Data Cleaning Constraints Info */}
            {temperatureVisualization && temperatureVisualization.data_cleaning_constraints && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="h-5 w-5 mr-2" />
                    Data Cleaning Constraints & Thresholds
                  </CardTitle>
                  <CardDescription>
                    {temperatureVisualization.data_cleaning_constraints.constraint_description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {temperatureVisualization.threshold_lines && Object.entries(temperatureVisualization.threshold_lines).map(([key, threshold]: [string, any]) => (
                      <div key={key} className="p-4 border rounded-lg">
                        <div className="flex items-center mb-2">
                          <div 
                            className="w-4 h-4 mr-2 border-2 border-dashed"
                            style={{ borderColor: threshold.color }}
                          ></div>
                          <h4 className="font-medium">{threshold.label}</h4>
                        </div>
                        <p className="text-2xl font-bold" style={{ color: threshold.color }}>
                          {threshold.value}°C
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {threshold.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Zone Analysis */}
            {temperatureVisualization && temperatureVisualization.zone_analysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Factory className="h-5 w-5 mr-2" />
                    Zone-wise Temperature Analysis
                  </CardTitle>
                  <CardDescription>Temperature statistics by zone</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(temperatureVisualization.zone_analysis).map(([zone, analysis]: [string, any]) => (
                      <div key={zone} className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">{zone.replace('_', ' ')}</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>Devices:</span>
                            <span className="font-medium">{analysis.device_count}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Readings:</span>
                            <span className="font-medium">{analysis.reading_count}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Min Temp:</span>
                            <span className="font-medium text-blue-600">{analysis.min_temp}°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Max Temp:</span>
                            <span className="font-medium text-red-600">{analysis.max_temp}°C</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Avg Temp:</span>
                            <span className="font-medium text-green-600">{analysis.avg_temp}°C</span>
                          </div>
                          {analysis.above_critical > 0 && (
                            <div className="flex justify-between">
                              <span>Above Critical:</span>
                              <Badge variant="destructive">{analysis.above_critical}</Badge>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Devices Tab */}
          <TabsContent value="devices" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(devices).slice(0, 12).map(([deviceId, device]) => (
                <Card key={deviceId}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium truncate">
                        {device.device_type}
                      </CardTitle>
                      <Badge variant={device.is_active ? "default" : "secondary"}>
                        {device.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      {device.location} - {device.zone}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center">
                          <Power className="h-3 w-3 mr-1" />
                          Power
                        </span>
                        <span>{(device.power_consumption / 1000).toFixed(1)} kW</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center">
                          <Thermometer className="h-3 w-3 mr-1" />
                          Temp
                        </span>
                        <span>{device.temperature.toFixed(1)}°C</span>
                      </div>
                      <div className="flex space-x-2 mt-3">
                        <Button
                          size="sm"
                          variant={device.is_active ? "destructive" : "default"}
                          onClick={() => controlDevice(deviceId, device.is_active ? 'turn_off' : 'turn_on')}
                          className="flex-1"
                        >
                          {device.is_active ? 'Turn Off' : 'Turn On'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => controlDevice(deviceId, 'emergency_stop')}
                        >
                          Stop
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Safety Tab */}
          <TabsContent value="safety" className="space-y-6">
            <div className="space-y-4">
              {safetyAlerts.map((alert) => (
                <Alert key={alert.alert_id} className={alert.severity === 'CRITICAL' ? 'border-red-500 bg-red-50' : 'border-yellow-500 bg-yellow-50'}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle className="flex items-center justify-between">
                    <span>{alert.message}</span>
                    <div className="flex items-center space-x-2">
                      <Badge variant={alert.severity === 'CRITICAL' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </AlertTitle>
                  <AlertDescription>
                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <strong>Device:</strong> {alert.device_id}
                      </div>
                      <div>
                        <strong>Location:</strong> {alert.location}
                      </div>
                      <div>
                        <strong>Zone:</strong> {alert.zone}
                      </div>
                      <div>
                        <strong>Value:</strong> {alert.value} {alert.unit}
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </TabsContent>

          {/* Maintenance Tab */}
          <TabsContent value="maintenance" className="space-y-6">
            <div className="space-y-4">
              {predictions.map((prediction) => (
                <Card key={prediction.device_id} className={prediction.risk_level === 'HIGH' ? 'border-red-500' : 'border-yellow-500'}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{prediction.device_id}</CardTitle>
                      <Badge variant={prediction.risk_level === 'HIGH' ? 'destructive' : 'secondary'}>
                        {prediction.risk_level} RISK
                      </Badge>
                    </div>
                    <CardDescription>
                      {prediction.device_type} in {prediction.location}, {prediction.zone}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium">Failure Probability</p>
                        <p className="text-2xl font-bold text-red-600">
                          {(prediction.failure_probability * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Days Until Maintenance</p>
                        <p className="text-2xl font-bold">
                          {prediction.days_until_maintenance}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Recommended Action</p>
                        <p className="text-sm text-muted-foreground">
                          {prediction.recommended_action}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SmartEnergyDashboard;
