const BASE = "http://localhost:3001/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

// Candidates
export const getCandidates = () => request<Candidate[]>("/candidates");
export const getCandidate = (id: string) => request<CandidateDetail>(`/candidates/${id}`);
export const createCandidate = (data: Partial<Candidate>) =>
  request<Candidate>("/candidates", { method: "POST", body: JSON.stringify(data) });

// Jobs
export const getJobs = () => request<Job[]>("/jobs");
export const getJob = (id: string) => request<Job>(`/jobs/${id}`);
export const createJob = (data: Partial<Job>) =>
  request<Job>("/jobs", { method: "POST", body: JSON.stringify(data) });

// Matches
export const getMatches = () => request<Match[]>("/matches");
export const getCandidateMatches = (candidateId: string) =>
  request<Match[]>(`/matches/candidate/${candidateId}`);

// Taxonomy
export const getTaxonomy = () => request<SkillTaxonomy[]>("/taxonomy");

// Upload
export const uploadResume = (file: File, candidateId?: string) => {
  const form = new FormData();
  form.append("resume", file);
  if (candidateId) form.append("candidate_id", candidateId);
  return fetch(`${BASE}/upload`, { method: "POST", body: form }).then((r) => r.json());
};

// Health
export const checkHealth = () => request<{ status: string; db: string }>("/health");

// Types
export interface Candidate {
  id: string;
  name: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  topSkills: string[];
}

export interface CandidateDetail extends Candidate {
  skills: CandidateSkill[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  publications: Publication[];
}

export interface CandidateSkill {
  id: number;
  raw_skill: string;
  normalized_skill: string;
  skill_type: string;
  years_experience: number;
}

export interface Experience {
  id: number;
  company_name: string;
  role: string;
  start_date: string;
  end_date: string;
  duration: string;
  responsibilities: string;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string;
  graduation_year: number;
}

export interface Project {
  id: number;
  title: string;
  description: string;
  technologies_used: string[];
}

export interface Certification {
  id: number;
  name: string;
  issuing_org: string;
  issue_date: string;
  expiry_date: string;
  credential_url: string;
}

export interface Publication {
  id: number;
  title: string;
  publisher: string;
  publish_date: string;
  url: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  required_skills: string[];
  preferred_skills: string[];
  location: string;
  employment_type: string;
  posted_at: string;
  matches?: Match[];
}

export interface Match {
  id: number;
  candidate_id: string;
  job_id: string;
  match_score: number;
  missing_skills: string[];
  recommended_skills: string[];
  full_name?: string;
  job_title?: string;
  company?: string;
}

export interface SkillTaxonomy {
  id: number;
  skill_name: string;
  category: string;
  aliases: string[];
}
