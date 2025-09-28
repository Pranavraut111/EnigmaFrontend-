import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Settings, Zap, Database, ArrowRight, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();

  const steps = [
    {
      id: 1,
      title: "Input CSV Files",
      description: "Upload and validate your data files",
      icon: Upload,
      status: "active",
      color: "from-primary to-accent"
    },
    {
      id: 2,
      title: "Processing Data",
      description: "Analyze and clean your datasets",
      icon: Settings,
      status: "pending",
      color: "from-accent to-secondary"
    },
    {
      id: 3,
      title: "Transformation",
      description: "Apply rules and transformations",
      icon: Zap,
      status: "pending",
      color: "from-secondary to-primary"
    },
    {
      id: 4,
      title: "Storage",
      description: "Save processed data securely",
      icon: Database,
      status: "pending",
      color: "from-primary to-secondary"
    }
  ];

  return (
    <div className="min-h-screen galaxy-background p-6">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="nebula-glow mb-6">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-cosmic-float">
              ENIGMA COMMAND CENTER
            </h1>
          </div>
          <p className="text-xl text-muted-foreground animate-cosmic-float" style={{ animationDelay: "0.3s" }}>
            Navigate through the cosmic data transformation pipeline
          </p>
          
          <Button 
            variant="nebula" 
            onClick={() => navigate("/")}
            className="mt-4"
          >
            Return to Base
          </Button>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <Card 
                key={step.id} 
                className={`cosmic-card hover:scale-105 transition-transform duration-300 animate-cosmic-float ${
                  step.status === 'active' ? 'animate-cosmic-pulse' : ''
                }`}
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-br ${step.color} p-4 mb-4 shadow-lg`}>
                    <IconComponent className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-foreground">
                    {step.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {step.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    step.status === 'active' 
                      ? 'bg-primary/20 text-primary border border-primary/30' 
                      : 'bg-muted/50 text-muted-foreground border border-border/30'
                  }`}>
                    {step.status === 'active' ? 'Ready' : 'Awaiting'}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Workflow Arrows */}
        <div className="hidden lg:flex justify-center items-center mb-8 animate-cosmic-float" style={{ animationDelay: "1s" }}>
          <div className="flex items-center space-x-8">
            <ArrowRight className="text-primary w-8 h-8 animate-pulse" />
            <ArrowRight className="text-accent w-8 h-8 animate-pulse" style={{ animationDelay: "0.5s" }} />
            <ArrowRight className="text-secondary w-8 h-8 animate-pulse" style={{ animationDelay: "1s" }} />
          </div>
        </div>

        {/* Action Area */}
        <div className="cosmic-card p-8 text-center animate-cosmic-float" style={{ animationDelay: "1.2s" }}>
          <div className="nebula-glow mb-6">
            <FileText className="w-16 h-16 mx-auto text-primary mb-4" />
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to Begin Your Data Journey?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Start by uploading your CSV files and let ENIGMA guide you through 
              the cosmic transformation process. Each step is designed to ensure 
              your data reaches its full potential.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="cosmic" 
              size="cosmic"
              onClick={() => navigate("/pipeline")}
            >
              Launch Data Pipeline
            </Button>
            <Button variant="nebula" size="cosmic">
              View Documentation
            </Button>
          </div>
        </div>

        {/* Floating particles */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-32 left-20 w-2 h-2 bg-primary rounded-full animate-cosmic-pulse opacity-60"></div>
          <div className="absolute top-64 right-32 w-1 h-1 bg-accent rounded-full animate-cosmic-pulse opacity-70" style={{ animationDelay: "2s" }}></div>
          <div className="absolute bottom-40 left-1/3 w-3 h-3 bg-secondary rounded-full animate-cosmic-pulse opacity-50" style={{ animationDelay: "3s" }}></div>
          <div className="absolute top-1/2 right-16 w-1 h-1 bg-primary rounded-full animate-cosmic-pulse opacity-80" style={{ animationDelay: "1.5s" }}></div>
          <div className="absolute bottom-20 right-1/4 w-2 h-2 bg-accent rounded-full animate-cosmic-pulse opacity-40" style={{ animationDelay: "4s" }}></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;