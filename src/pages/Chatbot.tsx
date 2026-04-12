import { useState, useRef, useEffect } from "react";
import { Send, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { sharedStyles } from "@/lib/designSystem";

interface Message {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
}

const Chatbot = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "ai",
      content: "Hello! I'm AcroAI's recruitment assistant. I can help you analyze candidates, answer questions about the pipeline, and provide insights. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: generateAIResponse(input),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 800);
  };

  const generateAIResponse = (userInput: string): string => {
    const responses: { [key: string]: string } = {
      score: "The average match score across all candidates is 72%. Our top candidate has a score of 95%, indicating excellent alignment with the role requirements.",
      candidates: "We've analyzed 12 candidates in total. 2 are tier-S (excellent fit), 4 are tier-A (strong fit), 4 are tier-B (good fit), and 2 are tier-C (potential fit).",
      skills: "The most common skills across candidates are Python (92%), AWS (85%), and Docker (78%). The most sought-after missing skill is Kubernetes (present in 65% of candidates).",
      recommendation: "I recommend scheduling interviews with the tier-S candidates first. They have the highest match scores and possess all critical skills for the role.",
      pipeline: "The recruitment pipeline consists of three stages: Parsing (extracting resume data), Normalization (mapping skills to canonical taxonomy), and Matching (scoring against job requirements).",
    };

    const lowerInput = userInput.toLowerCase();
    for (const [key, value] of Object.entries(responses)) {
      if (lowerInput.includes(key)) {
        return value;
      }
    }

    return "That's a great question! Based on the current candidate pool and analysis, I'd recommend focusing on the top-tier candidates. Would you like me to provide more specific insights about any particular aspect of the recruitment process?";
  };

  return (
    <div className="min-h-screen flex flex-col pt-20" style={{ backgroundColor: '#030304' }}>
      <style>{sharedStyles}</style>

      {/* Background */}
      <div className="fixed inset-0 z-0" style={{ backgroundColor: '#030304' }} />
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="bg-grid" />
      <div className="scanline fixed inset-0 pointer-events-none z-0" />

      <div className="relative z-10 flex flex-col h-screen max-w-4xl mx-auto w-full">
        {/* Header */}
        <div
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
        >
          <button
            onClick={() => navigate("/ranking")}
            className="flex items-center gap-2 transition-all hover:gap-3"
            style={{ color: '#F7931A' }}
          >
            <ArrowLeft size={20} />
            <span className="mono text-sm">BACK</span>
          </button>

          <h1 className="text-2xl font-bold" style={{ color: '#fff' }}>
            AI <span className="gradient-text">ASSISTANT</span>
          </h1>

          <div style={{ width: '80px' }} />
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`fade-in flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className="max-w-md lg:max-w-xl px-6 py-4 rounded-2xl"
                style={{
                  backgroundColor:
                    message.type === "user"
                      ? 'rgba(247, 147, 26, 0.12)'
                      : 'rgba(255, 255, 255, 0.02)',
                  border:
                    message.type === "user"
                      ? '1px solid rgba(247, 147, 26, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow:
                    message.type === "user"
                      ? '0 0 20px rgba(247, 147, 26, 0.15)'
                      : 'none',
                }}
              >
                <p
                  style={{
                    color: message.type === "user" ? '#F7931A' : '#E2E8F0',
                    lineHeight: '1.6',
                  }}
                >
                  {message.content}
                </p>
                <p
                  className="text-xs mt-2"
                  style={{
                    color:
                      message.type === "user"
                        ? 'rgba(247, 147, 26, 0.6)'
                        : '#94A3B8',
                  }}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div
                className="px-6 py-4 rounded-2xl"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="flex gap-2">
                  <div
                    className="w-2 h-2 rounded-full spinner"
                    style={{ backgroundColor: '#F7931A' }}
                  />
                  <div
                    className="w-2 h-2 rounded-full spinner"
                    style={{
                      backgroundColor: '#F7931A',
                      animationDelay: '0.2s',
                    }}
                  />
                  <div
                    className="w-2 h-2 rounded-full spinner"
                    style={{
                      backgroundColor: '#F7931A',
                      animationDelay: '0.4s',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div
          className="p-6 border-t"
          style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
        >
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask me about candidates, scores, skills..."
              className="flex-1 px-4 py-3 rounded-xl focus:outline-none transition-all"
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#fff',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(247, 147, 26, 0.5)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(247, 147, 26, 0.2)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 mono text-sm"
              style={{
                background: input.trim() && !isLoading ? 'linear-gradient(135deg, #EA580C, #F7931A)' : 'rgba(247, 147, 26, 0.3)',
                color: '#fff',
                cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                boxShadow: input.trim() && !isLoading ? '0 0 20px rgba(247, 147, 26, 0.3)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (input.trim() && !isLoading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 0 30px rgba(247, 147, 26, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (input.trim() && !isLoading) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(247, 147, 26, 0.3)';
                }
              }}
            >
              <Send size={16} />
              SEND
            </button>
          </div>

          {/* Quick suggestions */}
          <div className="flex flex-wrap gap-2 mt-4">
            {["What's the average score?", "Top candidates?", "Skill analysis", "Recommendations"].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setInput(suggestion);
                }}
                className="text-xs px-3 py-1.5 rounded-lg transition-all"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#94A3B8',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(247, 147, 26, 0.1)';
                  e.currentTarget.style.borderColor = 'rgba(247, 147, 26, 0.3)';
                  e.currentTarget.style.color = '#F7931A';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#94A3B8';
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
