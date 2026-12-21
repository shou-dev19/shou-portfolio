'use client';

import { Box, Button, Container } from '@mui/material';
import { ProjectDetailBody, ProjectDetailHeader, type ProjectDetail } from './ProjectDetailContent';

const ProjectDetailClient = ({ project }: { project: ProjectDetail }) => (
  <Container maxWidth="lg" sx={{ py: { xs: 4, sm: 6 } }}>
    <Box component="article" sx={{ bgcolor: '#f8fafc', border: '1px solid #dce4ed', borderRadius: 3, overflow: 'hidden' }}>
      <ProjectDetailHeader project={project} />
      <ProjectDetailBody project={project} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, px: { xs: 2.5, sm: 5, md: 7 },
        py: 3, borderTop: '1px solid #dce4ed', bgcolor: 'white' }}>
        <Button variant="contained" color="primary" href="/portfolio/#contact">お仕事のご相談</Button>
        <Button variant="outlined" href="/portfolio/#projects" sx={{ textTransform: 'none' }}>Projects一覧に戻る</Button>
      </Box>
    </Box>
  </Container>
);

export default ProjectDetailClient;
