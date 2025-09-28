import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Activity,
  Server,
  Zap,
  Thermometer,
  Cpu,
  HardDrive,
  Network,
  MemoryStick,
  Power,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Database,
  BarChart3
} from "lucide-react";
import { toast } from "sonner";

interface IoTDataCenterProps {
  onDataStream: (data: any) => void;
  updateProgress: (progress: number) => void;
}

const IoTDataCenter = ({ onDataStream, updateProgress }: IoTDataCenterProps) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingData, setStreamingData] = useState<any>(null);
  const [deviceCount, setDeviceCount] = useState(0);
  const [activeDevices, setActiveDevices] = useState(0);
  const [pipelineStatus, setPipelineStatus] = useState<any>(null);
  const [realtimeMetrics, setRealtimeMetrics] = useState<any[]>([]);

  // Auto-refresh streaming data every 3 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStreaming) {
      interval = setInterval(() => {
        fetchStreamingData();
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStreaming]);

  const startDataCenterStreaming = async () => {
    setIsStreaming(true);
    updateProgress(10);
    
    try {
      toast.info("🚀 Starting Data Center IoT Streaming...");
      
      // Step 1: Start Kafka Producer
      toast.info("📡 Connecting to Kafka streaming...");
      const kafkaResponse = await fetch('http://localhost:5001/api/iot/kafka/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (kafkaResponse.ok) {
        updateProgress(25);
        toast.success("✅ Kafka producer connected!");
      } else {
        throw new Error('Failed to start Kafka producer');
      }
      
      // Step 2: Start the complete streaming pipeline
      toast.info("🔄 Starting complete streaming pipeline...");
      const pipelineResponse = await fetch('http://localhost:5001/api/iot/streaming/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (pipelineResponse.ok) {
        const pipelineData = await pipelineResponse.json();
        setPipelineStatus(pipelineData.pipeline_status);
        updateProgress(50);
        toast.success("📡 Full Kafka streaming pipeline started!");
      } else {
        throw new Error('Failed to start streaming pipeline');
      }
      
      // Step 3: Verify Kafka is streaming
      toast.info("🔍 Verifying Kafka data flow...");
      const kafkaStatusResponse = await fetch('http://localhost:5001/api/iot/kafka/status');
      if (kafkaStatusResponse.ok) {
        const kafkaStatus = await kafkaStatusResponse.json();
        if (kafkaStatus.kafka_status.status === 'streaming') {
          updateProgress(75);
          toast.success(`🔥 Kafka streaming ${kafkaStatus.kafka_status.devices_count} devices!`);
        } else {
          throw new Error('Kafka is not streaming');
        }
      }
      
      // Step 4: Get initial sensor data through Kafka pipeline
      toast.info("📊 Fetching live sensor data through Kafka...");
      const sensorResponse = await fetch('http://localhost:5001/api/iot/sensors/readings');
      if (sensorResponse.ok) {
        const sensorData = await sensorResponse.json();
        
        // Check if data is coming through Kafka
        if (sensorData.kafka_required && sensorData.success) {
          setStreamingData(sensorData);
          setDeviceCount(sensorData.streaming_status?.total_devices || sensorData.kafka_stats?.devices_count || 0);
          setActiveDevices(sensorData.active_devices || 0);
          
          // Process data for visualization
          const processedData = {
            headers: ['timestamp', 'device_id', 'sensor_type', 'zone', 'location', 'value', 'unit', 'energy_consumption', 'safety_level', 'status'],
            rows: sensorData.readings || [],
            totalRows: sensorData.count || 0,
            totalColumns: 10,
            dataType: 'live_kafka_stream',
            size: (sensorData.count || 0) * 10 * 8,
            filename: 'live_kafka_data_stream.json',
            kafka_metadata: {
              source: 'kafka_pipeline_only',
              topics: sensorData.kafka_stats?.topics || [],
              processing: sensorData.kafka_processing || false
            }
          };
          
          // Extract sample metrics for display with Kafka indicators
          const metrics = sensorData.readings?.slice(0, 6).map((reading: any) => ({
            device: reading.device_id?.substring(0, 30) + '...',
            metric: reading.sensor_type,
            value: reading.value,
            unit: reading.unit,
            status: reading.safety_level,
            zone: reading.zone,
            kafka_processed: reading.kafka_processed || false,
            processing_pipeline: reading.processing_pipeline || 'unknown'
          })) || [];
          
          setRealtimeMetrics(metrics);
          onDataStream(processedData);
          updateProgress(100);
          
          toast.success(`🎉 Kafka streaming active! ${sensorData.count} live readings from ${sensorData.kafka_stats?.devices_count || 0} devices`);
        } else {
          throw new Error('Data is not flowing through Kafka pipeline');
        }
      } else {
        throw new Error('Failed to get sensor data');
      }
      
    } catch (error) {
      console.error('Streaming error:', error);
      toast.error(`❌ Failed to start Kafka streaming: ${error.message}`);
      setIsStreaming(false);
      updateProgress(0);
    }
  };

  const fetchStreamingData = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/sensors/readings');
      if (response.ok) {
        const data = await response.json();
        
        // Only update if data is coming through Kafka
        if (data.kafka_required && data.success) {
          setStreamingData(data);
          setActiveDevices(data.active_devices || 0);
          
          // Update metrics with Kafka indicators
          const metrics = data.readings?.slice(0, 6).map((reading: any) => ({
            device: reading.device_id?.substring(0, 30) + '...',
            metric: reading.sensor_type,
            value: reading.value,
            unit: reading.unit,
            status: reading.safety_level,
            zone: reading.zone,
            kafka_processed: reading.kafka_processed || false,
            processing_pipeline: reading.processing_pipeline || 'unknown'
          })) || [];
          
          setRealtimeMetrics(metrics);
        } else if (data.kafka_required && !data.success) {
          // Kafka is required but not working
          toast.error("🚨 Kafka streaming interrupted - reconnecting...");
          setIsStreaming(false);
        }
      }
    } catch (error) {
      console.error('Failed to fetch streaming data:', error);
      toast.error("❌ Lost connection to Kafka stream");
      setIsStreaming(false);
    }
  };

  const stopStreaming = () => {
    setIsStreaming(false);
    setStreamingData(null);
    setRealtimeMetrics([]);
    updateProgress(0);
    toast.info("🛑 Data center streaming stopped");
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'cpu_usage': return <Cpu className="h-4 w-4" />;
      case 'memory_usage': return <MemoryStick className="h-4 w-4" />;
      case 'disk_io': return <HardDrive className="h-4 w-4" />;
      case 'network_io': return <Network className="h-4 w-4" />;
      case 'temperature': return <Thermometer className="h-4 w-4" />;
      case 'power_consumption': return <Power className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NORMAL': return 'bg-green-500';
      case 'WARNING': return 'bg-yellow-500';
      case 'CRITICAL': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          🏢 IoT Data Center Monitoring
        </h2>
        <p className="text-gray-400">
          Real-time streaming from {deviceCount} servers across 5 data center zones
        </p>
      </div>

      {/* Pipeline Status */}
      {pipelineStatus && (
        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-400" />
              Kafka Streaming Pipeline Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${pipelineStatus.iot_simulation === 'started' ? 'bg-green-500' : 'bg-gray-500'}`} />
                <span className="text-sm">IoT Simulation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${pipelineStatus.kafka_producer === 'started' ? 'bg-green-500' : 'bg-gray-500'}`} />
                <span className="text-sm">Kafka Producer</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${pipelineStatus.kafka_consumer === 'started' ? 'bg-green-500' : 'bg-gray-500'}`} />
                <span className="text-sm">Kafka Consumer</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${pipelineStatus.stream_processor === 'started' ? 'bg-green-500' : 'bg-gray-500'}`} />
                <span className="text-sm">Stream Processor</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Control */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5 text-green-400" />
            Data Center Live Stream
          </CardTitle>
          <CardDescription>
            Connect to real-time sensor data from data center servers with Kafka streaming
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isStreaming ? (
            <Button 
              onClick={startDataCenterStreaming}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
              size="lg"
            >
              <Activity className="mr-2 h-5 w-5" />
              Start Data Center Streaming
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-green-400" />
                  <span className="text-green-400 font-medium">Streaming Active</span>
                </div>
                <Button 
                  onClick={stopStreaming}
                  variant="outline"
                  size="sm"
                  className="border-red-500 text-red-400 hover:bg-red-500/10"
                >
                  Stop Stream
                </Button>
              </div>
              
              {/* Live Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {realtimeMetrics.map((metric, index) => (
                  <Card key={index} className="bg-gray-800/50 border-gray-600">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getMetricIcon(metric.metric)}
                          <span className="text-sm font-medium">{metric.metric}</span>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(metric.status)}`} />
                      </div>
                      <div className="text-lg font-bold text-white">
                        {metric.value} {metric.unit}
                      </div>
                      <div className="text-xs text-gray-400 truncate">
                        {metric.device}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {metric.zone}
                        </Badge>
                        {metric.kafka_processed && (
                          <Badge className="text-xs bg-purple-500/20 text-purple-400 border-purple-500/30">
                            📡 Kafka
                          </Badge>
                        )}
                        {metric.processing_pipeline === 'kafka_streaming' && (
                          <Badge className="text-xs bg-blue-500/20 text-blue-400 border-blue-500/30">
                            🔄 Live
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Stats */}
      {streamingData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gray-900/50 border-gray-700">
            <CardContent className="p-4 text-center">
              <Server className="h-8 w-8 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{deviceCount}</div>
              <div className="text-sm text-gray-400">Total Servers</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/50 border-gray-700">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{activeDevices}</div>
              <div className="text-sm text-gray-400">Active Servers</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/50 border-gray-700">
            <CardContent className="p-4 text-center">
              <BarChart3 className="h-8 w-8 text-purple-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{streamingData.count || 0}</div>
              <div className="text-sm text-gray-400">Live Readings</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-900/50 border-gray-700">
            <CardContent className="p-4 text-center">
              <Zap className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">2s</div>
              <div className="text-sm text-gray-400">Update Interval</div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default IoTDataCenter;
