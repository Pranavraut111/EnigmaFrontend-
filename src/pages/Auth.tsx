import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Auth = () => {
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    // TODO: integrate real auth. For now, go to pipeline on submit
    navigate("/pipeline");
  };

  const handleSignup = (e: FormEvent) => {
    e.preventDefault();
    // TODO: integrate real signup. For now, go to pipeline on submit
    navigate("/pipeline");
  };

  return (
    <div className="min-h-screen galaxy-background flex items-center justify-center p-4 relative">
      {/* Floating cosmic elements to keep the theme consistent */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-cosmic-pulse opacity-70"></div>
        <div className="absolute top-40 right-20 w-1 h-1 bg-secondary rounded-full animate-cosmic-pulse opacity-60" style={{ animationDelay: "1s" }}></div>
        <div className="absolute bottom-20 left-1/4 w-3 h-3 bg-accent rounded-full animate-cosmic-pulse opacity-50" style={{ animationDelay: "2s" }}></div>
        <div className="absolute top-1/3 right-10 w-1 h-1 bg-primary rounded-full animate-cosmic-pulse opacity-80" style={{ animationDelay: "0.5s" }}></div>
      </div>

      <Card className="cosmic-card w-full max-w-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-extrabold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">Welcome to ENIGMA</CardTitle>
          <CardDescription>Authenticate to launch your mission</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signup" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>
            <TabsContent value="login" className="mt-6">
              <form className="space-y-4" onSubmit={handleLogin}>
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input id="login-email" type="email" placeholder="you@cosmos.io" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input id="login-password" type="password" placeholder="••••••••" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                </div>
                <Button type="submit" variant="cosmic" size="cosmic" className="w-full">Enter Galaxy</Button>
              </form>
            </TabsContent>
            <TabsContent value="signup" className="mt-6">
              <form className="space-y-4" onSubmit={handleSignup}>
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Name</Label>
                  <Input id="signup-name" type="text" placeholder="Captain Jane" value={signupName} onChange={(e) => setSignupName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input id="signup-email" type="email" placeholder="you@cosmos.io" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input id="signup-password" type="password" placeholder="Create a strong key" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} required />
                </div>
                <Button type="submit" variant="nebula" size="cosmic" className="w-full">Create Account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
