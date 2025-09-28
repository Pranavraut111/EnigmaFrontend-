import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Settings, 
  Trash2, 
  Copy, 
  Calendar, 
  Scale,
  Shuffle,
  Target,
  CheckCircle,
  AlertTriangle,
  Download
} from "lucide-react";
import { toast } from "sonner";

interface DataPreprocessingProps {
  data: any;
  onDataProcessed: (processedData: any) => void;
  onNext: () => void;
  updateProgress: (progress: number) => void;
}

const DataPreprocessing = ({ data, onDataProcessed, onNext, updateProgress }: DataPreprocessingProps) => {
  const [selectedOperations, setSelectedOperations] = useState<string[]>([]);
  const [targetColumn, setTargetColumn] = useState<string | undefined>(undefined);
  const [columnsToExport, setColumnsToExport] = useState<string[]>(data.headers);
  const [rowsToExport, setRowsToExport] = useState("all");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedData, setProcessedData] = useState<any>(null);
  const [processingProgress, setProcessingProgress] = useState(0);

  const cleaningOptions = [
    {
      id: "remove_nulls",
      label: "Remove Null Values",
      description: "Remove rows with missing or null values",
      icon: Trash2,
      impact: "May reduce dataset size"
    },
    {
      id: "remove_duplicates", 
      label: "Remove Duplicates",
      description: "Remove duplicate rows based on all columns",
      icon: Copy,
      impact: "Improves data quality"
    },
    {
      id: "convert_datetime",
      label: "Convert Date Columns to DateTime",
      description: "Automatically detect and convert date columns",
      icon: Calendar,
      impact: "Enables time-series analysis"
    },
    {
      id: "scale_numeric",
      label: "Scale Numeric Columns", 
      description: "Normalize numeric columns to 0-1 range",
      icon: Scale,
      impact: "Improves ML model performance"
    },
    {
      id: "normalize_numeric",
      label: "Normalize Numeric Columns",
      description: "Standardize numeric columns (mean=0, std=1)",
      icon: Shuffle,
      impact: "Centers data distribution"
    },
    {
      id: "handle_outliers",
      label: "Handle Outliers",
      description: "Remove or cap extreme values using IQR method",
      icon: AlertTriangle,
      impact: "Reduces noise in data"
    }
  ];

  const handleOperationToggle = (operationId: string) => {
    setSelectedOperations(prev => 
      prev.includes(operationId)
        ? prev.filter(id => id !== operationId)
        : [...prev, operationId]
    );
  };

  const handleColumnToggle = (column: string) => {
    setColumnsToExport(prev =>
      prev.includes(column)
        ? prev.filter(col => col !== column)
        : [...prev, column]
    );
  };

  const processData = async () => {
    setIsProcessing(true);
    setProcessingProgress(0);
    updateProgress(0);

    try {
      // Call REAL backend for processing
      toast.info("🚀 Sending your data to backend for REAL processing...");
      
      // Debug: Log the data object and data.id
      console.log('🔍 Debug - data object:', data);
      console.log('🔍 Debug - data.id:', data.id);
      
      if (!data.id) {
        throw new Error('No data ID found. Please upload data first.');
      }

      const response = await fetch('http://localhost:5001/api/process/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data_id: data.id,
          operations: selectedOperations
        })
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`);
      }

      const backendResult = await response.json();
      updateProgress(50);

      // Backend processed ALL data - we just limit display for performance
      const steps = [
        "✅ Backend processed ALL your data...",
        "📊 Applying display filters...", 
        "🎯 Preparing results...",
        "📋 Generating summary...",
        "🎉 Complete!"
      ];

      let processed = { ...data };
      let processedRows = [...data.rows];

      for (let i = 0; i < steps.length; i++) {
        toast.info(steps[i]);
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const progress = ((i + 1) / steps.length) * 100;
        setProcessingProgress(progress);
        updateProgress(progress);

        // Apply actual processing based on selected operations
        if (i === 1) { // Apply cleaning operations
          if (selectedOperations.includes("remove_nulls")) {
            processedRows = processedRows.filter(row => 
              Object.values(row).every(val => val !== "" && val != null)
            );
          }

          if (selectedOperations.includes("remove_duplicates")) {
            const seen = new Set();
            processedRows = processedRows.filter(row => {
              const key = JSON.stringify(row);
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            });
          }

          if (selectedOperations.includes("scale_numeric")) {
            const numericColumns = data.headers.filter((col: string) => {
              const values = processedRows.map(row => row[col]).filter(val => !isNaN(Number(val)));
              return values.length > processedRows.length * 0.8;
            });

            numericColumns.forEach((col: string) => {
              const values = processedRows.map(row => Number(row[col])).filter(val => !isNaN(val));
              const min = Math.min(...values);
              const max = Math.max(...values);
              
              processedRows = processedRows.map(row => ({
                ...row,
                [col]: isNaN(Number(row[col])) ? row[col] : ((Number(row[col]) - min) / (max - min)).toFixed(4)
              }));
            });
          }

          if (selectedOperations.includes("normalize_numeric")) {
            const numericColumns = data.headers.filter((col: string) => {
              const values = processedRows.map(row => row[col]).filter(val => !isNaN(Number(val)));
              return values.length > processedRows.length * 0.8;
            });

            numericColumns.forEach((col: string) => {
              const values = processedRows.map(row => Number(row[col])).filter(val => !isNaN(val));
              const mean = values.reduce((a, b) => a + b, 0) / values.length;
              const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
              
              processedRows = processedRows.map(row => ({
                ...row,
                [col]: isNaN(Number(row[col])) ? row[col] : ((Number(row[col]) - mean) / std).toFixed(4)
              }));
            });
          }
        }

        if (i === 2) { // Filter columns
          processedRows = processedRows.map(row => {
            const filteredRow: any = {};
            columnsToExport.forEach(col => {
              filteredRow[col] = row[col];
            });
            return filteredRow;
          });
        }

        if (i === 3) { // Filter rows
          // NOTE: This is just for frontend display - backend processes ALL data
          if (rowsToExport !== "all") {
            const limit = parseInt(rowsToExport);
            // Only slice for display purposes, but keep full data for processing
            processedRows = processedRows.slice(0, limit);
          }
        }
      }

      // Use REAL backend results instead of fake frontend processing
      let displayRows = backendResult.rows || [];
      
      // Apply display filters (backend already processed ALL data)
      if (columnsToExport.length < backendResult.headers.length) {
        displayRows = displayRows.map((row: any) => {
          const filteredRow: any = {};
          columnsToExport.forEach(col => {
            filteredRow[col] = row[col];
          });
          return filteredRow;
        });
      }

      // Show ALL rows - no artificial limits!
      // User can choose how many rows to display via the dropdown
      if (rowsToExport !== "all") {
        const limit = parseInt(rowsToExport);
        displayRows = displayRows.slice(0, limit);
      }
      // If "all" is selected, show everything!

      processed = {
        id: backendResult.id,
        filename: backendResult.filename,
        rows: displayRows,
        headers: columnsToExport,
        columns: columnsToExport.length,
        totalRows: backendResult.totalRows, // REAL total from backend (50,000 rows)
        originalRows: data.totalRows,
        appliedOperations: backendResult.operations_applied,
        targetColumn: targetColumn === "none" ? undefined : targetColumn,
        processed_time: backendResult.processed_time
      };

      setProcessedData(processed);
      onDataProcessed(processed);
      toast.success(`✅ REAL backend processing complete! Backend processed ALL ${backendResult.totalRows} rows (displaying ${displayRows.length} for performance).`);

    } catch (error) {
      toast.error("Error during data processing");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadProcessedData = () => {
    if (!processedData) return;

    const csv = [
      processedData.headers.join(","),
      ...processedData.rows.map((row: any) => 
        processedData.headers.map((header: string) => row[header] || "").join(",")
      )
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "preprocessed_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Data Preprocessing</h2>
        <p className="text-muted-foreground">
          Clean and prepare your data for analysis and modeling
        </p>
      </div>

      {/* Data Cleaning Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Data Cleaning Options
          </CardTitle>
          <CardDescription>
            Select the preprocessing operations to apply to your dataset
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {cleaningOptions.map((option) => {
              const IconComponent = option.icon;
              const isSelected = selectedOperations.includes(option.id);
              
              return (
                <div 
                  key={option.id}
                  className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                    isSelected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => handleOperationToggle(option.id)}
                >
                  <Checkbox 
                    checked={isSelected}
                    onCheckedChange={() => handleOperationToggle(option.id)}
                  />
                  <IconComponent className="w-5 h-5 mt-0.5 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{option.label}</div>
                    <div className="text-sm text-muted-foreground mb-1">{option.description}</div>
                    <Badge variant="outline" className="text-xs">
                      {option.impact}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Target Column Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Target Column Selection
          </CardTitle>
          <CardDescription>
            Select the target column for machine learning (optional)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={targetColumn || ""} onValueChange={(value) => setTargetColumn(value || undefined)}>
            <SelectTrigger>
              <SelectValue placeholder="Select target column for ML models" />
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
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export Options</CardTitle>
          <CardDescription>
            Choose which columns and rows to include in the processed dataset
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Column Selection */}
          <div>
            <h4 className="font-medium mb-3">Select columns to export:</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {data.headers.map((column: string) => (
                <div key={column} className="flex items-center space-x-2">
                  <Checkbox
                    id={column}
                    checked={columnsToExport.includes(column)}
                    onCheckedChange={() => handleColumnToggle(column)}
                  />
                  <label htmlFor={column} className="text-sm font-medium cursor-pointer">
                    {column}
                  </label>
                </div>
              ))}
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Selected: {columnsToExport.length} of {data.headers.length} columns
            </div>
          </div>

          {/* Row Selection */}
          <div>
            <h4 className="font-medium mb-3">Select rows to export:</h4>
            <Select value={rowsToExport} onValueChange={setRowsToExport}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select rows to export" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All rows ({data.totalRows})</SelectItem>
                <SelectItem value="1000">First 1,000 rows</SelectItem>
                <SelectItem value="5000">First 5,000 rows</SelectItem>
                <SelectItem value="10000">First 10,000 rows</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Processing Progress */}
      {isProcessing && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <h3 className="font-medium mb-2">Processing Data...</h3>
              <Progress value={processingProgress} className="h-3" />
              <div className="text-sm text-muted-foreground mt-2">
                {processingProgress.toFixed(0)}% complete
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processed Data Summary */}
      {processedData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Processing Complete
            </CardTitle>
            <CardDescription>
              Your data has been successfully preprocessed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-primary">{processedData.totalRows}</div>
                <div className="text-sm text-muted-foreground">Final Rows</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-accent">{processedData.columns}</div>
                <div className="text-sm text-muted-foreground">Final Columns</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-secondary">
                  {Math.round((processedData.totalRows / data.totalRows) * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Data Retained</div>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <div className="text-2xl font-bold text-green-500">
                  {processedData.appliedOperations.length}
                </div>
                <div className="text-sm text-muted-foreground">Operations Applied</div>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button variant="outline" onClick={downloadProcessedData}>
                <Download className="w-4 h-4 mr-2" />
                Download Processed Data
              </Button>
              <Button onClick={onNext}>
                Continue to Model Training
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      {!processedData && (
        <div className="flex justify-center gap-4">
          <Button 
            onClick={processData}
            disabled={selectedOperations.length === 0 || isProcessing}
            size="lg"
          >
            {isProcessing ? "Processing..." : "Start Data Processing"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default DataPreprocessing;
