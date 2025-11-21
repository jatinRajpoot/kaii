import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to normalize date to start of day
const normalizeDate = (date: Date): Date => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
};

// Calculate streak based on consecutive completions
const calculateStreak = (completions: { date: Date }[]): number => {
    if (completions.length === 0) return 0;

    // Sort completions by date descending (most recent first)
    const sortedDates = completions
        .map(c => normalizeDate(c.date).getTime())
        .sort((a, b) => b - a);

    const today = normalizeDate(new Date()).getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;

    let streak = 0;
    let expectedDate = today;

    for (const completionTime of sortedDates) {
        if (completionTime === expectedDate) {
            streak++;
            expectedDate -= oneDayMs;
        } else if (completionTime < expectedDate) {
            // Gap found, streak broken
            break;
        }
    }

    return streak;
};

export const getHabits = async () => {
    const habits = await prisma.habit.findMany({
        include: {
            completions: {
                orderBy: {
                    date: 'desc',
                },
            },
        },
        orderBy: {
            createdAt: 'asc',
        },
    });

    // Calculate streak and today's completion status for each habit
    const today = normalizeDate(new Date());

    return habits.map((habit: { id: string; title: string; createdAt: Date; completions: { date: Date }[] }) => ({
        id: habit.id,
        title: habit.title,
        createdAt: habit.createdAt,
        streak: calculateStreak(habit.completions),
        completedToday: habit.completions.some(
            (c: { date: Date }) => normalizeDate(c.date).getTime() === today.getTime()
        ),
    }));
};

export const createHabit = async (title: string) => {
    return await prisma.habit.create({
        data: {
            title,
        },
    });
};

export const toggleHabitCompletion = async (habitId: string, date: Date) => {
    const normalizedDate = normalizeDate(date);
    const today = normalizeDate(new Date());

    // Only allow toggling for today
    if (normalizedDate.getTime() !== today.getTime()) {
        throw new Error('Can only toggle completion for today');
    }

    // Check if completion exists for this date
    const existing = await prisma.habitCompletion.findUnique({
        where: {
            habitId_date: {
                habitId,
                date: normalizedDate,
            },
        },
    });

    if (existing) {
        // Untick - delete the completion
        await prisma.habitCompletion.delete({
            where: {
                id: existing.id,
            },
        });
    } else {
        // Tick - create the completion
        await prisma.habitCompletion.create({
            data: {
                habitId,
                date: normalizedDate,
            },
        });
    }
};
