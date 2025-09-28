import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Square, 
  Activity, 
  Zap, 
  Database, 
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Cpu,
  Server,
  HardDrive,
  Network,
  Thermometer,
  Power,
  BarChart3,
  Pause,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface KafkaStreamPreviewProps {
  data?: any;
  onNext: () => void;
}

const KafkaStreamPreview = ({ data, onNext }: KafkaStreamPreviewProps) => {
  const navigate = useNavigate();
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamData, setStreamData] = useState<any[]>([]);
  const [kafkaStatus, setKafkaStatus] = useState<any>(null);
  const [deviceCount, setDeviceCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);

  // Auto-refresh streaming data every 3 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStreaming) {
      interval = setInterval(() => {
        fetchKafkaData();
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isStreaming]);

  const startKafkaStreaming = async () => {
    try {
      setIsStreaming(true);
      toast.info("🚀 Starting Kafka streaming pipeline...");

      // Start the complete pipeline
      const response = await fetch('http://localhost:5001/api/iot/streaming/start', {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        toast.success("✅ Kafka pipeline started successfully!");
        
        // Get initial data
        await fetchKafkaData();
      } else {
        throw new Error('Failed to start Kafka streaming');
      }
    } catch (error) {
      console.error('Error starting Kafka:', error);
      toast.error("❌ Failed to start Kafka streaming");
      setIsStreaming(false);
    }
  };

  const fetchKafkaData = async () => {
    try {
      // Get streaming status
      const statusResponse = await fetch('http://localhost:5001/api/iot/streaming/status');
      if (statusResponse.ok) {
        const status = await statusResponse.json();
        setKafkaStatus(status.pipeline_status);
      }

      // Get real sensor data - THIS WILL FAIL IF KAFKA IS NOT RUNNING
      const dataResponse = await fetch('http://localhost:5001/api/iot/sensors/readings?limit=50');
      
      if (dataResponse.ok) {
        const sensorData = await dataResponse.json();
        
        // Check if Kafka is required and working
        if (sensorData.kafka_required && sensorData.success) {
          setStreamData(sensorData.readings || []);
          setMessageCount(sensorData.count || 0);
          toast.success("✅ Data streaming through Kafka pipeline!");
        } else if (sensorData.kafka_required && !sensorData.success) {
          // Kafka is required but not working
          setStreamData([]);
          setMessageCount(0);
          toast.error(`❌ Kafka Required: ${sensorData.message || sensorData.error}`);
        }
      } else {
        // Server error - likely Kafka not available
        const errorData = await dataResponse.json();
        setStreamData([]);
        setMessageCount(0);
        setIsStreaming(false);  // Stop streaming when Kafka is down
        
        if (errorData.kafka_required) {
          if (errorData.kafka_service_status === 'down') {
            toast.error(`🚨 KAFKA SERVICE DOWN: ${errorData.message || errorData.error}`);
          } else {
            toast.error(`🚨 KAFKA OFFLINE: ${errorData.message || errorData.error}`);
          }
        } else {
          toast.error("❌ Server error");
        }
      }

      // Get device count from IoT simulator status
      const iotStatusResponse = await fetch('http://localhost:5001/api/iot/streaming/status');
      if (iotStatusResponse.ok) {
        const iotStatus = await iotStatusResponse.json();
        setDeviceCount(iotStatus.pipeline_status?.iot_simulation?.active_devices || 0);
      }
    } catch (error) {
      console.error('Error fetching Kafka data:', error);
      setStreamData([]);
      setMessageCount(0);
      toast.error("❌ Cannot connect to backend - check if servers are running");
    }
  };

  const stopStreaming = () => {
    setIsStreaming(false);
    setStreamData([]);
    setKafkaStatus(null);
    toast.info("🛑 Kafka streaming stopped");
  };

  const getMetricIcon = (sensorType: string) => {
    switch (sensorType) {
      case 'cpu_usage': return <Cpu className="h-4 w-4 text-blue-400" />;
      case 'memory_usage': return <Server className="h-4 w-4 text-green-400" />;
      case 'disk_io': return <HardDrive className="h-4 w-4 text-purple-400" />;
      case 'network_io': return <Network className="h-4 w-4 text-orange-400" />;
      case 'temperature': return <Thermometer className="h-4 w-4 text-red-400" />;
      case 'power_consumption': return <Power className="h-4 w-4 text-yellow-400" />;
      default: return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getSafetyColor = (level: string) => {
    switch (level) {
      case 'NORMAL': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'WARNING': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'CRITICAL': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          📡 Kafka Stream Preview
        </h2>
        <p className="text-gray-400">
          Real-time IoT data streaming through Kafka pipeline
        </p>
      </div>

      {/* Kafka Pipeline Status */}
      {kafkaStatus && (
        <Card className="bg-gray-900/50 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-400" />
              Kafka Pipeline Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <div>
                  <div className="text-sm font-medium">IoT Simulation</div>
                  <div className="text-xs text-gray-400">
                    {kafkaStatus.iot_simulation?.total_devices || 0} devices
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-400" />
                <div>
                  <div className="text-sm font-medium">Kafka Producer</div>
                  <div className="text-xs text-gray-400">
                    {kafkaStatus.kafka?.producer?.status || 'stopped'}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-purple-400" />
                <div>
                  <div className="text-sm font-medium">Kafka Consumer</div>
                  <div className="text-xs text-gray-400">
                    {kafkaStatus.kafka?.consumer?.total_topics || 0} topics
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-green-400" />
                <div>
                  <div className="text-sm font-medium">Stream Processor</div>
                  <div className="text-xs text-gray-400">
                    {kafkaStatus.stream_processing?.processing_stats?.processed_messages || 0} msgs
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Control */}
      <Card className="bg-gray-900/50 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-green-400" />
              Real-time Data Stream
            </div>
            {!isStreaming ? (
              <Button 
                onClick={startKafkaStreaming}
                className="bg-green-600 hover:bg-green-700"
              >
                <Play className="h-4 w-4 mr-2" />
                Start Kafka Stream
              </Button>
            ) : (
              <Button 
                onClick={stopStreaming}
                variant="outline"
                className="border-red-500 text-red-400 hover:bg-red-500/10"
              >
                <Pause className="h-4 w-4 mr-2" />
                Stop Stream
              </Button>
            )}
          </CardTitle>
          <CardDescription>
            {isStreaming 
              ? `Streaming ${messageCount} messages from ${deviceCount} IoT devices`
              : "Click to start real-time Kafka data streaming"
            }
          </CardDescription>
        </CardHeader>
        
        {isStreaming && (
          <CardContent>
            {/* Stream Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card className="bg-gray-800/50 border-gray-600">
                <CardContent className="p-4 text-center">
                  <Server className="h-6 w-6 text-blue-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{deviceCount}</div>
                  <div className="text-xs text-gray-400">Active Devices</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gray-800/50 border-gray-600">
                <CardContent className="p-4 text-center">
                  <Activity className="h-6 w-6 text-green-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{messageCount}</div>
                  <div className="text-xs text-gray-400">Live Messages</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gray-800/50 border-gray-600">
                <CardContent className="p-4 text-center">
                  <Loader2 className="h-6 w-6 text-purple-400 mx-auto mb-2 animate-spin" />
                  <div className="text-xl font-bold text-white">2s</div>
                  <div className="text-xs text-gray-400">Update Rate</div>
                </CardContent>
              </Card>
            </div>

            {/* Live Data Table */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Live Kafka Messages</h3>
              <div className="max-h-96 overflow-y-auto space-y-2">
                {streamData.slice(0, 20).map((reading, index) => (
                  <Card key={index} className="bg-gray-800/30 border-gray-600">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getMetricIcon(reading.sensor_type)}
                          <div>
                            <div className="font-medium text-white text-sm">
                              {reading.device_id?.substring(0, 40)}...
                            </div>
                            <div className="text-xs text-gray-400">
                              {reading.zone} • {reading.location}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-bold text-white">
                            {reading.value} {reading.unit}
                          </div>
                          <Badge className={`text-xs ${getSafetyColor(reading.safety_level)}`}>
                            {reading.safety_level}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="mt-2 flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          {reading.sensor_type} • Energy: {reading.energy_consumption?.toFixed(1)}W • {new Date(reading.timestamp).toLocaleTimeString()}
                        </div>
                        {reading.kafka_processed && (
                          <Badge className="text-xs bg-purple-500/20 text-purple-400 border-purple-500/30">
                            ⚡ Kafka Processed
                          </Badge>
                        )}
                        {reading.processing_pipeline === 'kafka_streaming' && (
                          <Badge className="text-xs bg-blue-500/20 text-blue-400 border-blue-500/30">
                            📡 Live Stream
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <div className="mt-6 flex justify-center">
              <Button 
                onClick={onNext}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                size="lg"
              >
                Continue to Transformation and Loading
              </Button>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default KafkaStreamPreview;
