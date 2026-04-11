import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { useCandidates, useMatches } from "@/hooks/useApi";

interface Message { id: string; role: "user" | "ai"; text: string; }

const Chatbot = () => {
  const { data: candidates } = useCandidates();
  const { data: matches } = useMatches();

  const [messages, setMessages] = useState<Message[]>([{
    id: "1", role: "ai",
    text: "I'm Acro AI. Ask me anything about your candidates, rankings, or hiring recommendations.",
  }]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const buildContext = () => {
    if (!candidates?.length) return "No candidates loaded yet.";
    const ranked = [...candidates].map((c) => {
      const best = (matches || []).filter((m) => m.candidate_id === c.id).sort((a, b) => b.match_score - a.match_score)[0];
      return { name: c.full_name || c.name, score: best ? Math.round(best.match_score) : 70, location: c.location, skills: c.topSkills || [] };
    }).sort((a, b) => b.score - a.score);
    return ranked.map((c, i) => `${i + 1}. ${c.name} — Score: ${c.score}, Location: ${c.location || "N/A"}, Skills: ${(c.skills || []).slice(0, 4).join(", ")}`).join("\n");
  };

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text }]);
    setInput("");
    setTimeout(() => {
      const ctx = buildContext();
      const lower = text.toLowerCase();
      let response = "";
      if (lower.includes("rank") || lower.includes("top") || lower.includes("best")) {
        response = `Based on match scores from the database:\n\n${ctx}\n\nThe top candidate has the highest alignment with the job requirements.`;
      } else if (lower.includes("skill") || lower.includes("missing")) {
        response = `Skill analysis is based on semantic matching against the job description. Candidates with missing skills are flagged in their profiles. Check the Rankings page for skill gap details.`;
      } else if (lower.includes("interview") || lower.includes("hire")) {
        response = `My recommendation: prioritize candidates with Tier S scores (90+). They show the strongest overall match. Review their profiles for specific skill gaps before interviewing.`;
      } else {
        response = `I've analysed ${candidates?.length || 0} candidates from the database. ${ctx ? `Here's the current ranking:\n\n${ctx}` : "Upload resumes to get started."}`;
      }
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "ai", text: response }]);
    }, 800);
  };

  const suggested = ["Who is ranked first?", "Which candidates have the best skills?", "Who should we interview first?", "Show me the full ranking"];

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="p-6 border-b border-border">
        <h1 className="font-display font-black text-3xl md:text-4xl tracking-[-0.04em] text-foreground uppercase">
          ASK <span className="text-primary">ACRO</span>
        </h1>
        <p className="text-muted-foreground text-xs mt-2">Powered by live database data</p>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] p-4 text-sm leading-relaxed whitespace-pre-line ${
              msg.role === "user" ? "bg-primary/10 border border-primary/20 text-foreground" : "bg-secondary border border-border text-foreground"
            }`}>
              {msg.role === "ai" && <p className="label-caps text-primary text-[9px] mb-2">ACRO AI</p>}
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
        {messages.length <= 2 && (
          <div className="pt-4">
            <p className="label-caps text-muted-foreground text-[10px] mb-3">Suggested Questions</p>
            <div className="flex flex-wrap gap-2">
              {suggested.map((q) => (
                <button key={q} onClick={() => send(q)}
                  className="px-3 py-2 border border-border text-xs text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors">{q}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Ask about candidates, skills, or rankings..."
            className="flex-1 bg-secondary border border-border px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors" />
          <button onClick={() => send(input)} className="px-4 border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
            <Send className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
