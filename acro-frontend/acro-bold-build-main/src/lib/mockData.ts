export interface Candidate {
  id: string;
  name: string;
  initials: string;
  score: number;
  tier: "S" | "A" | "B" | "C";
  role: string;
  experience: number;
  education: string;
  university: string;
  skills: { name: string; present: boolean }[];
  summary: string;
  timeline: { year: string; title: string; company: string }[];
}

export const candidates: Candidate[] = [
  {
    id: "1",
    name: "Arnav Patel",
    initials: "AP",
    score: 94,
    tier: "S",
    role: "Senior ML Engineer",
    experience: 6,
    education: "M.S. Computer Science",
    university: "Stanford University",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: true },
      { name: "PyTorch", present: true },
      { name: "Kubernetes", present: false },
      { name: "MLOps", present: true },
      { name: "Deep Learning", present: true },
      { name: "NLP", present: true },
      { name: "Docker", present: true },
      { name: "AWS", present: true },
      { name: "Go", present: false },
    ],
    summary: "Strong ML skills with deep expertise in NLP and deep learning. Missing Kubernetes experience but compensates with strong MLOps background.",
    timeline: [
      { year: "2023–Now", title: "Senior ML Engineer", company: "Meta" },
      { year: "2021–2023", title: "ML Engineer", company: "Stripe" },
      { year: "2019–2021", title: "Data Scientist", company: "Airbnb" },
      { year: "2017–2019", title: "M.S. Computer Science", company: "Stanford University" },
    ],
  },
  {
    id: "2",
    name: "Priya Sharma",
    initials: "PS",
    score: 91,
    tier: "S",
    role: "ML Engineer",
    experience: 5,
    education: "M.S. AI & Machine Learning",
    university: "CMU",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: true },
      { name: "PyTorch", present: true },
      { name: "Kubernetes", present: true },
      { name: "MLOps", present: false },
      { name: "Deep Learning", present: true },
      { name: "NLP", present: false },
      { name: "Docker", present: true },
      { name: "AWS", present: true },
      { name: "Go", present: true },
    ],
    summary: "Excellent full-stack ML engineer with Kubernetes expertise. Gaps in NLP and MLOps pipeline design.",
    timeline: [
      { year: "2022–Now", title: "ML Engineer II", company: "Google" },
      { year: "2020–2022", title: "ML Engineer", company: "DeepMind" },
      { year: "2018–2020", title: "M.S. AI & ML", company: "CMU" },
    ],
  },
  {
    id: "3",
    name: "Rohan Mehta",
    initials: "RM",
    score: 87,
    tier: "A",
    role: "ML Engineer",
    experience: 4,
    education: "B.Tech Computer Science",
    university: "IIT Bombay",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: true },
      { name: "PyTorch", present: false },
      { name: "Kubernetes", present: true },
      { name: "MLOps", present: true },
      { name: "Deep Learning", present: true },
      { name: "NLP", present: false },
      { name: "Docker", present: true },
      { name: "AWS", present: false },
      { name: "Go", present: false },
    ],
    summary: "Solid engineer with strong infrastructure skills. Needs more breadth in ML frameworks and cloud platforms.",
    timeline: [
      { year: "2022–Now", title: "ML Engineer", company: "Microsoft" },
      { year: "2020–2022", title: "Software Engineer", company: "Flipkart" },
      { year: "2016–2020", title: "B.Tech CS", company: "IIT Bombay" },
    ],
  },
  {
    id: "4",
    name: "Sarah Chen",
    initials: "SC",
    score: 82,
    tier: "A",
    role: "Data Scientist",
    experience: 3,
    education: "Ph.D. Statistics",
    university: "UC Berkeley",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: true },
      { name: "PyTorch", present: false },
      { name: "Kubernetes", present: false },
      { name: "MLOps", present: false },
      { name: "Deep Learning", present: true },
      { name: "NLP", present: true },
      { name: "Docker", present: false },
      { name: "AWS", present: true },
      { name: "Go", present: false },
    ],
    summary: "Strong research background with excellent statistical foundations. Lacks production engineering skills.",
    timeline: [
      { year: "2023–Now", title: "Data Scientist", company: "OpenAI" },
      { year: "2019–2023", title: "Ph.D. Statistics", company: "UC Berkeley" },
    ],
  },
  {
    id: "5",
    name: "James Wilson",
    initials: "JW",
    score: 74,
    tier: "B",
    role: "Software Engineer",
    experience: 5,
    education: "B.S. Computer Science",
    university: "MIT",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: false },
      { name: "PyTorch", present: false },
      { name: "Kubernetes", present: true },
      { name: "MLOps", present: false },
      { name: "Deep Learning", present: false },
      { name: "NLP", present: false },
      { name: "Docker", present: true },
      { name: "AWS", present: true },
      { name: "Go", present: true },
    ],
    summary: "Strong software engineer but limited ML-specific experience. Would need significant upskilling.",
    timeline: [
      { year: "2021–Now", title: "Senior SWE", company: "Amazon" },
      { year: "2019–2021", title: "Software Engineer", company: "Uber" },
      { year: "2015–2019", title: "B.S. CS", company: "MIT" },
    ],
  },
  {
    id: "6",
    name: "Anika Das",
    initials: "AD",
    score: 68,
    tier: "B",
    role: "Junior Data Scientist",
    experience: 2,
    education: "M.S. Data Science",
    university: "Columbia University",
    skills: [
      { name: "Python", present: true },
      { name: "TensorFlow", present: true },
      { name: "PyTorch", present: false },
      { name: "Kubernetes", present: false },
      { name: "MLOps", present: false },
      { name: "Deep Learning", present: false },
      { name: "NLP", present: false },
      { name: "Docker", present: false },
      { name: "AWS", present: false },
      { name: "Go", present: false },
    ],
    summary: "Early career with good fundamentals but lacks breadth and depth for a senior role.",
    timeline: [
      { year: "2023–Now", title: "Jr. Data Scientist", company: "IBM" },
      { year: "2021–2023", title: "M.S. Data Science", company: "Columbia University" },
    ],
  },
];

export const tierColor: Record<string, string> = {
  S: "text-primary",
  A: "text-green-400",
  B: "text-yellow-400",
  C: "text-muted-foreground",
};

export const tierBorderColor: Record<string, string> = {
  S: "border-primary",
  A: "border-green-400",
  B: "border-yellow-400",
  C: "border-muted-foreground",
};
