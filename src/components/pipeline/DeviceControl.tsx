import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Power, Zap, AlertTriangle, CheckCircle, 
  Settings, Activity, Database, Thermometer 
} from 'lucide-react';
import { toast } from 'sonner';

interface Device {
  device_id: string;
  device_type: string;
  zone: string;
  is_active: boolean;
  power_consumption: number;
  temperature: number;
  status: string;
  control_mode: 'auto' | 'manual' | 'emergency_stop';
}

interface ControlAction {
  device_id: string;
  action: 'turn_on' | 'turn_off' | 'set_eco_mode' | 'emergency_stop';
  timestamp: string;
  energy_impact: number;
}

const DeviceControl: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [controlActions, setControlActions] = useState<ControlAction[]>([]);
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);
  const [totalEnergySaved, setTotalEnergySaved] = useState(0);

  const zones = ['ALL', 'RACK_A', 'RACK_B', 'RACK_C', 'INFRASTRUCTURE', 'EDGE_COMPUTING'];

  useEffect(() => {
    fetchDevices();
    const interval = setInterval(fetchDevices, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/iot/devices/summary');
      if (response.ok) {
        const data = await response.json();
        // Mock device data with control capabilities
        const mockDevices: Device[] = [
          {
            device_id: 'RA-WEB-001',
            device_type: 'WEB_SERVER',
            zone: 'RACK_A',
            is_active: true,
            power_consumption: 320,
            temperature: 68,
            status: 'NORMAL',
            control_mode: 'auto'
          },
          {
            device_id: 'RA-DB-002',
            device_type: 'DATABASE_SERVER',
            zone: 'RACK_A',
            is_active: true,
            power_consumption: 450,
            temperature: 72,
            status: 'WARNING',
            control_mode: 'auto'
          },
          {
            device_id: 'RB-APP-003',
            device_type: 'APPLICATION_SERVER',
            zone: 'RACK_B',
            is_active: false,
            power_consumption: 0,
            temperature: 45,
            status: 'OFFLINE',
            control_mode: 'manual'
          },
          {
            device_id: 'RC-CPU-004',
            device_type: 'COMPUTE_NODE',
            zone: 'RACK_C',
            is_active: true,
            power_consumption: 580,
            temperature: 78,
            status: 'CRITICAL',
            control_mode: 'auto'
          },
          {
            device_id: 'INF-PWR-005',
            device_type: 'POWER_DISTRIBUTION',
            zone: 'INFRASTRUCTURE',
            is_active: true,
            power_consumption: 200,
            temperature: 55,
            status: 'NORMAL',
            control_mode: 'auto'
          },
          {
            device_id: 'EDG-IOT-006',
            device_type: 'IOT_GATEWAY',
            zone: 'EDGE_COMPUTING',
            is_active: true,
            power_consumption: 120,
            temperature: 62,
            status: 'NORMAL',
            control_mode: 'auto'
          }
        ];
        setDevices(mockDevices);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const executeControlAction = async (deviceId: string, action: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Calculate energy impact
      const device = devices.find(d => d.device_id === deviceId);
      let energyImpact = 0;
      
      if (device) {
        switch (action) {
          case 'turn_off':
            energyImpact = device.power_consumption;
            break;
          case 'turn_on':
            energyImpact = -device.power_consumption;
            break;
          case 'set_eco_mode':
            energyImpact = device.power_consumption * 0.3; // 30% savings
            break;
          case 'emergency_stop':
            energyImpact = device.power_consumption;
            break;
        }
      }
      
      // Update device state
      setDevices(prev => prev.map(d => {
        if (d.device_id === deviceId) {
          return {
            ...d,
            is_active: action === 'turn_on',
            power_consumption: action === 'turn_off' ? 0 : 
                             action === 'set_eco_mode' ? d.power_consumption * 0.7 : d.power_consumption,
            control_mode: action === 'emergency_stop' ? 'emergency_stop' : 
                         action === 'turn_off' || action === 'turn_on' ? 'manual' : d.control_mode
          };
        }
        return d;
      }));
      
      // Log control action
      const newAction: ControlAction = {
        device_id: deviceId,
        action: action as any,
        timestamp: new Date().toISOString(),
        energy_impact: energyImpact
      };
      
      setControlActions(prev => [newAction, ...prev.slice(0, 9)]);
      setTotalEnergySaved(prev => prev + energyImpact);
      
      toast.success(`✅ ${action.replace('_', ' ')} executed on ${deviceId}`);
      
    } catch (error) {
      toast.error('❌ Control action failed');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CRITICAL': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'WARNING': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'NORMAL': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'OFFLINE': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  const filteredDevices = selectedZone === 'ALL' 
    ? devices 
    : devices.filter(d => d.zone === selectedZone);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Device Control Center</h2>
          <p className="text-gray-400">Remote control and energy management for IoT devices</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Total Energy Saved Today</p>
          <p className="text-2xl font-bold text-green-400">+{totalEnergySaved.toFixed(0)}W</p>
        </div>
      </div>

      {/* Energy Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 text-center">
            <Database className="h-6 w-6 text-blue-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">{devices.length}</div>
            <div className="text-xs text-gray-400">Total Devices</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-6 w-6 text-green-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">{devices.filter(d => d.is_active).length}</div>
            <div className="text-xs text-gray-400">Active Devices</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 text-center">
            <Zap className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">
              {devices.reduce((sum, d) => sum + d.power_consumption, 0).toFixed(0)}W
            </div>
            <div className="text-xs text-gray-400">Current Consumption</div>
          </CardContent>
        </Card>
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 text-center">
            <Activity className="h-6 w-6 text-purple-400 mx-auto mb-2" />
            <div className="text-xl font-bold text-white">{controlActions.length}</div>
            <div className="text-xs text-gray-400">Control Actions</div>
          </CardContent>
        </Card>
      </div>

      {/* Zone Filter */}
      <div className="flex space-x-2">
        {zones.map(zone => (
          <Button
            key={zone}
            variant={selectedZone === zone ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedZone(zone)}
            className={selectedZone === zone ? "bg-purple-600" : ""}
          >
            {zone}
          </Button>
        ))}
      </div>

      {/* Device Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device List */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Device Control Panel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredDevices.map((device) => (
                <Card key={device.device_id} className="bg-gray-700/50 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-white">{device.device_id}</h4>
                        <p className="text-sm text-gray-400">{device.device_type} • {device.zone}</p>
                      </div>
                      <Badge className={getStatusColor(device.status)}>
                        {device.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-gray-400">
                          <Zap className="h-4 w-4 inline mr-1" />
                          {device.power_consumption}W
                        </span>
                        <span className="text-gray-400">
                          <Thermometer className="h-4 w-4 inline mr-1" />
                          {device.temperature}°C
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-400">Active</span>
                        <Switch 
                          checked={device.is_active} 
                          onCheckedChange={(checked) => 
                            executeControlAction(device.device_id, checked ? 'turn_on' : 'turn_off')
                          }
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => executeControlAction(device.device_id, 'set_eco_mode')}
                        disabled={isLoading || !device.is_active}
                        className="text-xs"
                      >
                        ECO Mode
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => executeControlAction(device.device_id, 'emergency_stop')}
                        disabled={isLoading}
                        className="text-xs border-red-500 text-red-400 hover:bg-red-500/10"
                      >
                        Emergency Stop
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Control Actions Log */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Recent Control Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {controlActions.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No control actions yet</p>
                  <p className="text-sm">Use the controls to manage devices</p>
                </div>
              ) : (
                controlActions.map((action, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <div>
                      <p className="font-medium text-white">{action.device_id}</p>
                      <p className="text-sm text-gray-400">
                        {action.action.replace('_', ' ').toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(action.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${
                        action.energy_impact > 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {action.energy_impact > 0 ? '+' : ''}{action.energy_impact.toFixed(0)}W
                      </p>
                      <p className="text-xs text-gray-400">
                        {action.energy_impact > 0 ? 'Saved' : 'Used'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DeviceControl;
