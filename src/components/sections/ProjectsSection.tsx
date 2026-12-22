import React from 'react';
import { Box, Typography } from '@mui/material';
import fs from 'fs';
import { getProject, projectsDirectory } from '@/lib/projects';
import ProjectListClient from '../ProjectListClient';

const getSortedProjectsData = () => {
  const fileNames = fs.readdirSync(projectsDirectory);
  const allProjectsData = fileNames.map((fileName) => getProject(fileName.replace(/\.md$/, '')));

  return allProjectsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1;
    } else {
      return -1;
    }
  });
};

const ProjectsSection = () => {
  const allProjectsData = getSortedProjectsData();

  return (
    <Box sx={{ py: 4, px: { xs: 0, md: 2, lg: 4 }, maxWidth: 1360, mx: 'auto' }}>
      <Typography variant="h4" component="h2" gutterBottom sx={{ textAlign: 'center', mb: 4, color: 'white' }}>
        Projects
      </Typography>
      <ProjectListClient projects={allProjectsData} />
    </Box>
  );
};

export default ProjectsSection;
