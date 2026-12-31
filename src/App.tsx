import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WorkSection } from './components/WorkSection';
import { OutcomesLedger } from './components/OutcomesLedger';
import { About } from './components/About';
import { Footer } from './components/Footer';
import { ProjectDetail } from './components/ProjectDetail';
import { ProjectEditor } from './components/ProjectEditor';
import { XIcon } from './components/Icons';
import { useProjects } from './hooks/useProjects';
import { parseProjects } from './lib/projects';
import type { Project } from './types';

type EditorState =
  | { mode: 'new' }
  | { mode: 'edit'; projectId: string }
  | null;

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'error';
}

type Route = { kind: 'home' } | { kind: 'project'; id: string };

const HOME_SECTIONS = new Set(['top', 'work', 'outcomes', 'about']);

function readRoute(): Route {
  const match = /^#\/project\/([^/?#]+)/.exec(window.location.hash);
  if (match) {
    let id = match[1];
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      // Keep the raw id if it cannot be decoded.
    }
    return { kind: 'project', id };
  }
  return { kind: 'home' };
}

const projectHash = (projectId: string) =>
  `#/project/${encodeURIComponent(projectId)}`;

export default function App() {
  const {
    projects,
    hasLocalChanges,
    saveProject,
    deleteProject,
    replaceProjects,
    resetProjects,
  } = useProjects();

  const [route, setRoute] = useState<Route>(() => readRoute());
  const [editorState, setEditorState] = useState<EditorState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback(
    (message: string, tone: ToastState['tone'] = 'info') => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (route.kind === 'project') {
      window.scrollTo({ top: 0, left: 0 });
      return;
    }

    const section = window.location.hash.slice(1);
    if (!HOME_SECTIONS.has(section)) return;

    const timer = window.setTimeout(() => {
      if (section === 'top') {
        window.scrollTo({ top: 0, left: 0 });
      } else {
        document.getElementById(section)?.scrollIntoView();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [route]);

  const selectedProject =
    route.kind === 'project'
      ? projects.find((project) => project.id === route.id) ?? null
      : null;
  const selectedNumber = selectedProject
    ? projects.findIndex((project) => project.id === selectedProject.id) + 1
    : 1;

  const editingProject =
    editorState?.mode === 'edit'
      ? projects.find((project) => project.id === editorState.projectId)
      : undefined;

  const openProject = useCallback((projectId: string) => {
    setEditorState(null);
    const next = projectHash(projectId);
    if (window.location.hash === next) {
      window.scrollTo({ top: 0, left: 0 });
      return;
    }
    window.location.hash = next;
  }, []);

  const openNewProject = useCallback(() => {
    setEditorState({ mode: 'new' });
  }, []);

  const closeEditor = useCallback(() => setEditorState(null), []);

  const handleEditFromDetail = () => {
    if (!selectedProject) return;
    setEditorState({ mode: 'edit', projectId: selectedProject.id });
  };

  const handleSaveProject = (project: Project) => {
    const wasNew = editorState?.mode === 'new';
    saveProject(project);
    setEditorState(null);
    showToast(
      wasNew
        ? `“${project.title}” added locally. Export JSON to update GitHub.`
        : `“${project.title}” updated locally. Export JSON to update GitHub.`,
    );
  };

  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((project) => project.id === projectId);
    deleteProject(projectId);
    setEditorState(null);
    if (route.kind === 'project' && route.id === projectId) {
      window.location.hash = '#work';
    }
    showToast(
      `“${target?.title ?? 'Project'}” removed locally. Export JSON to update GitHub.`,
    );
  };

  const handleExport = () => {
    const blob = new Blob([`${JSON.stringify(projects, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projects.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(
      'Downloaded projects.json. Commit it as src/data/projects.json on GitHub.',
    );
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    void (async () => {
      try {
        const text = await file.text();
        let data: unknown;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error('The file is not valid JSON.');
        }
        const imported = parseProjects(data);
        replaceProjects(imported);
        setEditorState(null);
        showToast(
          `Imported ${imported.length} project${imported.length === 1 ? '' : 's'} from ${file.name}. Saved in this browser — export to update GitHub.`,
        );
      } catch (error) {
        showToast(
          `Import failed. ${error instanceof Error ? error.message : 'Check the file.'}`,
          'error',
        );
      }
    })();
  };

  const handleReset = () => {
    resetProjects();
    setEditorState(null);
    showToast('Local changes cleared. The base archive is back.');
  };

  return (
    <div className="site" id="top">
      <a className="skip-link" href="#work">
        Skip to the work
      </a>

      <Header onAddProject={openNewProject} />

      <main>
        {route.kind === 'project' ? (
          selectedProject ? (
            <ProjectDetail
              project={selectedProject}
              number={selectedNumber}
              onEdit={handleEditFromDetail}
            />
          ) : (
            <section className="project-page">
              <div className="container project-page__missing">
                <p className="section-label">Case file / not found</p>
                <h1 className="section-title">This project page does not exist.</h1>
                <p>
                  It may have been renamed or removed. The full list of projects
                  is on the home page.
                </p>
                <a className="btn btn--dark" href="#work">
                  Back to all projects
                </a>
              </div>
            </section>
          )
        ) : (
          <>
            <Hero projectCount={projects.length} />

            <section className="intro" aria-label="About this archive">
              <div className="container intro__inner">
                <p className="section-label">Field note / 001</p>
                <p className="intro__statement">
                  Most portfolios show only the finish line.{' '}
                  <em>This one keeps the whole record</em> — what shipped, what
                  is still moving, and what broke along the way.
                </p>
              </div>
            </section>

            <WorkSection
              projects={projects}
              hasLocalChanges={hasLocalChanges}
              onAddProject={openNewProject}
              onExport={handleExport}
              onImportClick={handleImportClick}
              onReset={handleReset}
            />

            <OutcomesLedger projects={projects} onOpenProject={openProject} />

            <About />
          </>
        )}
      </main>

      <Footer onAddProject={openNewProject} />

      <input
        ref={importInputRef}
        className="sr-only"
        type="file"
        accept=".json,application/json"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFileChange}
      />

      {editorState &&
        (editorState.mode === 'new' || editingProject) && (
          <ProjectEditor
            key={
              editorState.mode === 'edit'
                ? `edit-${editingProject?.id ?? 'project'}`
                : 'new-project'
            }
            mode={editorState.mode === 'edit' ? 'edit' : 'new'}
            project={editingProject}
            existingIds={projects.map((project) => project.id)}
            onClose={closeEditor}
            onSave={handleSaveProject}
            onDelete={
              editorState.mode === 'edit' ? handleDeleteProject : undefined
            }
          />
        )}

      {toast && (
        <div
          className={`toast${toast.tone === 'error' ? ' toast--error' : ''}`}
          role={toast.tone === 'error' ? 'alert' : 'status'}
        >
          <span className="toast__dot" aria-hidden="true" />
          <span className="toast__text">{toast.message}</span>
          <button
            className="toast__close"
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <XIcon size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
