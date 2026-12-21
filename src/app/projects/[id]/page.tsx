import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { Metadata } from 'next';
import ProjectDetailClient from '@/components/projects/ProjectDetailClient';
import type { ProjectDetail } from '@/components/projects/ProjectDetailContent';

const projectsDirectory = path.join(process.cwd(), '_contents/projects');

export async function generateStaticParams() {
  const fileNames = fs.readdirSync(projectsDirectory);
  return fileNames.map((fileName) => ({
    id: fileName.replace(/\.md$/, ''),
  }));
}

async function getProjectData(id: string) {
  const fullPath = path.join(projectsDirectory, `${id}.md`);
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const matterResult = matter(fileContents);

  return {
    id,
    content: matterResult.content,
    ...(matterResult.data as Omit<ProjectDetail, 'id' | 'content'>),
  };
}

export const generateMetadata = async ({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> => {
  const projectData = await getProjectData(params.id);
  const title = `${projectData.title} | UDKアセットデザイン`;
  const description =
    projectData.description ?? `${projectData.title}のプロジェクト詳細です。`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
      images: projectData.image ? [projectData.image] : undefined,
    },
  };
};

const ProjectPage = async ({ params }: { params: { id: string } }) => {
  const projectData = await getProjectData(params.id);

  return <ProjectDetailClient project={projectData} />;
};

export default ProjectPage;
