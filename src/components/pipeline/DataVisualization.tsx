import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  PieChart, 
  LineChart, 
  Zap,
  TrendingUp,
  Eye,
  Download,
  Palette
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  ScatterChart as RechartsScatterChart,
  Scatter as RechartsScatter
} from "recharts";

interface DataVisualizationProps {
  data: any;
  modelResults?: any;
  onNext: () => void;
}

const DataVisualization = ({ data, modelResults, onNext }: DataVisualizationProps) => {
  const [selectedChart, setSelectedChart] = useState("bar");
  const [xAxis, setXAxis] = useState<string | undefined>(undefined);
  const [yAxis, setYAxis] = useState<string | undefined>(undefined);
  const [groupBy, setGroupBy] = useState<string | undefined>(undefined);

  const chartTypes = [
    {
      id: "bar",
      name: "Bar Chart",
      icon: BarChart3,
      description: "Compare categories or show distributions"
    },
    {
      id: "pie",
      name: "Pie Chart", 
      icon: PieChart,
      description: "Show proportions and percentages"
    },
    {
      id: "line",
      name: "Line Chart",
      icon: LineChart,
      description: "Show trends over time or continuous data"
    },
    {
      id: "scatter",
      name: "Scatter Plot",
      icon: Zap,
      description: "Explore relationships between two variables"
    }
  ];

  const colors = [
    "#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#00ff00", 
    "#0088fe", "#00c49f", "#ffbb28", "#ff8042", "#8dd1e1"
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

  const prepareChartData = (): any[] => {
    if (!xAxis) return [];

    let chartData: any[] = [];

    if (selectedChart === "bar" || selectedChart === "line") {
      if (getCategoricalColumns().includes(xAxis)) {
        const grouped = data.rows.reduce((acc: any, row: any) => {
          const key = row[xAxis] || "Unknown";
          if (!acc[key]) acc[key] = [];
          acc[key].push(row);
          return acc;
        }, {});

        chartData = Object.entries(grouped).map(([key, rows]: [string, any]) => {
          const item: any = { name: key, count: rows.length };
          
          if (yAxis && yAxis !== "auto" && getNumericColumns().includes(yAxis)) {
            const values = rows.map((r: any) => Number(r[yAxis])).filter((v: number) => !isNaN(v));
            item[yAxis] = values.reduce((a, b) => a + b, 0) / values.length;
          }
          
          return item;
        });
      } else if (getNumericColumns().includes(xAxis)) {
        const values = data.rows.map((row: any) => Number(row[xAxis])).filter((v: number) => !isNaN(v));
        const min = Math.min(...values);
        const max = Math.max(...values);
        const binCount = 10;
        const binSize = (max - min) / binCount;

        const bins = Array.from({ length: binCount }, (_, i) => ({
          name: `${(min + i * binSize).toFixed(1)}-${(min + (i + 1) * binSize).toFixed(1)}`,
          count: 0,
          min: min + i * binSize,
          max: min + (i + 1) * binSize
        }));

        values.forEach(value => {
          const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
          bins[binIndex].count++;
        });

        chartData = bins;
      }
    } else if (selectedChart === "pie") {
      if (getCategoricalColumns().includes(xAxis)) {
        const grouped = data.rows.reduce((acc: any, row: any) => {
          const key = row[xAxis] || "Unknown";
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});

        chartData = Object.entries(grouped).map(([key, value]) => ({
          name: key,
          value: value,
          percentage: ((value as number) / data.rows.length * 100).toFixed(1)
        }));
      }
    } else if (selectedChart === "scatter") {
      if (xAxis && yAxis && yAxis !== "auto" && getNumericColumns().includes(xAxis) && getNumericColumns().includes(yAxis)) {
        chartData = data.rows
          .filter((row: any) => !isNaN(Number(row[xAxis])) && !isNaN(Number(row[yAxis])))
          .map((row: any, index: number) => ({
            x: Number(row[xAxis]),
            y: Number(row[yAxis]),
            name: `Point ${index + 1}`
          }));
      }
    }

    return chartData.slice(0, 20); // Limit to 20 items for better visualization
  };

  const renderChart = () => {
    const chartData = prepareChartData();

    if (!chartData || chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-muted-foreground">
          <div className="text-center">
            <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Select axes to generate visualization</p>
          </div>
        </div>
      );
    }

    switch (selectedChart) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={yAxis && yAxis !== "auto" ? yAxis : "count"} fill={colors[0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <RechartsLineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={yAxis && yAxis !== "auto" ? yAxis : "count"} stroke={colors[0]} strokeWidth={2} />
            </RechartsLineChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => [value, 'Count']} />
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        );

      case "scatter":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <RechartsScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" type="number" />
              <YAxis dataKey="y" type="number" />
              <Tooltip />
              <RechartsScatter fill={colors[0]} />
            </RechartsScatterChart>
          </ResponsiveContainer>
        );

      default:
        return <div>Chart type not supported</div>;
    }
  };

  const generateInsights = () => {
    const insights: any[] = [];

    // Dataset overview
    const numericCols = getNumericColumns();
    const categoricalCols = getCategoricalColumns();
    
    insights.push({
      type: "info",
      title: "Dataset Composition",
      description: `Your dataset contains ${data.totalRows} rows with ${numericCols.length} numeric and ${categoricalCols.length} categorical columns.`
    });

    // Model performance insight
    if (modelResults) {
      insights.push({
        type: "success",
        title: "Model Performance",
        description: `Your ${modelResults.model?.name || 'model'} achieved ${modelResults.metrics?.accuracy || 'good'} performance. The most important features are: ${Object.keys(modelResults.feature_importance || {}).slice(0, 3).join(', ')}.`
      });
    }

    // Data quality insights
    const nullCount = data.rows.reduce((acc: number, row: any) => {
      return acc + Object.values(row).filter(val => val === "" || val == null).length;
    }, 0);
    
    if (nullCount > 0) {
      insights.push({
        type: "warning",
        title: "Data Quality",
        description: `Found ${nullCount} missing values across your dataset. Consider data cleaning for better results.`
      });
    }

    return insights;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Data Visualization & Insights</h2>
        <p className="text-muted-foreground">
          Explore your data through interactive charts and discover key insights
        </p>
      </div>

      {/* Chart Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Chart Configuration
          </CardTitle>
          <CardDescription>
            Choose your visualization type and configure the axes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Chart Type</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {chartTypes.map((chart) => (
                <button
                  key={chart.id}
                  onClick={() => setSelectedChart(chart.id)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedChart === chart.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <chart.icon className="w-5 h-5 mb-2" />
                  <div className="font-medium text-sm">{chart.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">X-Axis</label>
              <Select value={xAxis || ""} onValueChange={(value) => setXAxis(value || undefined)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select X-axis column" />
                </SelectTrigger>
                <SelectContent>
                  {data.headers.map((header: string) => (
                    <SelectItem key={header} value={header}>{header}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedChart !== "pie" && (
              <div>
                <label className="text-sm font-medium mb-2 block">Y-Axis</label>
                <Select value={yAxis || ""} onValueChange={(value) => setYAxis(value || undefined)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Y-axis column" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Count (Auto)</SelectItem>
                    {getNumericColumns().map((header: string) => (
                      <SelectItem key={header} value={header}>{header}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-2 block">Group By (Optional)</label>
              <Select value={groupBy || ""} onValueChange={(value) => setGroupBy(value || undefined)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select grouping column" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {getCategoricalColumns().map((header: string) => (
                    <SelectItem key={header} value={header}>{header}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart Display */}
      <Card>
        <CardHeader>
          <CardTitle>Visualization</CardTitle>
          <CardDescription>
            Interactive chart based on your selected configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Key Insights
          </CardTitle>
          <CardDescription>
            Automated insights from your data analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {generateInsights().map((insight, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  insight.type === "success"
                    ? "border-green-500 bg-green-50 dark:bg-green-950"
                    : insight.type === "warning"
                    ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950"
                    : "border-blue-500 bg-blue-50 dark:bg-blue-950"
                }`}
              >
                <h4 className="font-medium mb-1">{insight.title}</h4>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Continue Button */}
      <div className="flex justify-center">
        <Button onClick={onNext} size="lg" className="px-8">
          Continue to Export Results
        </Button>
      </div>
    </div>
  );
};

export default DataVisualization;
