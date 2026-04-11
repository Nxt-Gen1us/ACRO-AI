import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
}

const suggestedQuestions = [
  "Why is candidate 1 ranked first?",
  "Who has the best Python skills?",
  "Compare Arnav and Priya",
  "Which candidates lack Kubernetes?",
  "Who should we interview first?",
];

const aiResponses: Record<string, string> = {
  "Why is candidate 1 ranked first?":
    "Arnav Patel ranks first with a score of 94 due to his strong ML expertise, 6 years of experience at top companies (Meta, Stripe, Airbnb), and broad skill coverage including Python, TensorFlow, PyTorch, MLOps, NLP, and Deep Learning. His only gaps are Kubernetes and Go, which are secondary requirements for this role.",
  "Who has the best Python skills?":
    "All top candidates demonstrate strong Python proficiency. However, Arnav Patel and Priya Sharma stand out with production-level Python experience in ML pipelines at Meta and Google respectively.",
  "Compare Arnav and Priya":
    "Arnav (94) leads with stronger NLP and MLOps skills, while Priya (91) has Kubernetes and Go expertise that Arnav lacks. For a pure ML role, Arnav edges ahead. For ML + infrastructure, Priya is the stronger pick.",
  "Which candidates lack Kubernetes?":
    "Arnav Patel, Sarah Chen, James Wilson (partial), and Anika Das all lack Kubernetes experience. Only Priya Sharma and Rohan Mehta have demonstrated Kubernetes proficiency.",
  "Who should we interview first?":
    "Based on AI analysis, interview priority: 1) Arnav Patel (94 — best overall ML fit), 2) Priya Sharma (91 — strong infra + ML), 3) Rohan Mehta (87 — solid engineer, needs framework breadth).",
};

const Chatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "ai",
      text: "I'm Acro AI. Ask me anything about your candidates, rankings, or hiring recommendations.",
    },
  ]);
  const [input, setInput] = useState("");
  const [context, setContext] = useState<"all" | "specific">("all");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const response = aiResponses[text] ||
        `Based on my analysis of ${context === "all" ? "all 6 candidates" : "the selected candidate"}, ${text.toLowerCase().includes("skill") ? "skill coverage varies significantly across the pool. Top-tier candidates show 70-80% skill match while lower tiers drop to 30-40%." : "the ranking algorithm weighs technical skills (40%), experience relevance (30%), education (15%), and role alignment (15%). Let me know if you'd like a deeper breakdown."}`;
      const aiMsg: Message = { id: crypto.randomUUID(), role: "ai", text: response };
      setMessages((prev) => [...prev, aiMsg]);
    }, 800);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <h1 className="font-display font-black text-3xl md:text-4xl tracking-[-0.04em] text-foreground uppercase">
          ASK <span className="text-primary">ACRO</span>
        </h1>
        <div className="mt-4 flex gap-2">
          {(["all", "specific"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setContext(c)}
              className={`px-4 py-2 border text-[10px] label-caps transition-all ${
                context === c
                  ? "border-primary text-primary bg-primary/5"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c === "all" ? "All Candidates" : "Candidate Specific"}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] p-4 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary/10 border border-primary/20 text-foreground"
                  : "bg-secondary border border-border text-foreground"
              }`}
            >
              {msg.role === "ai" && (
                <p className="label-caps text-primary text-[9px] mb-2">ACRO AI</p>
              )}
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />

        {/* Suggested questions */}
        {messages.length <= 2 && (
          <div className="pt-4">
            <p className="label-caps text-muted-foreground text-[10px] mb-3">Suggested Questions</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="px-3 py-2 border border-border text-xs text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Ask about candidates, skills, or rankings..."
            className="flex-1 bg-secondary border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
          />
          <button
            onClick={() => send(input)}
            className="px-4 border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors"
          >
            <Send className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
