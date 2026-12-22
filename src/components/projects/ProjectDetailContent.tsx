import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { GitHub, Launch } from '@mui/icons-material';
import MermaidFigure from './MermaidFigure';
import ProjectImage from './ProjectImage';
import ProjectImageViewer, { type ProjectFigure } from './ProjectImageViewer';
import ProjectMarkdown from './ProjectMarkdown';

export interface ProjectDetail {
  id: string;
  title: string;
  date?: string;
  description?: string;
  content: string;
  github?: string;
  demo?: string;
  image?: string;
  flowImage?: string;
  architectureImage?: string;
  architectureMermaid?: string;
  deployFlowImage?: string;
}

interface ProjectDetailHeaderProps {
  project: ProjectDetail;
  inDialog?: boolean;
}

export const ProjectDetailHeader = ({ project, inDialog = false }: ProjectDetailHeaderProps) => (
  <Box sx={{ px: { xs: 2.5, sm: 5, md: 7 }, pt: { xs: 3, sm: 5 }, pb: 4, bgcolor: 'white' }}>
    <Typography id={inDialog ? 'project-dialog-title' : undefined} component={inDialog ? 'h2' : 'h1'}
      sx={{ color: '#102a46', fontSize: { xs: '1.55rem', sm: '2.1rem' }, lineHeight: 1.5,
        fontWeight: 700, letterSpacing: '-0.025em', overflowWrap: 'anywhere', mb: 2 }}>
      {project.title}
    </Typography>
    {!inDialog && project.date && (
      <Typography component="time" dateTime={project.date}
        sx={{ display: 'block', color: '#52657b', fontSize: '0.875rem', mb: 2 }}>
        {project.date}
      </Typography>
    )}
    {project.description && (
      <Typography id={inDialog ? 'project-dialog-summary' : undefined} sx={{ color: '#4b6076', lineHeight: 1.95, maxWidth: '52em' }}>
        {project.description}
      </Typography>
    )}
    {(project.github || project.demo || inDialog) && (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 3 }}>
        {project.github && <Button variant="outlined" startIcon={<GitHub />} href={project.github} target="_blank" rel="noopener noreferrer">GitHub</Button>}
        {project.demo && <Button variant="contained" startIcon={<Launch />} href={project.demo} target="_blank" rel="noopener noreferrer">デモを見る</Button>}
        {inDialog && <Button variant="outlined" href={`/portfolio/projects/${encodeURIComponent(project.id)}`}>個別ページで見る</Button>}
      </Box>
    )}
  </Box>
);

export const ProjectDetailBody = ({ project, inDialog = false }: ProjectDetailHeaderProps) => {
  const [selectedFigure, setSelectedFigure] = useState<ProjectFigure | null>(null);
  const heading = inDialog ? 'h3' : 'h2';
  const diagrams = [
    { src: project.flowImage, title: '制作の流れ' },
    { src: project.architectureImage, title: 'システムアーキテクチャ' },
  ];

  return (
    <>
      <Box sx={{ px: { xs: 2.5, sm: 5, md: 7 }, py: { xs: 3, sm: 4 } }}>
        {diagrams.map(({ src, title }) => src && (
          <ProjectImage key={title} figure={{ src, title }} heading={heading} onOpen={setSelectedFigure} />
        ))}
        {project.architectureMermaid && (
          <MermaidFigure chart={project.architectureMermaid} title="システム構成" heading={heading} onOpen={setSelectedFigure} />
        )}
        {project.deployFlowImage && (
          <ProjectImage figure={{ src: project.deployFlowImage, title: 'CI/CDワークフロー' }}
            heading={heading} onOpen={setSelectedFigure} />
        )}
        <Box sx={{ maxWidth: '48rem', mx: 'auto', my: { xs: 3, sm: 5 } }}>
          <ProjectMarkdown content={project.content} onOpen={setSelectedFigure} />
        </Box>
        {project.image && (
          <ProjectImage figure={{ src: project.image, title: 'プロジェクトイメージ' }}
            heading={heading} onOpen={setSelectedFigure} />
        )}
      </Box>
      {selectedFigure && <ProjectImageViewer figure={selectedFigure} onClose={() => setSelectedFigure(null)} />}
    </>
  );
};
