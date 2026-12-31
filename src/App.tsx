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
      ? projects.find("project)Oˆ›Ú™XİšYOOH›İ]KšY
HÏÈ[ˆˆ[ÂˆÛÛœİÙ[XİY[X™\ˆHÙ[XİY›Ú™XİˆÈ›Ú™XİË™š[™[™^

›Ú™Xİ
HOˆ›Ú™XİšYOOHÙ[XİY›Ú™XİšY
H
ÈBˆˆNÂ‚ˆÛÛœİY][™Ô›Ú™XİBˆY]Ü”İ]OË›[ÙHOOH	ÙY]	ÂˆÈ›Ú™XİË™š[™

›Ú™Xİ
HOˆ›Ú™XİšYOOHY]Ü”İ]Kœ›Ú™XİY
Bˆˆ[™Yš[™YÂ‚ˆÛÛœİÜ[”›Ú™XİH\ÙPØ[˜XÚÊ
›Ú™XİYˆİš[™ÊHOˆÂˆÙ]Y]Ü”İ]J[
NÂˆÛÛœİ™^H›Ú™Xİ\Ú
›Ú™XİY
NÂˆYˆ
Ú[™İË›ØØ][Û‹š\ÚOOH™^
HÂˆÚ[™İËœØÜ›ÛÊÈÜˆYˆJNÂˆ™]\›ÂˆBˆÚ[™İË›ØØ][Û‹š\ÚH™^ÂˆK×JNÂ‚ˆÛÛœİÜ[“™]Ô›Ú™XİH\ÙPØ[˜XÚÊ

HOˆÂˆÙ]Y]Ü”İ]JÈ[ÙNˆ	Û™]ÉÈJNÂˆK×JNÂ‚ˆÛÛœİÛÜÙQY]ÜˆH\ÙPØ[˜XÚÊ

HOˆÙ]Y]Ü”İ]J[
K×JNÂ‚ˆÛÛœİ[™QY]œ›ÛQ]Z[H

HOˆÂˆYˆ
\Ù[XİY›Ú™Xİ
H™]\›ÂˆÙ]Y]Ü”İ]JÈ[ÙNˆ	ÙY]	Ë›Ú™XİYˆÙ[XİY›Ú™XİšYJNÂˆNÂ‚ˆÛÛœİ[™TØ]™T›Ú™XİH
›Ú™Xİˆ›Ú™Xİ
HOˆÂˆÛÛœİØ\Ó™]ÈHY]Ü”İ]OË›[ÙHOOH	Û™]ÉÎÂˆØ]™T›Ú™Xİ
›Ú™Xİ
NÂˆÙ]Y]Ü”İ]J[
NÂˆÚİÕØ\İ
ˆØ\Ó™]ÂˆÈ8 '	Ü›Ú™Xİ]_x 'HYYØØ[Kˆ^Ü”ÓÓˆÈ\]HÚ]X‹˜ˆˆ8 '	Ü›Ú™Xİ]_x 'H\]YØØ[Kˆ^Ü”ÓÓˆÈ\]HÚ]X‹˜ˆ
NÂˆNÂ‚ˆÛÛœİ[™Q[]T›Ú™XİH
›Ú™XİYˆİš[™ÊHOˆÂˆÛÛœİ\™Ù]H›Ú™XİË™š[™

›Ú™Xİ
HOˆ›Ú™XİšYOOH›Ú™XİY
NÂˆ[]T›Ú™Xİ
›Ú™XİY
NÂˆÙ]Y]Ü”İ]J[
NÂˆYˆ
›İ]KšÚ[™OOH	Ü›Ú™Xİ	È	‰ˆ›İ]KšYOOH›Ú™XİY
HÂˆÚ[™İË›ØØ][Û‹š\ÚH	ÈİÛÜšÉÎÂˆBˆÚİÕØ\İ
ˆ8 '	İ\™Ù]Ë]HÏÈ	Ô›Ú™Xİ	ßx 'H™[[İ™YØØ[Kˆ^Ü”ÓÓˆÈ\]HÚ]X‹˜ˆ
NÂˆNÂ‚ˆÛÛœİ[™Q^ÜH

HOˆÂˆÛÛœİ›Ø