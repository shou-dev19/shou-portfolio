'use client';

import { Dialog, Box, Typography, IconButton, DialogContent, useMediaQuery, useTheme } from '@mui/material';
import { Close } from '@mui/icons-material';
import { ProjectDetailBody, ProjectDetailHeader, type ProjectDetail } from './projects/ProjectDetailContent';

interface ProjectModalProps {
  project: ProjectDetail;
  onClose: () => void;
}

const ProjectModal = ({ project, onClose }: ProjectModalProps) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="lg" fullScreen={fullScreen}
      aria-labelledby="project-dialog-title" aria-describedby={project.description ? 'project-dialog-summary' : undefined}
      PaperProps={{ sx: { borderRadius: { xs: 0, sm: 3 }, maxHeight: { sm: '92dvh' }, bgcolor: '#f8fafc' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2,
        px: { xs: 2, sm: 4 }, py: 1.25, borderBottom: '1px solid #dce4ed', bgcolor: 'white', flexShrink: 0 }}>
        <Typography variant="overline" sx={{ color: '#52657b', letterSpacing: '0.14em', fontWeight: 700 }}>
          PROJECT / プロジェクト詳細
        </Typography>
        <IconButton autoFocus aria-label="プロジェクト詳細を閉じる" onClick={onClose} sx={{ color: '#233c57', width: 44, height: 44 }}>
          <Close />
        </IconButton>
      </Box>
      <DialogContent sx={{ p: 0, scrollBehavior: 'auto' }}>
        <ProjectDetailHeader project={project} inDialog />
        <ProjectDetailBody project={project} inDialog />
      </DialogContent>
    </Dialog>
  );
};

export default ProjectModal;
