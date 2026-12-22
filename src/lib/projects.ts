import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { ProjectDetail } from '@/components/projects/ProjectDetailContent';
import { expandYtFactoryPlaceholders, loadYtFactorySummary } from './ytFactorySummary';

export const projectsDirectory = path.join(process.cwd(), '_contents/projects');

type ProjectFrontmatter = Omit<ProjectDetail, 'id' | 'content'> & { date: string };

export const getProject = (id: string) => {
  const fullPath = path.join(projectsDirectory, `${id}.md`);
  const { content, data } = matter(fs.readFileSync(fullPath, 'utf8'));
  const project = { id, content, ...(data as ProjectFrontmatter) };

  if (id === 'yt-factory') {
    const summary = loadYtFactorySummary();
    return {
      ...project,
      content: expandYtFactoryPlaceholders(content, summary),
      architectureMermaid: summary.architectureMermaid,
    };
  }

  return project;
};
