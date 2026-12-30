import { useCallback, useEffect, useState } from 'react';
import baseData from '../data/projects.json';
import { parseProjects } from '../lib/projects';
import type { Project } from '../types';

const STORAGE_KEY = 'mokhtar-archive-projects-v1';

export const BASE_PROJECTS = parseProjects(baseData);

function readStoredProjects(): Project[] | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return parseProjects(JSON.parse(stored));
  } catch {
    return null;
  }
}

export function useProjects() {
  const [initial] = useState(() => {
    const stored = readStoredProjects();
    return {
      projects: stored ?? BASE_PROJECTS,
      hasLocalChanges: stored !== null,
    };
  });
  const [projects, setProjects] = useState<Project[]>(initial.projects);
  const [hasLocalChanges, setHasLocalChanges] = useState(initial.hasLocalChanges);

  useEffect(() => {
    if (!hasLocalChanges) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // The in-memory archive still works if browser storage is full or blocked.
    }
  }, [hasLocalChanges, projects]);

  const saveProject = useCallback((project: Project) => {
    setProjects((current) => {
      const exists = current.some((item) => item.id === project.id);
      return exists
        ? current.map((item) => (item.id === project.id ? project : item))
        : [...current, project];
    });
    setHasLocalChanges(true);
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setProjects((current) => current.filter((item) => item.id !== projectId));
    setHasLocalChanges(true);
  }, []);

  const replaceProjects = useCallback((next: Project[]) => {
    setProjects(next);
    setHasLocalChanges(true);
  }, []);

  const resetProjects = useCallback(() => {
    setProjects(BASE_PROJECTS);
    setHasLocalChanges(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore unavailable browser storage.
    }
  }, []);

  return {
    projects,
    hasLocalChanges,
    saveProject,
    deleteProject,
    replaceProjects,
    resetProjects,
  };
}
