import { createContext, useContext, useState } from 'react';
import { Box } from '@mui/material';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MermaidFigure from './MermaidFigure';
import type { ProjectFigure } from './ProjectImageViewer';

interface ProjectMarkdownProps {
  content: string;
  onOpen: (figure: ProjectFigure) => void;
}

const OpenFigureContext = createContext<ProjectMarkdownProps['onOpen']>(() => {});

const MermaidDisclosure = ({ chart, title }: { chart: string; title: string }) => {
  const onOpen = useContext(OpenFigureContext);
  const [hasOpened, setHasOpened] = useState(false);

  return (
    <Box component="details" onToggle={(event) => {
      if (event.currentTarget.open) setHasOpened(true);
    }} sx={{ my: 3, border: '1px solid #ccd8e5', borderRadius: 2, bgcolor: '#f8fafc',
      '&[open] > summary': { borderBottom: '1px solid #ccd8e5', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } }}>
      <Box component="summary" sx={{ display: 'list-item', minHeight: 44, px: 2, py: 1,
        borderRadius: 2, bgcolor: '#eef6fb', color: '#075985', cursor: 'pointer', fontWeight: 700,
        '&:focus-visible': { outline: '3px solid #0284c7', outlineOffset: 2 } }}>
        {title}
      </Box>
      {hasOpened && (
        <Box sx={{ px: { xs: 1.5, sm: 2 }, pt: 2, '& figure': { mb: 2 } }}>
          <MermaidFigure chart={chart} title={title.replace(/を見る\s*$/, '')} onOpen={onOpen} fullHeight />
        </Box>
      )}
    </Box>
  );
};

const components: Components = {
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
  table: ({ node, ...props }) => <Box role="region" aria-label="プロジェクトの表" tabIndex={0} sx={{ overflowX: 'auto', my: 3 }}><table {...props} /></Box>,
  pre: ({ node, ...props }) => {
    const code = node?.children[0];
    if (code?.type === 'element' && code.tagName === 'code' &&
        Array.isArray(code.properties.className) && code.properties.className.includes('language-mermaid')) {
      const chart = code.children.map((child) => child.type === 'text' ? child.value : '').join('');
      const meta = code.data?.meta;
      const title = typeof meta === 'string' && meta.trim() ? meta : '図を見る';
      return <MermaidDisclosure chart={chart} title={title} />;
    }
    return <pre {...props} />;
  },
};

const ProjectMarkdown = ({ content, onOpen }: ProjectMarkdownProps) => (
  <Box sx={{ color: '#2e4358', fontSize: { xs: '0.95rem', sm: '1rem' }, lineHeight: 1.95, overflowWrap: 'anywhere',
    '& h1, & h2': { color: '#102a46', fontSize: { xs: '1.3rem', sm: '1.55rem' }, lineHeight: 1.6,
      mt: 5, mb: 2, pb: 1.5, borderBottom: '1px solid #cbd9e5' },
    '& > :first-child': { mt: 0 },
    '& h3': { color: '#123e60', fontSize: { xs: '1.1rem', sm: '1.2rem' }, lineHeight: 1.75,
      mt: 4, mb: 1.5, pl: 2, borderLeft: '3px solid #0284c7' },
    '& h4, & h5, & h6': { color: '#163550', fontSize: '1rem', mt: 3, mb: 1 },
    '& p': { mt: 0, mb: 2 }, '& strong': { color: '#163550', fontWeight: 700 },
    '& ul, & ol': { pl: 2.75, my: 2 }, '& li': { pl: 0.5, mb: 1.25 }, '& li::marker': { color: '#0284c7' },
    '& a': { color: '#0369a1', textUnderlineOffset: '3px' },
    '& code': { bgcolor: '#e8eff5', px: 0.5, borderRadius: 0.5, fontSize: '0.88em' },
    '& pre': { overflowX: 'auto', p: 2.5, borderRadius: 2, bgcolor: '#13263b', color: '#e3effb', lineHeight: 1.7 },
    '& pre code': { bgcolor: 'transparent', p: 0, color: 'inherit' },
    '& blockquote': { m: 0, my: 3, px: 3, py: 2, borderLeft: '3px solid #7db9d6', bgcolor: '#edf4f9' },
    '& blockquote p:last-child': { mb: 0 }, '& img': { maxWidth: '100%', height: 'auto' },
    '& table': { width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' },
    '& th, & td': { border: '1px solid #cbd9e5', px: 2, py: 1.25, textAlign: 'left', minWidth: 120 },
    '& th': { bgcolor: '#e9f1f7', color: '#163550' },
  }}>
    <OpenFigureContext.Provider value={onOpen}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{content}</ReactMarkdown>
    </OpenFigureContext.Provider>
  </Box>
);

export default ProjectMarkdown;
