import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getNotes = async () => {
    return await prisma.note.findMany({
        orderBy: {
            createdAt: 'desc',
        },
        take: 20,
    });
};

export const createNote = async (content: string) => {
    return await prisma.note.create({
        data: {
            content,
        },
    });
};
