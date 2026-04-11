export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  location: string;
  role: string;
  experienceYears: number;
  matchScore: number;
  topSkills: string[];
  avatar: string;
  status: "parsed" | "matching" | "matched" | "parsing";
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  requiredSkills: string[];
  niceToHave: string[];
  experienceRange: string;
  candidatesMatched: number;
  postedDate: string;
}

export interface SkillNode {
  name: string;
  category: string;
  children?: SkillNode[];
  isNew?: boolean;
}

export const candidates: Candidate[] = [
  { id: "1", name: "Sarah Chen", email: "sarah@email.com", phone: "+1 555-0101", linkedin: "linkedin.com/in/sarachen", github: "github.com/sarachen", location: "San Francisco, CA", role: "Senior Frontend Engineer", experienceYears: 6, matchScore: 94, topSkills: ["React", "TypeScript", "Next.js", "GraphQL"], avatar: "SC", status: "matched" },
  { id: "2", name: "Alex Rivera", email: "alex@email.com", phone: "+1 555-0102", linkedin: "linkedin.com/in/alexrivera", github: "github.com/alexrivera", location: "Austin, TX", role: "Full Stack Developer", experienceYears: 4, matchScore: 87, topSkills: ["Python", "React", "AWS", "Docker"], avatar: "AR", status: "matched" },
  { id: "3", name: "Priya Patel", email: "priya@email.com", phone: "+1 555-0103", linkedin: "linkedin.com/in/priyapatel", github: "github.com/priyapatel", location: "New York, NY", role: "ML Engineer", experienceYears: 5, matchScore: 91, topSkills: ["Python", "TensorFlow", "PyTorch", "MLOps"], avatar: "PP", status: "matched" },
  { id: "4", name: "James Wilson", email: "james@email.com", phone: "+1 555-0104", linkedin: "linkedin.com/in/jameswilson", github: "github.com/jameswilson", location: "Seattle, WA", role: "DevOps Engineer", experienceYears: 7, matchScore: 82, topSkills: ["Kubernetes", "Terraform", "AWS", "CI/CD"], avatar: "JW", status: "matched" },
  { id: "5", name: "Emily Zhang", email: "emily@email.com", phone: "+1 555-0105", linkedin: "linkedin.com/in/emilyzhang", github: "github.com/emilyzhang", location: "Boston, MA", role: "Backend Engineer", experienceYears: 3, matchScore: 78, topSkills: ["Go", "PostgreSQL", "gRPC", "Redis"], avatar: "EZ", status: "parsing" },
  { id: "6", name: "Marcus Johnson", email: "marcus@email.com", phone: "+1 555-0106", linkedin: "linkedin.com/in/marcusjohnson", github: "github.com/marcusjohnson", location: "Chicago, IL", role: "Data Scientist", experienceYears: 5, matchScore: 85, topSkills: ["Python", "SQL", "Spark", "Tableau"], avatar: "MJ", status: "matched" },
];

export const jobs: Job[] = [
  { id: "1", title: "Senior Frontend Engineer", company: "TechCorp", location: "Remote", requiredSkills: ["React", "TypeScript", "Next.js"], niceToHave: ["GraphQL", "Tailwind CSS", "Testing"], experienceRange: "4-7 years", candidatesMatched: 23, postedDate: "2024-01-15" },
  { id: "2", title: "ML Engineer", company: "AI Labs", location: "San Francisco", requiredSkills: ["Python", "TensorFlow", "MLOps"], niceToHave: ["Kubernetes", "Spark"], experienceRange: "3-6 years", candidatesMatched: 15, postedDate: "2024-01-18" },
  { id: "3", title: "Full Stack Developer", company: "StartupXYZ", location: "Austin, TX", requiredSkills: ["Python", "React", "AWS"], niceToHave: ["Docker", "CI/CD"], experienceRange: "2-5 years", candidatesMatched: 31, postedDate: "2024-01-20" },
  { id: "4", title: "DevOps Lead", company: "CloudScale", location: "Remote", requiredSkills: ["Kubernetes", "Terraform", "AWS"], niceToHave: ["GCP", "Monitoring"], experienceRange: "5-8 years", candidatesMatched: 12, postedDate: "2024-01-22" },
];

export const skillTaxonomy: SkillNode[] = [
  {
    name: "Frontend", category: "frontend", children: [
      { name: "React", category: "frontend", children: [
        { name: "Next.js", category: "frontend" },
        { name: "Redux", category: "frontend" },
        { name: "React Query", category: "frontend" },
      ]},
      { name: "Vue.js", category: "frontend" },
      { name: "Angular", category: "frontend" },
      { name: "TypeScript", category: "frontend" },
      { name: "Tailwind CSS", category: "frontend", isNew: true },
    ],
  },
  {
    name: "Backend", category: "backend", children: [
      { name: "Python", category: "backend", children: [
        { name: "FastAPI", category: "backend", isNew: true },
        { name: "Django", category: "backend" },
        { name: "Flask", category: "backend" },
      ]},
      { name: "Node.js", category: "backend" },
      { name: "Go", category: "backend" },
      { name: "Java", category: "backend" },
    ],
  },
  {
    name: "Data Science", category: "data", children: [
      { name: "TensorFlow", category: "data" },
      { name: "PyTorch", category: "data" },
      { name: "Pandas", category: "data" },
      { name: "LLM Engineering", category: "data", isNew: true },
    ],
  },
  {
    name: "DevOps", category: "devops", children: [
      { name: "Kubernetes", category: "devops" },
      { name: "Docker", category: "devops" },
      { name: "Terraform", category: "devops" },
      { name: "CI/CD", category: "devops" },
    ],
  },
  {
    name: "Cloud", category: "cloud", children: [
      { name: "AWS", category: "cloud" },
      { name: "GCP", category: "cloud" },
      { name: "Azure", category: "cloud" },
    ],
  },
];

export const chartData = {
  resumeUploads: [
    { month: "Jan", count: 120 }, { month: "Feb", count: 180 }, { month: "Mar", count: 250 },
    { month: "Apr", count: 310 }, { month: "May", count: 420 }, { month: "Jun", count: 580 },
  ],
  matchAccuracy: [
    { month: "Jan", accuracy: 82 }, { month: "Feb", accuracy: 85 }, { month: "Mar", accuracy: 88 },
    { month: "Apr", accuracy: 90 }, { month: "May", accuracy: 93 }, { month: "Jun", accuracy: 95 },
  ],
  topSkills: [
    { skill: "React", count: 450 }, { skill: "Python", count: 420 }, { skill: "TypeScript", count: 380 },
    { skill: "AWS", count: 310 }, { skill: "Docker", count: 280 }, { skill: "SQL", count: 260 },
    { skill: "Node.js", count: 240 }, { skill: "Kubernetes", count: 190 },
  ],
  hiringFunnel: [
    { stage: "Uploaded", count: 1000 }, { stage: "Parsed", count: 950 },
    { stage: "Matched", count: 680 }, { stage: "Shortlisted", count: 220 },
    { stage: "Interviewed", count: 85 }, { stage: "Hired", count: 32 },
  ],
  matchScoreDistribution: [
    { range: "0-20", count: 15 }, { range: "21-40", count: 45 }, { range: "41-60", count: 120 },
    { range: "61-80", count: 280 }, { range: "81-100", count: 340 },
  ],
};

export const agentLogs = [
  { id: 1, agent: "Parser", message: "Resume parsed successfully", candidate: "Sarah Chen", time: "2m ago", status: "success" as const },
  { id: 2, agent: "Normalizer", message: "12 skills normalized", candidate: "Sarah Chen", time: "2m ago", status: "success" as const },
  { id: 3, agent: "Matcher", message: "Matched to 3 jobs (94% top)", candidate: "Sarah Chen", time: "1m ago", status: "success" as const },
  { id: 4, agent: "Parser", message: "Parsing resume...", candidate: "Emily Zhang", time: "30s ago", status: "processing" as const },
  { id: 5, agent: "Normalizer", message: "New skill detected: LangGraph", candidate: "Alex Rivera", time: "5m ago", status: "info" as const },
  { id: 6, agent: "Matcher", message: "Low match score warning", candidate: "James Wilson", time: "8m ago", status: "warning" as const },
];
