import { getTasksByDate, createTask, createPhase, getGoals, toggleTaskCompletion, createGoal, deleteGoal, deletePhase } from '@/features/execution/services';
import { getHabits, toggleHabitCompletion, createHabit } from '@/features/habits/services';
import { getNotes, createNote } from '@/features/notes/services';
import { revalidatePath } from 'next/cache';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
    const today = new Date();
    const tasks = await getTasksByDate(today);
    const habits = await getHabits();
    const notes = await getNotes();
    const goals = await getGoals();

    async function addTask(formData: FormData) {
        'use server';
        const title = formData.get('title') as string;
        const phaseId = formData.get('phaseId') as string;
        const dueDateStr = formData.get('dueDate') as string;

        if (title && phaseId && dueDateStr) {
            const dueDate = new Date(dueDateStr);
            // Set to end of day to include all of the selected date
            dueDate.setHours(23, 59, 59, 999);
            await createTask(phaseId, title, dueDate);
            revalidatePath('/');
        }
    }

    async function addHabit(formData: FormData) {
        'use server';
        const title = formData.get('title') as string;
        if (title) {
            await createHabit(title);
            revalidatePath('/');
        }
    }

    async function addNote(formData: FormData) {
        'use server';
        const content = formData.get('content') as string;
        if (content) {
            await createNote(content);
            revalidatePath('/');
        }
    }

    async function toggleTask(taskId: string, isCompleted: boolean) {
        'use server';
        await toggleTaskCompletion(taskId, isCompleted);
        revalidatePath('/');
    }

    async function toggleHabit(habitId: string) {
        'use server';
        await toggleHabitCompletion(habitId, new Date());
        revalidatePath('/');
    }

    async function addGoal(formData: FormData) {
        'use server';
        const title = formData.get('title') as string;
        if (title) {
            await createGoal(title);
            revalidatePath('/');
        }
    }

    async function addPhase(formData: FormData) {
        'use server';
        const title = formData.get('title') as string;
        const goalId = formData.get('goalId') as string;
        if (title && goalId) {
            await createPhase(goalId, title);
            revalidatePath('/');
        }
    }

    async function removeGoal(goalId: string) {
        'use server';
        await deleteGoal(goalId);
        revalidatePath('/');
    }

    async function removePhase(phaseId: string) {
        'use server';
        await deletePhase(phaseId);
        revalidatePath('/');
    }

    return (
        <HomeClient
            tasks={tasks}
            habits={habits}
            notes={notes}
            goals={goals}
            today={today}
            addTask={addTask}
            addHabit={addHabit}
            addNote={addNote}
            toggleTask={toggleTask}
            toggleHabit={toggleHabit}
            addGoal={addGoal}
            addPhase={addPhase}
            removeGoal={removeGoal}
            removePhase={removePhase}
        />
    );
}
