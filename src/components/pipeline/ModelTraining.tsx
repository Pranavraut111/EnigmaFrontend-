import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Brain, 
  Zap, 
  BarChart3,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  Settings,
  Download
} from "lucide-react";
import { toast } from "sonner";

interface ModelTrainingProps {
  data: any;
  onModelTrained: (results: any) => void;
  onNext: () => void;
  updateProgress: (progress: number) => void;
}

const ModelTraining = ({ data, onModelTrained, onNext, updateProgress }: ModelTrainingProps) => {
  const [selectedModel, setSelectedModel] = useState<string | undefined>(undefined);
  const [targetColumn, setTargetColumn] = useState<string | undefined>(data.targetColumn || undefined);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [modelResults, setModelResults] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState("");

  const modelOptions = [
    {
      id: "random_forest",
      name: "Random Forest Classifier",
      description: "Ensemble method good for classification tasks",
      type: "classification",
      accuracy: "85-95%",
      speed: "Fast",
      interpretability: "High"
    },
    {
      id: "gradient_boosting",
      name: "Gradient Boosting Classifier", 
      description: "Powerful ensemble method with high accuracy",
      type: "classification",
      accuracy: "88-96%", 
      speed: "Medium",
      interpretability: "Medium"
    },
    {
      id: "logistic_regression",
      name: "Logistic Regression",
      description: "Simple and interpretable linear model",
      type: "classification",
      accuracy: "75-85%",
      speed: "Very Fast",
      interpretability: "Very High"
    },
    {
      id: "svm",
      name: "Support Vector Machine",
      description: "Effective for high-dimensional data",
      type: "classification", 
      accuracy: "80-90%",
      speed: "Medium",
      interpretability: "Low"
    },
    {
      id: "neural_network",
      name: "Neural Network (MLP)",
      description: "Deep learning model for complex patterns",
      type: "classification",
      accuracy: "85-95%",
      speed: "Slow", 
      interpretability: "Very Low"
    }
  ];

  const getNumericColumns = () => {
    return data.headers.filter((col: string) => {
      const sampleValues = data.rows.slice(0, 10).map((row: any) => row[col]);
      const numericValues = sampleValues.filter((val: any) => !isNaN(Number(val)) && val !== "");
      return numericValues.length > sampleValues.length * 0.8;
    });
  };

  const getCategoricalColumns = () => {
    return data.headers.filter((col: string) => !getNumericColumns().includes(col));
  };

  const trainModel = async () => {
    if (!selectedModel || !targetColumn || targetColumn === "none") {
      toast.error("Please select a model and target column");
      return;
    }

    setIsTraining(true);
    setTrainingProgress(0);
    updateProgress(0);

    try {
      const steps = [
        "Preparing training data...",
        "Splitting data into train/test sets...",
        "Training model...",
        "Evaluating model performance...",
        "Generating feature importance...",
        "Creating model summary..."
      ];

      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i]);
        toast.info(steps[i]);
        
        // Simulate training time
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const progress = ((i + 1) / steps.length) * 100;
        setTrainingProgress(progress);
        updateProgress(progress);
      }

      // Generate mock results
      const results = generateMockResults();
      setModelResults(results);
      onModelTrained(results);
      toast.success("Model training completed successfully!");

    } catch (error) {
      toast.error("Error during model training");
      console.error(error);
    } finally {
      setIsTraining(false);
      setCurrentStep("");
    }
  };

  const generateMockResults = () => {
    const numericCols = getNumericColumns();
    const selectedModelInfo = modelOptions.find(m => m.id === selectedModel);
    
    // Generate feature importance
    const featureImportance = data.headers
      .filter((col: string) => col !== targetColumn)
      .map((col: string) => ({
        feature: col,
        importance: Math.random() * 0.8 + 0.1, // Random importance between 0.1 and 0.9
        type: numericCols.includes(col) ? "numeric" : "categorical"
      }))
      .sort((a, b) => b.importance - a.importance);

    // Generate performance metrics
    const baseAccuracy = parseFloat(selectedModelInfo?.accuracy.split('-')[0] || "80") / 100;
    const accuracy = baseAccuracy + (Math.random() * 0.1 - 0.05); // Add some variance

    return {
      model: selectedModelInfo,
      targetColumn,
      trainingSize: Math.floor(data.totalRows * 0.8),
      testSize: Math.floor(data.totalRows * 0.2),
      featureImportance,
      metrics: {
        accuracy: (accuracy * 100).toFixed(2),
        precision: ((accuracy + Math.random() * 0.05) * 100).toFixed(2),
        recall: ((accuracy - Math.random() * 0.03) * 100).toFixed(2),
        f1Score: ((accuracy + Math.random() * 0.02) * 100).toFixed(2)
      },
      confusionMatrix: generateMockConfusionMatrix(),
      trainingTime: (Math.random() * 30 + 10).toFixed(1) + "s",
      crossValidationScore: ((accuracy + Math.random() * 0.03) * 100).toFixed(2)
    };
  };

  const generateMockConfusionMatrix = () => {
    // Generate a simple 2x2 confusion matrix for binary classification
    const total = 100;
    const truePositive = Math.floor(Math.random() * 30 + 35);
    const falseNegative = Math.floor(Math.random() * 10 + 5);
    const falsePositive = Math.floor(Math.random() * 10 + 5);
    const trueNegative = total - truePositive - falseNegative - falsePositive;

    return {
      truePositive,
      falsePositive,
      trueNegative,
      falseNegative
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Model Training & Evaluation</h2>
        <p className="text-muted-foreground">
          Train machine learning models on your preprocessed data
        </p>
      </div>

      {/* Target Column Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Target Column Selection
          </CardTitle>
          <CardDescription>
            Select the column you want to predict (target variable)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={targetColumn || ""} onValueChange={(value) => setTargetColumn(value || undefined)}>
            <SelectTrigger>
              <SelectValue placeholder="Select target column for prediction" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No target column</SelectItem>
              {data.headers.map((header: string) => (
                <SelectItem key={header} value={header}>
                  {header}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {targetColumn && targetColumn !== "none" && (
            <div className="mt-3 p-3 bg-muted/50 rounded-lg">
              <div className="text-sm">
                <strong>Target:</strong> {targetColumn}
              </div>
              <div className="text-sm text-muted-foreground">
                <strong>Features:</strong> {data.headers.filter((h: string) => h !== targetColumn).length} columns
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Model Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Model Selection
          </CardTitle>
          <CardDescription>
            Choose a machine learning algorithm for your task
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {modelOptions.map((model) => (
              <div
                key={model.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedModel === model.id 
                    ? 'border-primary bg-primary/5' 
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setSelectedModel(model.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{model.name}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{model.description}</p>
                    <div className="flex gap-2">
                      <Badge variant="outline">Accuracy: {model.accuracy}</Badge>
                      <Badge variant="outline">Speed: {model.speed}</Badge>
                      <Badge variant="outline">Interpretability: {model.interpretability}</Badge>
                    </div>
                  </div>
                  {selectedModel === model.id && (
                    <CheckCircle className="w-5 h-5 text-primary" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Training Data Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">{data.totalRows}</div>
              <div className="text-sm text-muted-foreground">Total Samples</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-accent">{getNumericColumns().length}</div>
              <div className="text-sm text-muted-foreground">Numeric Features</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-secondary">{getCategoricalColumns().length}</div>
              <div className="text-sm text-muted-foreground">Categorical Features</div>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-green-500">
                {Math.floor(data.totalRows * 0.8)}
              </div>
              <div className="text-sm text-muted-foreground">Training Samples</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Training Progress */}
      {isTraining && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <Brain className="w-12 h-12 mx-auto mb-4 text-primary animate-pulse" />
              <h3 className="font-medium mb-2">Training Model...</h3>
              <p className="text-sm text-muted-foreground mb-4">{currentStep}</p>
              <Progress value={trainingProgress} className="h-3" />
              <div className="text-sm text-muted-foreground mt-2">
                {trainingProgress.toFixed(0)}% complete
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Training Results */}
      {modelResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Training Complete!
            </CardTitle>
            <CardDescription>
              {modelResults.model.name} trained successfully on {modelResults.trainingSize} samples
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Performance Metrics */}
            <div>
              <h4 className="font-medium mb-3">Model Performance</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{modelResults.metrics.accuracy}%</div>
                  <div className="text-sm text-muted-foreground">Accuracy</div>
                </div>
                <div className="text-center p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{modelResults.metrics.precision}%</div>
                  <div className="text-sm text-muted-foreground">Precision</div>
                </div>
                <div className="text-center p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{modelResults.metrics.recall}%</div>
                  <div className="text-sm text-muted-foreground">Recall</div>
                </div>
                <div className="text-center p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{modelResults.metrics.f1Score}%</div>
                  <div className="text-sm text-muted-foreground">F1-Score</div>
                </div>
              </div>
            </div>

            {/* Feature Importance */}
            <div>
              <h4 className="font-medium mb-3">Feature Importance</h4>
              <div className="space-y-2">
                {modelResults.featureImportance.slice(0, 8).map((feature: any, index: number) => (
                  <div key={feature.feature} className="flex items-center gap-3">
                    <div className="w-24 text-sm font-medium truncate">{feature.feature}</div>
                    <div className="flex-1">
                      <Progress value={feature.importance * 100} className="h-2" />
                    </div>
                    <div className="w-12 text-sm text-muted-foreground">
                      {(feature.importance * 100).toFixed(1)}%
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {feature.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Training Summary */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
              <div>
                <div className="text-sm text-muted-foreground">Training Time</div>
                <div className="font-medium">{modelResults.trainingTime}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Cross-Validation</div>
                <div className="font-medium">{modelResults.crossValidationScore}%</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Test Samples</div>
                <div className="font-medium">{modelResults.testSize}</div>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export Model
              </Button>
              <Button onClick={onNext}>
                Continue to Visualization
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      {!modelResults && (
        <div className="flex justify-center">
          <Button 
            onClick={trainModel}
            disabled={!selectedModel || !targetColumn || targetColumn === "none" || isTraining}
            size="lg"
            className="px-8"
          >
            <Zap className="w-4 h-4 mr-2" />
            {isTraining ? "Training Model..." : "Start Training"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ModelTraining;
