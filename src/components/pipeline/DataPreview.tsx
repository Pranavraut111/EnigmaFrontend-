import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  FileText, 
  Search, 
  Filter,
  ArrowUpDown,
  Eye,
  BarChart3,
  Hash,
  Type,
  Calendar,
  Zap,
  Thermometer,
  Activity,
  AlertTriangle
} from "lucide-react";

interface DataPreviewProps {
  data: any;
  onNext: () => void;
}

const DataPreview = ({ data, onNext }: DataPreviewProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(data.headers);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Filter and sort data
  const filteredData = data.rows.filter((row: any) =>
    Object.values(row).some((value: any) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const sortedData = [...filteredData].sort((a: any, b: any) => {
    if (!sortColumn) return 0;
    
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedData = sortedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const totalPages = Math.ceil(sortedData.length / rowsPerPage);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getColumnType = (column: string) => {
    const sampleValues = data.rows.slice(0, 10).map((row: any) => row[column]);
    
    // Check if numeric
    const numericValues = sampleValues.filter((val: any) => !isNaN(Number(val)) && val !== "");
    if (numericValues.length > sampleValues.length * 0.8) {
      return "numeric";
    }
    
    // Check if date
    const dateValues = sampleValues.filter((val: any) => !isNaN(Date.parse(val)));
    if (dateValues.length > sampleValues.length * 0.8) {
      return "date";
    }
    
    return "text";
  };

  const getColumnIcon = (column: string, type: string) => {
    // Energy-specific column icons
    if (column.toLowerCase().includes('energy') || column.toLowerCase().includes('consumption') || column.toLowerCase().includes('power')) {
      return <Zap className="w-4 h-4 text-yellow-500" />;
    }
    if (column.toLowerCase().includes('temperature') || column.toLowerCase().includes('temp')) {
      return <Thermometer className="w-4 h-4 text-red-500" />;
    }
    if (column.toLowerCase().includes('current') || column.toLowerCase().includes('voltage') || column.toLowerCase().includes('vibration')) {
      return <Activity className="w-4 h-4 text-blue-500" />;
    }
    
    // Default icons based on type
    switch (type) {
      case "numeric":
        return <Hash className="w-4 h-4 text-blue-500" />;
      case "date":
        return <Calendar className="w-4 h-4 text-green-500" />;
      default:
        return <Type className="w-4 h-4 text-gray-500" />;
    }
  };

  const getColumnStats = (column: string) => {
    const values = data.rows.map((row: any) => row[column]).filter((val: any) => val !== "" && val != null);
    const type = getColumnType(column);
    
    if (type === "numeric") {
      const numValues = values.map(Number).filter(n => !isNaN(n));
      return {
        count: numValues.length,
        min: Math.min(...numValues).toFixed(2),
        max: Math.max(...numValues).toFixed(2),
        avg: (numValues.reduce((a, b) => a + b, 0) / numValues.length).toFixed(2)
      };
    } else {
      const uniqueValues = new Set(values);
      return {
        count: values.length,
        unique: uniqueValues.size,
        mostCommon: [...uniqueValues].slice(0, 3).join(", ")
      };
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Energy Data Preview</h2>
        <p className="text-muted-foreground">
          Explore IoT sensor data structure and energy consumption patterns
        </p>
      </div>

      {/* Dataset Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{data.totalRows}</div>
            <div className="text-sm text-muted-foreground">Total Rows</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-accent">{data.columns}</div>
            <div className="text-sm text-muted-foreground">Columns</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary">
              {Math.round((data.size / 1024 / 1024) * 100) / 100}MB
            </div>
            <div className="text-sm text-muted-foreground">File Size</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-500">
              {data.headers.filter((h: string) => getColumnType(h) === "numeric").length}
            </div>
            <div className="text-sm text-muted-foreground">Numeric Cols</div>
          </CardContent>
        </Card>
      </div>

      {/* Column Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Column Analysis
          </CardTitle>
          <CardDescription>
            Data types and basic statistics for each column
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {data.headers.map((column: string) => {
              const type = getColumnType(column);
              const stats = getColumnStats(column);
              
              return (
                <div key={column} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getColumnIcon(column, type)}
                    <div>
                      <div className="font-medium">{column}</div>
                      <div className="text-sm text-muted-foreground">
                        {type === "numeric" 
                          ? `Range: ${stats.min} - ${stats.max}, Avg: ${stats.avg}`
                          : `${stats.unique} unique values, Most common: ${stats.mostCommon}`
                        }
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize">
                    {type}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Data Sample
          </CardTitle>
          <CardDescription>
            First {Math.min(data.rows.length, 100)} rows of your dataset
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search and Filter Controls */}
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search data..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={sortColumn} onValueChange={setSortColumn}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by column" />
              </SelectTrigger>
              <SelectContent>
                {data.headers.map((header: string) => (
                  <SelectItem key={header} value={header}>
                    {header}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Data Table */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto max-h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    {selectedColumns.map((header) => (
                      <TableHead 
                        key={header} 
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleSort(header)}
                      >
                        <div className="flex items-center gap-2">
                          {header}
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((row: any, index: number) => (
                    <TableRow key={index}>
                      {selectedColumns.map((header) => (
                        <TableCell key={header} className="max-w-48 truncate">
                          {String(row[header] || "")}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
              {Math.min(currentPage * rowsPerPage, sortedData.length)} of{" "}
              {sortedData.length} rows
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Continue Button */}
      <div className="flex justify-center">
        <Button onClick={onNext} size="lg" className="px-8">
          Continue to Data Preprocessing
        </Button>
      </div>
    </div>
  );
};

export default DataPreview;
