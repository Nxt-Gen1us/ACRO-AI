import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCandidates, getCandidate, createCandidate,
  getJobs, getJob, createJob,
  getMatches, getCandidateMatches,
  getTaxonomy, uploadResume, checkHealth,
} from "@/lib/api";

// Candidates
export const useCandidates = () =>
  useQuery({ queryKey: ["candidates"], queryFn: getCandidates });

export const useCandidate = (id: string) =>
  useQuery({ queryKey: ["candidates", id], queryFn: () => getCandidate(id), enabled: !!id });

export const useCreateCandidate = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCandidate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidates"] }),
  });
};

// Jobs
export const useJobs = () =>
  useQuery({ queryKey: ["jobs"], queryFn: getJobs });

export const useJob = (id: string) =>
  useQuery({ queryKey: ["jobs", id], queryFn: () => getJob(id), enabled: !!id });

export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createJob,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
};

// Matches
export const useMatches = () =>
  useQuery({ queryKey: ["matches"], queryFn: getMatches });

export const useCandidateMatches = (candidateId: string) =>
  useQuery({
    queryKey: ["matches", candidateId],
    queryFn: () => getCandidateMatches(candidateId),
    enabled: !!candidateId,
  });

// Taxonomy
export const useTaxonomy = () =>
  useQuery({ queryKey: ["taxonomy"], queryFn: getTaxonomy });

// Upload
export const useUploadResume = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, candidateId }: { file: File; candidateId?: string }) =>
      uploadResume(file, candidateId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["candidates"] }),
  });
};

// Health
export const useHealth = () =>
  useQuery({ queryKey: ["health"], queryFn: checkHealth, retry: false });
