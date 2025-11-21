import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getTasksByDate = async (date: Date) => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await prisma.task.findMany({
        where: {
            dueDate: {
                gte: startOfDay,
                lte: endOfDay,
            },
        },
        include: {
            phase: {
                include: {
                    goal: true,
                },
            },
        },
        orderBy: {
            createdAt: 'asc',
        },
    });
};

export const createTask = async (phaseId: string, title: string, date: Date) => {
    return await prisma.task.create({
        data: {
            title,
            phaseId,
            dueDate: date,
        },
    });
};

export const createPhase = async (goalId: string, title: string) => {
    return await prisma.phase.create({
        data: {
            title,
            goalId,
            status: 'PENDING',
        },
    });
};

export const getGoals = async () => {
    return await prisma.goal.findMany({
        include: {
            phases: true,
        },
    });
};

export const createGoal = async (title: string) => {
    return await prisma.goal.create({
        data: {
            title,
        },
    });
};

export const toggleTaskCompletion = async (taskId: string, isCompleted: boolean) => {
    return await prisma.task.update({
        where: { id: taskId },
        data: { isCompleted },
    });
};

export const deleteGoal = async (goalId: string) => {
    return await prisma.goal.delete({
        where: { id: goalId },
    });
};

export const deletePhase = async (phaseId: string) => {
    return await prisma.phase.delete({
        where: { id: phaseId },
    });
};

