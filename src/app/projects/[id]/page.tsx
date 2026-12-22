import fs from 'fs';
import type { Metadata } from 'next';
import ProjectDetailClient from '@/components/projects/ProjectDetailClient';
import { getProject, projectsDirectory } from '@/lib/projects';

export async function generateStaticParams() {
  const fileNames = fs.readdirSync(projectsDirectory);
  return fileNames.map((fileName) => ({
    id: fileName.replace(/\.md$/, ''),
  }));
}

export const generateMetadata = async ({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> => {
  const projectData = getProject(params.id);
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

const ProjectPage = ({ params }: { params: { id: string } }) => {
  const projectData = getProject(params.id);

  return <ProjectDetailClient project={projectData} />;
};

export default ProjectPage;
