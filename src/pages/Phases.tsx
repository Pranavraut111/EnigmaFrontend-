import { useState, type ReactNode, type ChangeEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { CloudUpload, Settings, Sparkles, HardDrive } from "lucide-react";

// Note: Progress component expected at '@/components/ui/progress'.
// If not present, we can replace with a simple styled div.

const PhaseCard = ({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children?: ReactNode;
}) => (
  <Card className="cosmic-card hover:shadow-xl transition-all duration-300 hover:scale-[1.01]">
    <CardHeader>
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-gradient-to-br from-primary/20 to-accent/20 text-primary">
          {icon}
        </div>
        <div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

const Phases = () => {
  const [fileName, setFileName] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      // Simulate progress for demo
      setProgress(10);
      setTimeout(() => setProgress(40), 400);
      setTimeout(() => setProgress(70), 900);
      setTimeout(() => setProgress(100), 1500);
    }
  };

  return (
    <div className="min-h-screen galaxy-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 nebula-glow">
          <h1 className="text-4xl md:text-6xl font-extrabold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            Mission Control
          </h1>
          <p className="text-muted-foreground mt-2">
            Navigate the 4 cosmic phases of your data journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ingestion */}
          <PhaseCard
            title="Ingestion"
            description="Upload your CSV to begin the journey"
            icon={<CloudUpload className="h-6 w-6" />}
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="csv">CSV File</Label>
                <div className="flex items-center gap-2">
                  <Input id="csv" type="file" accept=".csv" onChange={onFileChange} />
                </div>
                {fileName && (
                  <p className="text-xs text-muted-foreground">Selected: {fileName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Upload Progress</Label>
                {Progress ? (
                  <Progress value={progress} className="h-2" />
                ) : (
                  <div className="w-full h-2 bg-muted rounded" />
                )}
              </div>
              <Button variant="cosmic" disabled={!fileName || progress < 100}>
                Start Processing
              </Button>
            </div>
          </PhaseCard>

          {/* Processing */}
          <PhaseCard
            title="Processing"
            description="Cleanse and prepare your data"
            icon={<Settings className="h-6 w-6" />}
          >
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Configure transformations, filters, and validation rules. Coming soon.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="nebula">Validate</Button>
                <Button variant="nebula">Clean</Button>
                <Button variant="nebula">Normalize</Button>
              </div>
            </div>
          </PhaseCard>

          {/* Transformed */}
          <PhaseCard
            title="Transformed"
            description="Preview the transformed result"
            icon={<Sparkles className="h-6 w-6" />}
          >
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                A preview of transformed data will appear here once processing is complete.
              </p>
              <div className="h-24 rounded-md border border-border/50 bg-card/40 flex items-center justify-center text-muted-foreground">
                Preview Grid (placeholder)
              </div>
            </div>
          </PhaseCard>

          {/* Storage */}
          <PhaseCard
            title="Storage"
            description="Save to your destination of choice"
            icon={<HardDrive className="h-6 w-6" />}
          >
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Choose a storage target and finalize your mission.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="cosmic">Download CSV</Button>
                <Button variant="cosmic">Export to DB</Button>
              </div>
            </div>
          </PhaseCard>
        </div>
      </div>

      {/* Floating cosmic elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-cosmic-pulse opacity-70"></div>
        <div className="absolute top-40 right-20 w-1 h-1 bg-secondary rounded-full animate-cosmic-pulse opacity-60" style={{ animationDelay: "1s" }}></div>
        <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-accent rounded-full animate-cosmic-pulse opacity-50" style={{ animationDelay: "2s" }}></div>
        <div className="absolute top-1/3 right-10 w-1 h-1 bg-primary rounded-full animate-cosmic-pulse opacity-80" style={{ animationDelay: "0.5s" }}></div>
      </div>
    </div>
  );
};

export default Phases;
