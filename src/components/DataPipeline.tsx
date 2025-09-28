import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Database, 
  Settings, 
  BarChart3, 
  Download, 
  FileText,
  Zap,
  Brain,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";

import {
  IoTDataCenter,
  DataPreview,
  DataPreprocessing,
  ModelTraining,
  KafkaStreamPreview,
  MessageProcessing
} from "./pipeline";
import AnalyticsDashboard from "./dashboard/AnalyticsDashboard";
import RealTimeAnalytics from "./dashboard/RealTimeAnalytics";
import VoiceAIAssistant from "./ai/VoiceAIAssistant";

export interface PipelineStep {
  id: string;
  title: string;
  description: string;
  icon: any;
  status: 'pending' | 'active' | 'completed' | 'error';
  progress: number;
}

const DataPipeline = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedData, setUploadedData] = useState<any>(null);
  const [processedData, setProcessedData] = useState<any>(null);
  const [modelResults, setModelResults] = useState<any>(null);

  const [steps, setSteps] = useState<PipelineStep[]>([
    {
      id: 'stream',
      title: 'Data Center Stream',
      description: 'Connect to live IoT data center with Kafka streaming',
      icon: Zap,
      status: 'active',
      progress: 0
    },
    {
      id: 'preview',
      title: 'Kafka Stream Preview',
      description: 'Real-time data streaming through Kafka pipeline',
      icon: Database,
      status: 'pending',
      progress: 0
    },
    {
      id: 'preprocess',
      title: 'Transformation and Loading',
      description: 'Real-time data transformation and loading with validation',
      icon: Brain,
      status: 'pending',
      progress: 0
    },
    {
      id: 'visualize',
      title: 'Real-Time Analytics',
      description: 'Live database analytics with real-time visualizations',
      icon: BarChart3,
      status: 'pending',
      progress: 0
    },
    {
      id: 'ai_assistant',
      title: 'Voice AI Assistant',
      description: 'ML-powered voice assistant for device optimization insights',
      icon: Brain,
      status: 'pending',
      progress: 0
    }
  ]);

  const updateStepStatus = useCallback((stepId: string, status: PipelineStep['status'], progress: number = 0) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, status, progress }
        : step
    ));
  }, []);

  const moveToNextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      
      // Update current step to completed
      updateStepStatus(steps[currentStep].id, 'completed', 100);
      
      // Update next step to active
      updateStepStatus(steps[nextStep].id, 'active', 0);
    }
  }, [currentStep, steps, updateStepStatus]);

  const handleDataStream = (data: any) => {
    setUploadedData(data);
    updateStepStatus('stream', 'completed', 100);
    moveToNextStep();
  };

  const handleDataProcessing = (data: any) => {
    setProcessedData(data);
    updateStepStatus('preprocess', 'completed', 100);
  };

  const handleModelTraining = (results: any) => {
    setModelResults(results);
    updateStepStatus('model', 'completed', 100);
  };

  const getStatusIcon = (status: PipelineStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'active':
        return <Loader2 className="w-5 h-5 text-primary animate-spin" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: PipelineStep['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'active':
        return 'bg-primary/20 text-primary border-primary/30';
      case 'error':
        return 'bg-red-500/20 text-red-500 border-red-500/30';
      default:
        return 'bg-muted/50 text-muted-foreground border-border/30';
    }
  };

  return (
    <div className="min-h-screen galaxy-background p-6">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="nebula-glow mb-6">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-cosmic-float">
              🏢 IoT Data Center Monitoring Pipeline
            </h1>
          </div>
          <p className="text-lg text-muted-foreground animate-cosmic-float" style={{ animationDelay: "0.3s" }}>
            Real-time streaming from 145+ data center servers with Kafka processing
          </p>
        </div>

        {/* Pipeline Steps Overview */}
        <Card className="cosmic-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Pipeline Progress
            </CardTitle>
            <CardDescription>
              Track your IoT energy data processing and optimization journey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {steps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <div 
                    key={step.id}
                    className={`relative p-4 rounded-lg border transition-all cursor-pointer ${
                      index === currentStep 
                        ? 'border-primary bg-primary/10' 
                        : step.status === 'completed'
                        ? 'border-green-500/30 bg-green-500/10'
                        : 'border-border bg-muted/20'
                    }`}
                    onClick={() => {
                      if (step.status === 'completed' || index <= currentStep) {
                        setCurrentStep(index);
                      }
                    }}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                        step.status === 'completed' 
                          ? 'bg-green-500/20' 
                          : step.status === 'active'
                          ? 'bg-primary/20'
                          : 'bg-muted/50'
                      }`}>
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="font-medium text-sm mb-1">{step.title}</h3>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(step.status)}
                        <Badge variant="outline" className={`text-xs ${getStatusColor(step.status)}`}>
                          {step.status}
                        </Badge>
                      </div>
                      {step.progress > 0 && (
                        <Progress value={step.progress} className="w-full mt-2 h-1" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Pipeline Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="cosmic-card sticky top-6 bg-gradient-to-b from-slate-900/90 to-slate-800/90 border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-lg bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Pipeline Steps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {steps.map((step, index) => (
                  <Button
                    key={step.id}
                    variant={index === currentStep ? "default" : "ghost"}
                    className={`w-full justify-start transition-all duration-300 ${
                      index === currentStep 
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-500/25' 
                        : 'hover:bg-slate-700/50 hover:text-purple-300'
                    }`}
                    onClick={() => {
                      if (step.status === 'completed' || index <= currentStep) {
                        setCurrentStep(index);
                      }
                    }}
                    disabled={step.status === 'pending' && index > currentStep}
                  >
                    <step.icon className="w-4 h-4 mr-2" />
                    {step.title}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <Card className="cosmic-card">
              <CardContent className="p-6">
                {currentStep === 0 && (
                  <IoTDataCenter 
                    onDataStream={handleDataStream}
                    updateProgress={(progress) => updateStepStatus('stream', 'active', progress)}
                  />
                )}
                
                {currentStep === 1 && (
                  <KafkaStreamPreview 
                    data={uploadedData}
                    onNext={moveToNextStep}
                  />
                )}
                
                {currentStep === 2 && (
                  <MessageProcessing 
                    data={uploadedData}
                    onNext={moveToNextStep}
                    updateProgress={(progress) => updateStepStatus('preprocess', 'active', progress)}
                  />
                )}
                
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <RealTimeAnalytics />
                    
                    {/* Next Step Button */}
                    <div className="flex justify-center">
                      <Button
                        onClick={() => setCurrentStep(4)}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8 py-4 text-lg shadow-lg shadow-purple-500/25"
                      >
                        <Brain className="h-6 w-6 mr-3" />
                        Continue to Voice AI Assistant
                      </Button>
                    </div>
                  </div>
                )}
                
                {currentStep === 4 && (
                  <VoiceAIAssistant />
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Floating cosmic elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-cosmic-pulse opacity-70"></div>
          <div className="absolute top-40 right-20 w-1 h-1 bg-secondary rounded-full animate-cosmic-pulse opacity-60" style={{ animationDelay: "1s" }}></div>
          <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-accent rounded-full animate-cosmic-pulse opacity-50" style={{ animationDelay: "2s" }}></div>
        </div>
      </div>
    </div>
  );
};

export default DataPipeline;
