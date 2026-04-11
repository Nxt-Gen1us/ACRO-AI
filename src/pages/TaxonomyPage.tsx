import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronRight, ChevronDown, Sparkles } from "lucide-react";
import { skillTaxonomy, type SkillNode } from "@/data/mockData";

const SkillTreeNode = ({ node, depth = 0 }: { node: SkillNode; depth?: number }) => {
  const [open, setOpen] = useState(depth === 0);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <motion.div
        whileHover={{ x: 2 }}
        onClick={() => hasChildren && setOpen(!open)}
        className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
          hasChildren ? "hover:bg-surface-hover" : "hover:bg-surface-hover/50"
        }`}
        style={{ paddingLeft: `${depth * 20 + 12}px` }}
      >
        {hasChildren ? (
          open ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />
        ) : (
          <span className="w-4 h-4 flex items-center justify-center text-muted-foreground/50">·</span>
        )}
        <span className={`text-sm ${depth === 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{node.name}</span>
        {node.isNew && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-medium border border-accent/20">
            <Sparkles className="w-3 h-3" /> New
          </span>
        )}
      </motion.div>
      <AnimatePresence>
        {open && hasChildren && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            {node.children!.map(child => <SkillTreeNode key={child.name} node={child} depth={depth + 1} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TaxonomyPage = () => {
  const [search, setSearch] = useState("");

  const filterTree = (nodes: SkillNode[], query: string): SkillNode[] => {
    if (!query) return nodes;
    return nodes.reduce<SkillNode[]>((acc, node) => {
      if (node.name.toLowerCase().includes(query.toLowerCase())) {
        acc.push(node);
      } else if (node.children) {
        const filtered = filterTree(node.children, query);
        if (filtered.length) acc.push({ ...node, children: filtered });
      }
      return acc;
    }, []);
  };

  const filtered = filterTree(skillTaxonomy, search);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Skill Taxonomy</h1>
        <p className="text-sm text-muted-foreground">Explore the hierarchical skill knowledge graph.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="w-full pl-10 pr-4 py-2.5 bg-surface rounded-xl border border-glass-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
        />
      </div>

      <div className="glass-card p-4">
        {filtered.length > 0 ? (
          filtered.map(node => <SkillTreeNode key={node.name} node={node} />)
        ) : (
          <p className="text-center py-10 text-muted-foreground">No skills matching "{search}"</p>
        )}
      </div>
    </div>
  );
};

export default TaxonomyPage;
