import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();
  const [hasSpoken, setHasSpoken] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // AI Voice functionality with sweeter, humble tone
  const speakWelcome = (manual = false) => {
    if ('speechSynthesis' in window && (!hasSpoken || manual)) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(
        "Hello there! I'm ENIGMA, and I'm so excited to meet you. Would you like to explore the wonderful world of data pipelines with me? It's going to be an amazing cosmic journey together!"
      );
      utterance.rate = 0.8; // Slower, more gentle
      utterance.pitch = 1.3; // Higher, sweeter pitch
      utterance.volume = 0.7; // Softer volume
      
      // Try to find a sweeter, more feminine voice
      const voices = speechSynthesis.getVoices();
      const sweetVoice = voices.find(voice => 
        voice.name.includes('Samantha') || 
        voice.name.includes('Victoria') || 
        voice.name.includes('Karen') ||
        voice.name.includes('Susan') ||
        voice.name.includes('Zira') ||
        voice.name.includes('Female') ||
        voice.lang.includes('en-US')
      );
      if (sweetVoice) utterance.voice = sweetVoice;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      speechSynthesis.speak(utterance);
      if (!manual) setHasSpoken(true);
    }
  };

  const speakLaunch = () => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance("Yay! Let's embark on this wonderful journey together! I'm so happy you're joining me!");
      utterance.rate = 0.8; // Slower, more gentle
      utterance.pitch = 1.3; // Higher, sweeter pitch
      utterance.volume = 0.7; // Softer volume
      
      // Use the same sweet voice
      const voices = speechSynthesis.getVoices();
      const sweetVoice = voices.find(voice => 
        voice.name.includes('Samantha') || 
        voice.name.includes('Victoria') || 
        voice.name.includes('Karen') ||
        voice.name.includes('Susan') ||
        voice.name.includes('Zira') ||
        voice.name.includes('Female') ||
        voice.lang.includes('en-US')
      );
      if (sweetVoice) utterance.voice = sweetVoice;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      speechSynthesis.speak(utterance);
    }
  };

  // Manual voice trigger
  const handleVoiceButton = () => {
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speakWelcome(true); // Manual trigger
    }
  };

  // Auto-play welcome message on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      speakWelcome();
    }, 1000); // 1 second delay for dramatic effect
    
    return () => clearTimeout(timer);
  }, []);

  // Load voices when available
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        speechSynthesis.getVoices();
      };
      speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    }
  }, []);

  const handleGetStarted = () => {
    speakLaunch();
    setTimeout(() => {
      navigate("/auth");
    }, 1500); // Wait for voice to finish
  };

  return (
    <div className="min-h-screen galaxy-background flex items-center justify-center p-4 relative">
      {/* Voice Control Button - Top Right */}
      <div className="fixed top-6 right-6 z-50">
        <Button
          onClick={handleVoiceButton}
          variant="outline"
          size="icon"
          className={`
            bg-black/20 backdrop-blur-md border-purple-500/30 hover:border-purple-400/50
            transition-all duration-300 rounded-full w-14 h-14
            ${isSpeaking ? 'animate-pulse bg-purple-500/20' : 'hover:bg-purple-500/10'}
          `}
        >
          {isSpeaking ? (
            <VolumeX className="h-6 w-6 text-purple-400" />
          ) : (
            <Volume2 className="h-6 w-6 text-purple-400" />
          )}
        </Button>
      </div>

      {/* Sound Wave Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="sound-wave-container">
          <div className="sound-wave"></div>
          <div className="sound-wave"></div>
          <div className="sound-wave"></div>
        </div>
      </div>
      <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Text content */}
        <div className="space-y-8 text-center lg:text-left">
          <div className="nebula-glow">
            <h1 className="text-7xl lg:text-9xl font-black bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              ENIGMA
            </h1>
            <h2 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-secondary via-primary to-accent bg-clip-text text-transparent mt-2">
              IGNITE THE DATA
            </h2>
          </div>
          
          <p className="text-xl lg:text-2xl text-muted-foreground max-w-2xl">
            IoT-Based Smart Energy Consumption and Safety Monitor. 
            Real-time monitoring of 100s of IoT devices with ML-powered analytics.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button 
              variant="cosmic" 
              size="cosmic"
              onClick={handleGetStarted}
            >
              Get Started
            </Button>
            <Button 
              variant="nebula" 
              size="cosmic"
              onClick={() => navigate("/pipeline")}
            >
              View Demo
            </Button>
          </div>
        </div>

        {/* Right side - Spline 3D Model */}
        <div className="h-[600px] lg:h-[700px] w-full relative overflow-hidden">
          <iframe 
            src='https://my.spline.design/nexbotrobotcharacterconcept-Xvr78LTyaYONSsuBEHOCBuKk/' 
            width='130%' 
            height='130%'
            className="border-0 absolute -top-16 -left-20"
            title="Enigma 3D Robot"
            style={{ background: 'transparent', filter: 'contrast(1.2) brightness(1.1)' }}
          />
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

export default LandingPage;