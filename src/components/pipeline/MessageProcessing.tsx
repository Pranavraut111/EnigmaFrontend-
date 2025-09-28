import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Square, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Activity,
  Trash2,
  Filter,
  Brain,
  Zap,
  Download,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

interface ProcessingStats {
  total_messages: number;
  cleaned_messages: number;
  deleted_messages: number;
  processing_rate: number;
  start_time: string;
  last_update: string;
}

interface ProcessedMessage {
  device_id: string;
  sensor_type: string;
  value: number;
  unit: string;
  safety_level: string;
  timestamp: string;
  location?: string;
  zone?: string;
  status?: string;
  energy_consumption?: number;
  // NEW CATEGORIZATION FIELDS
  category?: string;
  color_code?: string;
  shutdown_required?: boolean;
  shutdown_reason?: string;
  shutdown_status?: string;
  shutdown_timestamp?: string;
  // Kafka processing metadata
  ml_processing_source?: string;
  kafka_offset?: number;
  kafka_partition?: number;
  kafka_timestamp?: number;
  kafka_topic?: string;
}

interface DeletedMessage {
  message: ProcessedMessage;
  reason: string;
  confidence: number;
  deleted_at: string;
}

interface ProcessingResults {
  processing_stats: ProcessingStats;
  // NEW CATEGORIZED DATA
  normal_messages: ProcessedMessage[];    // Green - Safe data
  warning_messages: ProcessedMessage[];   // Yellow - Warning data  
  critical_messages: ProcessedMessage[];  // Red - Critical data
  // LEGACY COMPATIBILITY
  cleaned_messages: ProcessedMessage[];   // Normal + Warning (for CSV)
  deleted_messages: DeletedMessage[];     // Critical messages (deleted)
  is_processing: boolean;
  thresholds: any;
  category_stats: {
    normal_count: number;
    warning_count: number;
    critical_count: number;
    total_processed: number;
  };
  // SUPABASE DATABASE STATUS
  database_status: {
    connected: boolean;
    url: string;
    table_name: string;
    last_test: string;
  };
}

interface MessageProcessingProps {
  data?: any;
  onNext?: () => void;
  updateProgress?: (progress: number) => void;
}

const MessageProcessing: React.FC<MessageProcessingProps> = ({ onNext, updateProgress }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<ProcessingResults | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch processing results
  const fetchResults = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/ml/processing/results');
      if (response.ok) {
        const data = await response.json();
        setResults(data.results);
        setIsProcessing(data.results.is_processing);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  // Start ML processing
  const startProcessing = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/iot/ml/processing/start', {
        method: 'POST'
      });
      
      if (response.ok) {
        setIsProcessing(true);
        toast.success('🧠 ML Processing Started!');
      } else {
        toast.error('Failed to start processing');
      }
    } catch (error) {
      toast.error('Error starting processing');
    } finally {
      setLoading(false);
    }
  };

  // Stop ML processing
  const stopProcessing = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/iot/ml/processing/stop', {
        method: 'POST'
      });
      
      if (response.ok) {
        setIsProcessing(false);
        toast.success('🛑 ML Processing Stopped');
      } else {
        toast.error('Failed to stop processing');
      }
    } catch (error) {
      toast.error('Error stopping processing');
    } finally {
      setLoading(false);
    }
  };

  // Reset processing data
  const resetProcessing = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/api/iot/ml/processing/reset', {
        method: 'POST'
      });
      
      if (response.ok) {
        setResults(null);
        toast.success('🔄 Processing Data Reset');
      } else {
        toast.error('Failed to reset processing');
      }
    } catch (error) {
      toast.error('Error resetting processing');
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch results when processing (real-time updates)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isProcessing) {
      interval = setInterval(fetchResults, 1000); // Update every 1 second for real-time
    } else {
      // Still fetch periodically even when not processing to show latest data
      interval = setInterval(fetchResults, 3000); // Update every 3 seconds when stopped
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  // CSV Export function - ONLY Normal and Warning data (excludes Critical)
  const exportCleanedMessagesCSV = () => {
    if (!cleanedMessages || cleanedMessages.length === 0) {
      toast.error('No data under threshold to export');
      return;
    }

    // Convert cleaned messages to CSV format (Normal + Warning only)
    const headers = [
      'Device ID',
      'Sensor Type', 
      'Value',
      'Unit',
      'Safety Level',
      'Category',
      'Color Code',
      'Location',
      'Zone',
      'Status',
      'Timestamp',
      'Energy Consumption'
    ];

    const csvContent = [
      headers.join(','),
      ...cleanedMessages.map(msg => [
        `"${msg.device_id || ''}"`,
        `"${msg.sensor_type || ''}"`,
        msg.value || 0,
        `"${msg.unit || ''}"`,
        `"${msg.safety_level || ''}"`,
        `"${msg.category || ''}"`,
        `"${msg.color_code || ''}"`,
        `"${msg.location || ''}"`,
        `"${msg.zone || ''}"`,
        `"${msg.status || ''}"`,
        `"${msg.timestamp || ''}"`,
        msg.energy_consumption || 0
      ].join(','))
    ].join('\n');

    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `under_threshold_data_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success(`✅ Exported ${cleanedMessages.length} under-threshold messages to CSV! (Normal + Warning data only)`);
  };

  // Dashboard navigation function
  const openDashboard = () => {
    // Use onNext to navigate to dashboard step instead of opening new tab
    if (onNext) {
      onNext();
      toast.success('🚀 Moving to Analytics Dashboard!');
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchResults();
  }, []);

  const stats = results?.processing_stats;
  const cleanedMessages = results?.cleaned_messages || [];
  const deletedMessages = results?.deleted_messages || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Brain className="h-8 w-8 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Transformation and Loading
            </h1>
          </div>
          <p className="text-slate-300 text-lg">
            Real-time data transformation and loading with validation and cleaning
          </p>
        </div>

        {/* Control Panel */}
        <Card className="bg-slate-800/50 border-purple-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-300">
              <Activity className="h-5 w-5" />
              Processing Control
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Action Buttons */}
              <div className="flex items-center gap-4 flex-wrap">
                <Button
                  onClick={startProcessing}
                  disabled={isProcessing || loading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Start Processing
                </Button>
                
                <Button
                  onClick={stopProcessing}
                  disabled={!isProcessing || loading}
                  variant="destructive"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Stop Processing
                </Button>
                
                <Button
                  onClick={resetProcessing}
                  disabled={loading}
                  variant="outline"
                  className="border-purple-500/30 text-purple-300"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset Data
                </Button>
                
                <Button
                  onClick={exportCleanedMessagesCSV}
                  disabled={!cleanedMessages || cleanedMessages.length === 0}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Under-Threshold Data ({cleanedMessages?.length || 0})
                </Button>
                
                <Button
                  onClick={openDashboard}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </div>
              
              {/* Status Indicators */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${isProcessing ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-sm text-slate-300">
                    {isProcessing ? 'Processing Active' : 'Processing Stopped'}
                  </span>
                </div>
                
                {/* Database Status Indicator */}
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${results?.database_status?.connected ? 'bg-blue-500 animate-pulse' : 'bg-orange-500'}`} />
                  <span className="text-sm text-slate-300">
                    Database: {results?.database_status?.connected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* NEW CATEGORIZED STATISTICS */}
        {stats && results?.category_stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card className="bg-slate-800/50 border-blue-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Activity className="h-8 w-8 text-blue-400" />
                  <div>
                    <p className="text-2xl font-bold text-blue-400">{stats.total_messages.toLocaleString()}</p>
                    <p className="text-sm text-slate-400">Total Messages</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-green-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-green-400" />
                  <div>
                    <p className="text-2xl font-bold text-green-400">{results.category_stats.normal_count.toLocaleString()}</p>
                    <p className="text-sm text-slate-400">Normal Data</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-yellow-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-8 w-8 text-yellow-400" />
                  <div>
                    <p className="text-2xl font-bold text-yellow-400">{results.category_stats.warning_count.toLocaleString()}</p>
                    <p className="text-sm text-slate-400">Warning Data</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-red-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <XCircle className="h-8 w-8 text-red-400" />
                  <div>
                    <p className="text-2xl font-bold text-red-400">{results.category_stats.critical_count.toLocaleString()}</p>
                    <p className="text-sm text-slate-400">Critical Data</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-purple-500/20">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Zap className="h-8 w-8 text-purple-400" />
                  <div>
                    <p className="text-2xl font-bold text-purple-400">{stats.processing_rate.toFixed(1)}/sec</p>
                    <p className="text-sm text-slate-400">Processing Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Processing Progress */}
        {stats && stats.total_messages > 0 && (
          <Card className="bg-slate-800/50 border-purple-500/20">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Cleaning Efficiency</span>
                  <span>{((stats.cleaned_messages / stats.total_messages) * 100).toFixed(1)}%</span>
                </div>
                <Progress 
                  value={(stats.cleaned_messages / stats.total_messages) * 100} 
                  className="h-2"
                />
                
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Critical Messages Filtered</span>
                  <span>{((stats.deleted_messages / stats.total_messages) * 100).toFixed(1)}%</span>
                </div>
                <Progress 
                  value={(stats.deleted_messages / stats.total_messages) * 100} 
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* NEW THREE-CATEGORY TABS */}
        <Tabs defaultValue="normal" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
            <TabsTrigger value="normal" className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              Normal Data ({results?.category_stats?.normal_count || 0})
            </TabsTrigger>
            <TabsTrigger value="warning" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-400" />
              Warning Data ({results?.category_stats?.warning_count || 0})
            </TabsTrigger>
            <TabsTrigger value="critical" className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-400" />
              Critical Data ({results?.category_stats?.critical_count || 0})
            </TabsTrigger>
          </TabsList>

          {/* NORMAL DATA - GREEN */}
          <TabsContent value="normal">
            <Card className="bg-slate-800/50 border-green-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-300">
                  <CheckCircle className="h-5 w-5" />
                  Normal Data - Safe Operating Range
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {(results?.normal_messages || []).length === 0 ? (
                      <p className="text-slate-400 text-center py-8">No normal data yet</p>
                    ) : (
                      (results?.normal_messages || []).map((msg, index) => (
                        <div key={index} className="bg-green-900/20 p-4 rounded-lg border border-green-500/30">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <Badge className="bg-green-600 text-white">
                                {msg.device_id}
                              </Badge>
                              <span className="text-slate-300">{msg.sensor_type}</span>
                              <Badge className="bg-green-500">
                                {msg.value} {msg.unit}
                              </Badge>
                              <Badge variant="outline" className="border-green-500/30 text-green-300">
                                ✅ NORMAL
                              </Badge>
                              {msg.zone && (
                                <Badge variant="outline" className="border-blue-500/30 text-blue-300">
                                  {msg.zone}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-slate-400">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* WARNING DATA - YELLOW */}
          <TabsContent value="warning">
            <Card className="bg-slate-800/50 border-yellow-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-300">
                  <AlertTriangle className="h-5 w-5" />
                  Warning Data - Near Threshold Limits
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {(results?.warning_messages || []).length === 0 ? (
                      <p className="text-slate-400 text-center py-8">No warning data yet</p>
                    ) : (
                      (results?.warning_messages || []).map((msg, index) => (
                        <div key={index} className="bg-yellow-900/20 p-4 rounded-lg border border-yellow-500/30">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <Badge className="bg-yellow-600 text-white">
                                {msg.device_id}
                              </Badge>
                              <span className="text-slate-300">{msg.sensor_type}</span>
                              <Badge className="bg-yellow-500">
                                {msg.value} {msg.unit}
                              </Badge>
                              <Badge variant="outline" className="border-yellow-500/30 text-yellow-300">
                                ⚠️ WARNING
                              </Badge>
                              {msg.zone && (
                                <Badge variant="outline" className="border-blue-500/30 text-blue-300">
                                  {msg.zone}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-slate-400">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CRITICAL DATA - RED */}
          <TabsContent value="critical">
            <Card className="bg-slate-800/50 border-red-500/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-300">
                  <XCircle className="h-5 w-5" />
                  Critical Data - Shutdown Required
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {(results?.critical_messages || []).length === 0 ? (
                      <p className="text-slate-400 text-center py-8">No critical data yet</p>
                    ) : (
                      (results?.critical_messages || []).map((msg, index) => (
                        <div key={index} className="bg-red-900/20 p-4 rounded-lg border border-red-500/30">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <Badge className="bg-red-600 text-white animate-pulse">
                                {msg.device_id}
                              </Badge>
                              <span className="text-slate-300">{msg.sensor_type}</span>
                              <Badge className="bg-red-500 animate-pulse">
                                {msg.value} {msg.unit}
                              </Badge>
                              <Badge variant="outline" className="border-red-500/30 text-red-300">
                                🚨 CRITICAL
                              </Badge>
                              {msg.zone && (
                                <Badge variant="outline" className="border-blue-500/30 text-blue-300">
                                  {msg.zone}
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-slate-400">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          
                          {/* SHUTDOWN STATUS */}
                          {msg.shutdown_required && (
                            <div className="bg-red-900/40 p-3 rounded border border-red-500/40 mt-2">
                              <div className="flex items-center gap-2 mb-1">
                                <XCircle className="h-4 w-4 text-red-400" />
                                <span className="text-red-300 font-semibold">SHUTDOWN INITIATED</span>
                              </div>
                              <p className="text-red-300 text-sm">
                                <strong>Reason:</strong> {msg.shutdown_reason}
                              </p>
                              {msg.shutdown_timestamp && (
                                <p className="text-red-400 text-xs mt-1">
                                  Shutdown Time: {new Date(msg.shutdown_timestamp).toLocaleString()}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default MessageProcessing;
