import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  X,
  Database,
  Zap,
  Activity,
  Thermometer,
  Gauge
} from "lucide-react";
import { toast } from "sonner";
import { apiService } from "@/services/api";

interface DataUploadProps {
  onDataUpload: (data: any) => void;
  updateProgress: (progress: number) => void;
}

const DataUpload = ({ onDataUpload, updateProgress }: DataUploadProps) => {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [parsedData, setParsedData] = useState<any>(null);
  const [iotDevices, setIotDevices] = useState<any[]>([]);
  const [isConnectingLive, setIsConnectingLive] = useState(false);

  // Fetch live IoT devices on component mount
  useEffect(() => {
    fetchIoTDevices();
  }, []);

  const fetchIoTDevices = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/devices');
      if (response.ok) {
        const data = await response.json();
        setIotDevices(data.devices || []);
      }
    } catch (error) {
      console.error('Failed to fetch IoT devices:', error);
    }
  };

  const connectToLiveData = async () => {
    setIsConnectingLive(true);
    updateProgress(0);
    
    try {
      // Fetch current sensor readings
      updateProgress(30);
      const response = await fetch('http://localhost:5001/api/iot/sensors/readings');
      if (!response.ok) {
        throw new Error('Failed to connect to IoT system');
      }
      
      const data = await response.json();
      updateProgress(70);
      
      // Format data for pipeline processing based on actual backend response
      const formattedData = {
        headers: ['timestamp', 'device_id', 'sensor_type', 'zone', 'location', 'value', 'unit', 'energy_consumption', 'safety_level', 'status'],
        rows: data.readings.map((reading: any) => ({
          timestamp: reading.timestamp,
          device_id: reading.device_id,
          sensor_type: reading.sensor_type,
          zone: reading.zone,
          location: reading.location,
          value: reading.value,
          unit: reading.unit,
          energy_consumption: reading.energy_consumption,
          safety_level: reading.safety_level,
          status: reading.status
        })),
        totalRows: data.readings.length,
        totalColumns: 10,
        dataType: 'live_iot_stream',
        size: data.readings.length * 10 * 8, // Estimate size in bytes
        filename: 'live_iot_data.json'
      };
      
      setParsedData(formattedData);
      onDataUpload(formattedData);
      updateProgress(100);
      
      toast.success(`✅ Connected to live IoT system! Loaded ${data.readings.length} sensor readings`);
      
    } catch (error) {
      console.error('Live data connection error:', error);
      toast.error(`❌ Failed to connect to live IoT data: ${error}`);
    } finally {
      setIsConnectingLive(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploadedFiles(acceptedFiles);
    setIsUploading(true);
    setUploadProgress(0);
    updateProgress(0);

    try {
      const file = acceptedFiles[0];
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = Math.min(prev + 10, 90);
          updateProgress(newProgress);
          return newProgress;
        });
      }, 200);

      // Parse CSV file
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1)
        .filter(line => line.trim())
        .map(line => {
          const values = line.split(',').map(v => v.trim());
          const row: any = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          return row;
        });

      clearInterval(progressInterval);
      setUploadProgress(100);
      updateProgress(100);

      // Call backend API to upload and process the file
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:5001/api/ingest/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      setParsedData(data);
      toast.success(`Successfully uploaded ${file.name} - Got ID: ${data.id}`);
      
    } catch (error) {
      toast.error("Failed to parse file. Please ensure it's a valid CSV.");
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  }, [updateProgress]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    maxFiles: 1
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    setParsedData(null);
    setUploadProgress(0);
    updateProgress(0);
  };

  const handleContinue = () => {
    if (parsedData) {
      onDataUpload(parsedData);
    }
  };

  const sampleDatasets = [
    {
      name: "Factory Energy Consumption",
      description: "Historical energy consumption data from 95 IoT devices across factory zones",
      filename: "energy_consumption.csv",
      rows: 8640,
      columns: 8,
      icon: Zap
    },
    {
      name: "Sensor Readings Archive",
      description: "Temperature, current, pressure, and vibration sensor data from industrial equipment",
      filename: "sensor_readings.csv", 
      rows: 15000,
      columns: 12,
      icon: Thermometer
    },
    {
      name: "Device Performance Metrics",
      description: "Performance and efficiency metrics from motors, conveyors, and HVAC systems",
      filename: "device_metrics.csv",
      rows: 5000,
      columns: 10,
      icon: Gauge
    }
  ];

  const loadSampleData = async (sample: any) => {
    setIsUploading(true);
    updateProgress(0);

    try {
      // Simulate loading progress
      updateProgress(20);
      
      // Call real backend API directly
      const response = await fetch(`http://localhost:5001/api/ingest/sample/${sample.filename}`);
      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }
      const data = await response.json();
      
      updateProgress(60);
      
      // Process and set data
      setParsedData(data);
      onDataUpload(data);
      
      updateProgress(100);
      toast.success(`✅ Loaded sample dataset: ${sample.name} (${data.totalRows} rows)`);
      
    } catch (error) {
      console.error('Sample data loading error:', error);
      toast.error(`❌ Failed to load sample data: ${error}`);
    } finally {
      setIsUploading(false);
    }
  };

  const generateMockData = (sample: any) => {
    const headers = sample.name === "Customer Purchase Data" 
      ? ["customer_id", "age", "gender", "annual_income", "spending_score", "purchase_amount", "category", "city"]
      : sample.name === "Sales Analytics"
      ? ["date", "product_id", "category", "sales_amount", "quantity", "region", "salesperson", "discount", "profit", "customer_type", "payment_method", "shipping_cost"]
      : ["timestamp", "sensor_id", "temperature", "humidity", "pressure", "vibration"];

    const rows = Array.from({ length: Math.min(sample.rows, 100) }, (_, i) => {
      const row: any = {};
      headers.forEach(header => {
        if (header.includes('id')) row[header] = i + 1;
        else if (header === 'age') row[header] = Math.floor(Math.random() * 50) + 20;
        else if (header === 'gender') row[header] = Math.random() > 0.5 ? 'Male' : 'Female';
        else if (header.includes('amount') || header.includes('income') || header.includes('score')) {
          row[header] = Math.floor(Math.random() * 10000) + 1000;
        }
        else if (header === 'category') {
          row[header] = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports'][Math.floor(Math.random() * 5)];
        }
        else if (header === 'city') {
          row[header] = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][Math.floor(Math.random() * 5)];
        }
        else if (header === 'date' || header === 'timestamp') {
          row[header] = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        }
        else {
          row[header] = Math.random() * 100;
        }
      });
      return row;
    });

    return {
      filename: sample.filename,
      size: sample.rows * sample.columns * 10,
      headers,
      rows,
      totalRows: sample.rows,
      columns: sample.columns
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">IoT Energy Data Source</h2>
        <p className="text-muted-foreground">
          Connect to live IoT sensors, upload historical data, or use sample datasets
        </p>
      </div>

      <Tabs defaultValue="live" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="live" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Live IoT Data
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload File
          </TabsTrigger>
          <TabsTrigger value="sample" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Sample Data
          </TabsTrigger>
        </TabsList>

        {/* Live IoT Data Tab */}
        <TabsContent value="live" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Connect to Live IoT System
              </CardTitle>
              <CardDescription>
                Connect to real-time sensor data from {iotDevices.length} active IoT devices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {iotDevices.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                    <div className="text-2xl font-bold text-green-500">{iotDevices.length}</div>
                    <div className="text-sm text-muted-foreground">Active Devices</div>
                  </div>
                  <div className="text-center p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <div className="text-2xl font-bold text-blue-500">5</div>
                    <div className="text-sm text-muted-foreground">Factory Zones</div>
                  </div>
                  <div className="text-center p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                    <div className="text-2xl font-bold text-yellow-500">250+</div>
                    <div className="text-sm text-muted-foreground">kW Total</div>
                  </div>
                  <div className="text-center p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                    <div className="text-2xl font-bold text-purple-500">2s</div>
                    <div className="text-sm text-muted-foreground">Update Rate</div>
                  </div>
                </div>
              )}
              
              <Button 
                onClick={connectToLiveData} 
                disabled={isConnectingLive}
                className="w-full"
                size="lg"
              >
                {isConnectingLive ? (
                  <>
                    <Activity className="w-4 h-4 mr-2 animate-spin" />
                    Connecting to IoT System...
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4 mr-2" />
                    Connect to Live Data Stream
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* File Upload Tab */}
        <TabsContent value="upload" className="space-y-4">
          <Card className="border-dashed border-2">
            <CardContent className="p-8">
              <div
                {...getRootProps()}
                className={`text-center cursor-pointer transition-colors ${
                  isDragActive ? 'bg-primary/10' : 'hover:bg-muted/50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">
                  {isDragActive ? 'Drop your file here' : 'Upload Historical Sensor Data'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  Supports CSV, XLS, and XLSX files with IoT sensor readings
                </p>
                <Button variant="outline">Browse Files</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sample Data Tab */}
        <TabsContent value="sample" className="space-y-4">
          <div className="grid gap-4">
            {sampleDatasets.map((sample, index) => {
              const IconComponent = sample.icon;
              return (
                <Card key={index} className="cursor-pointer hover:bg-muted/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <IconComponent className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{sample.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {sample.description}
                          </p>
                          <div className="flex gap-4 text-xs text-muted-foreground">
                            <span>{sample.rows.toLocaleString()} rows</span>
                            <span>{sample.columns} columns</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        onClick={() => loadSampleData(sample)}
                        disabled={isUploading}
                        variant="outline"
                      >
                        Load Dataset
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Progress */}
      {isUploading && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5" />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Uploading and parsing...</span>
                  <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && !isUploading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Uploaded Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            {uploadedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5" />
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Data Preview */}
      {parsedData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Dataset Preview
            </CardTitle>
            <CardDescription>
              {parsedData.totalRows} rows × {parsedData.columns} columns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-primary">{parsedData.totalRows}</div>
                <div className="text-sm text-muted-foreground">Total Rows</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-accent">{parsedData.columns}</div>
                <div className="text-sm text-muted-foreground">Columns</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-secondary">
                  {(parsedData.size / 1024 / 1024).toFixed(1)}MB
                </div>
                <div className="text-sm text-muted-foreground">File Size</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-green-500">CSV</div>
                <div className="text-sm text-muted-foreground">Format</div>
              </div>
            </div>

            <div className="flex justify-center">
              <Button onClick={handleContinue} className="px-8">
                Continue to Data Preview
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
};

export default DataUpload;
