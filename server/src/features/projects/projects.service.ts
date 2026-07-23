import { prisma } from '../../prisma';
import { ApiError } from '../../shared/ApiError';
import { updateWithVersion } from '../../shared/optimisticUpdate';
import { findOrCreateTags } from '../technologyTags/tags.service';

const projectInclude = { tags: { include: { tag: true } } } as const;

export function listOwnProjects(candidateId: string) {
  return prisma.project.findMany({
    where: { candidateId },
    include: projectInclude,
    orderBy: { startDate: 'desc' },
  });
}

interface ProjectInput {
  name: string;
  startDate: Date;
  endDate?: Date;
  description: string;
  tagNames: string[];
}

export async function createProject(candidateId: string, input: ProjectInput) {
  const tags = await findOrCreateTags(input.tagNames);

  return prisma.project.create({
    data: {
      candidateId,
      name: input.name,
      startDate: input.startDate,
      endDate: input.endDate,
      description: input.description,
      tags: { create: tags.map((tag) => ({ tagId: tag.id })) },
    },
    include: projectInclude,
  });
}

interface UpdateProjectInput extends ProjectInput {
  id: string;
  candidateId: string;
  expectedVersion: number;
}

export async function updateProject(input: UpdateProjectInput) {
  const tags = await findOrCreateTags(input.tagNames);

  // Scalar fields go through the optimistic-lock helper; retagging is a separate
  // step in the same transaction since updateMany can't express a nested relation write.
  await prisma.$transaction(async (tx) => {
    await updateWithVersion(
      tx.project,
      { id: input.id, candidateId: input.candidateId },
      input.expectedVersion,
      { name: input.name, startDate: input.startDate, endDate: input.endDate, description: input.description },
    );
    await tx.projectTag.deleteMany({ where: { projectId: input.id } });
    await tx.projectTag.createMany({ data: tags.map((tag) => ({ projectId: input.id, tagId: tag.id })) });
  });
}

export async function deleteProject(id: string, candidateId: string) {
  const result = await prisma.project.deleteMany({ where: { id, candidateId } });
  if (result.count === 0) {
    throw new ApiError(404, 'Project not found');
  }
}
