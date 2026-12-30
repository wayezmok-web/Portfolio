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

export default function App() {
  const {
    projects,
    hasLocalChanges,
    saveProject,
    deleteProject,
    replaceProjects,
    resetProjects,
  } = useProjects();

  const [selectedId, setSelectedId] = useState<string | null>(null);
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

  const selectedProject = selectedId
    ? projects.find((project) => project.id === selectedId) ?? null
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
    setSelectedId(projectId);
  }, []);

  const openNewProject = useCallback(() => {
    setSelectedId(null);
    setEditorState({ mode: 'new' });
  }, []);

  const closeEditor = useCallback(() => setEditorState(null), []);
  const closeDetail = useCallback(() => setSelectedId(null), []);

  const handleEditFromDetail = () => {
    if (!selectedProject) return;
    const projectId = selectedProject.id;
    setSelectedId(null);
    setEditorState({ mode: 'edit', projectId });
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
    if (selectedId === projectId) setSelectedId(null);
    setEditorState(null);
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
        setSelectedId(null);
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
    setSelectedId(null);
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
        <Hero projectCount={projects.length} />

        <section className="intro" aria-label="About this archive">
          <div className="container intro__inner">
            <p className="section-label">Field note / 001</p>
            <p className="intro__statement">
              Most portfolios show only the finish line.{' '}
              <em>This one keeps the whole record</em> — what shipped, what is
              still moving, and what broke along the way.
            </p>
          </div>
        </section>

        <WorkSection
          projects={projects}
          hasLocalChanges={hasLocalChanges}
          onOpenProject={openProject}
          onAddProject={openNewProject}
          onExport={handleExport}
          onImportClick={handleImportClick}
          onReset={handleReset}
        />

        <OutcomesLedger projects={projects} onOpenProject={openProject} />

        <About />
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

      {selectedProject && (
        <ProjectDetail
          project={selectedProject}
          number={selectedNumber}
          onClose={closeDetail}
          onEdit={handleEditFromDetail}
        />
      )}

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
