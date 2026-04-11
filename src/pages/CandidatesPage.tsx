import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";
import { CandidateCard } from "@/components/CandidateCard";
import { candidates as mockCandidates } from "@/data/mockData";
import { useCandidates } from "@/hooks/useApi";

const CandidatesPage = () => {
  const [search, setSearch] = useState("");
  const { data: dbCandidates, isLoading, isError } = useCandidates();

  // Use DB data if available, fall back to mock
  const source = (isError || !dbCandidates?.length) ? mockCandidates : dbCandidates.map(c => ({
    ...c,
    name: c.full_name || c.name,
    role: "",
    matchScore: 0,
    avatar: (c.full_name || c.name || "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
    status: "matched" as const,
    experienceYears: 0,
    linkedin: "",
    github: "",
  }));

  const filtered = source.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.role || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.topSkills || []).some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Candidates</h1>
        <p className="text-sm text-muted-foreground">
          Browse and filter parsed candidates.
          {!isError && dbCandidates?.length ? (
            <span className="ml-2 text-green-400 text-xs">● Live from DB</span>
          ) : (
            <span className="ml-2 text-yellow-400 text-xs">● Mock data</span>
          )}
        </p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, role, or skill..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface rounded-xl border border-glass-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 glass-card text-sm text-muted-foreground hover:text-foreground transition-colors">
          <Filter className="w-4 h-4" /> Filters
        </button>
      </div>

      {isLoading && (
        <div className="text-center py-10 text-muted-foreground text-sm">Loading from database...</div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {filtered.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <CandidateCard candidate={c} />
          </motion.div>
        ))}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No candidates found matching your search.</p>
        </div>
      )}
    </div>
  );
};

export default CandidatesPage;

