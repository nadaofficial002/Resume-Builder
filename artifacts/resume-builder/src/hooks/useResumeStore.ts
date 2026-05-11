import { useState, useEffect, useCallback } from "react";
import type { ResumeData, WorkExperience, Education, Certification, Project } from "@/types";

const STORAGE_KEY = "resume_builder_draft";

const defaultData: ResumeData = {
  personal: {
    fullName: "Alex Johnson",
    title: "Senior Software Engineer",
    email: "alex.johnson@email.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexjohnson",
    website: "alexjohnson.dev",
    summary:
      "Results-driven software engineer with 8+ years of experience building scalable web applications. Passionate about clean code, performance, and user experience. Led cross-functional teams to deliver complex products on time and within budget.",
  },
  experience: [
    {
      id: "exp-1",
      company: "TechCorp Inc.",
      jobTitle: "Senior Software Engineer",
      startDate: "2021-01",
      endDate: "",
      isPresent: true,
      location: "San Francisco, CA",
      description:
        "Led development of microservices architecture serving 2M+ daily users\nMentored team of 5 junior engineers and conducted code reviews\nReduced API response time by 40% through caching and query optimization\nImplemented CI/CD pipelines reducing deployment time from 2 hours to 15 minutes",
      collapsed: false,
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of California, Berkeley",
      degree: "Bachelor of Science",
      field: "Computer Science",
      startYear: "2013",
      endYear: "2017",
      isPresent: false,
      gpa: "3.8",
    },
  ],
  skills: {
    technical: ["TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "GraphQL", "Redis"],
    soft: ["Leadership", "Communication", "Problem Solving", "Agile/Scrum", "Mentoring"],
    languages: [
      { name: "English", proficiency: "Native" },
      { name: "Spanish", proficiency: "Conversational" },
    ],
  },
  certifications: [
    { id: "cert-1", name: "AWS Solutions Architect", issuer: "Amazon Web Services", year: "2022" },
  ],
  projects: [
    {
      id: "proj-1",
      name: "OpenSource Dashboard",
      description: "A real-time analytics dashboard built with React and D3.js, used by 500+ developers.",
      url: "github.com/alexjohnson/dashboard",
    },
  ],
  template: "classic",
  primaryColor: "#8B5CF6",
};

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useResumeStore() {
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ResumeData;
    } catch {}
    return defaultData;
  });

  const [hasDraft, setHasDraft] = useState(() => {
    try {
      return !!localStorage.getItem(STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const saveDraft = useCallback((d: ResumeData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch {}
  }, []);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setHasDraft(false);
    } catch {}
  }, []);

  const startFresh = useCallback(() => {
    clearDraft();
    setData(defaultData);
  }, [clearDraft]);

  useEffect(() => {
    const timer = setInterval(() => {
      const hasContent =
        data.personal.fullName !== defaultData.personal.fullName ||
        data.personal.email !== defaultData.personal.email;
      if (hasContent) {
        saveDraft(data);
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [data, saveDraft]);

  const update = useCallback((patch: Partial<ResumeData>) => {
    setData((prev) => ({ ...prev, ...patch }));
  }, []);

  const addExperience = useCallback(() => {
    const newExp: WorkExperience = {
      id: generateId("exp"),
      company: "",
      jobTitle: "",
      startDate: "",
      endDate: "",
      isPresent: false,
      location: "",
      description: "",
      collapsed: false,
    };
    setData((prev) => ({ ...prev, experience: [...prev.experience, newExp] }));
  }, []);

  const updateExperience = useCallback((id: string, patch: Partial<WorkExperience>) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const removeExperience = useCallback((id: string) => {
    setData((prev) => ({ ...prev, experience: prev.experience.filter((e) => e.id !== id) }));
  }, []);

  const addEducation = useCallback(() => {
    const newEdu: Education = {
      id: generateId("edu"),
      institution: "",
      degree: "",
      field: "",
      startYear: "",
      endYear: "",
      isPresent: false,
      gpa: "",
    };
    setData((prev) => ({ ...prev, education: [...prev.education, newEdu] }));
  }, []);

  const updateEducation = useCallback((id: string, patch: Partial<Education>) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const removeEducation = useCallback((id: string) => {
    setData((prev) => ({ ...prev, education: prev.education.filter((e) => e.id !== id) }));
  }, []);

  const addCertification = useCallback(() => {
    const cert: Certification = { id: generateId("cert"), name: "", issuer: "", year: "" };
    setData((prev) => ({ ...prev, certifications: [...prev.certifications, cert] }));
  }, []);

  const updateCertification = useCallback((id: string, patch: Partial<Certification>) => {
    setData((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const removeCertification = useCallback((id: string) => {
    setData((prev) => ({ ...prev, certifications: prev.certifications.filter((c) => c.id !== id) }));
  }, []);

  const addProject = useCallback(() => {
    const proj: Project = { id: generateId("proj"), name: "", description: "", url: "" };
    setData((prev) => ({ ...prev, projects: [...prev.projects, proj] }));
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const removeProject = useCallback((id: string) => {
    setData((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
  }, []);

  return {
    data,
    update,
    saveDraft: () => saveDraft(data),
    clearDraft,
    startFresh,
    hasDraft,
    addExperience,
    updateExperience,
    removeExperience,
    addEducation,
    updateEducation,
    removeEducation,
    addCertification,
    updateCertification,
    removeCertification,
    addProject,
    updateProject,
    removeProject,
  };
}
