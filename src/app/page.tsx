import { getTasksByDate, createTask, createPhase, getGoals, toggleTaskCompletion, createGoal, deleteGoal, deletePhase } from '@/features/execution/services';
import { getHabits, toggleHabitCompletion, createHabit } from '@/features/habits/services';
import { getNotes, createNote } from '@/features/notes/services';
import { NoteInput } from '@/features/notes/components/NoteInput';
import { Plus, Check, Square, Settings } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { ManageDialogWrapper } from '@/features/execution/components/ManageDialogWrapper';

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
        if (title && phaseId) {
            await createTask(phaseId, title, new Date());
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
        <main className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Column 1: Execution */}
            <section className="w-1/3 h-full border-r border-slate-200 flex flex-col">
                <header className="p-6 border-b border-slate-200 flex items-start justify-between">
                    <div>
                        <h2 className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-1">Today's Plan</h2>
                        <h1 className="text-2xl font-bold tracking-tight">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
                    </div>
                    <ManageDialogWrapper
                        goals={goals}
                        createGoalAction={addGoal}
                        createPhaseAction={addPhase}
                        deleteGoalAction={removeGoal}
                        deletePhaseAction={removePhase}
                    />
                </header>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {tasks.map((task) => (
                        <div key={task.id} className="group flex items-start gap-3 p-3 border border-slate-200 hover:bg-slate-100 transition-colors">
                            <form action={async () => {
                                'use server';
                                await toggleTask(task.id, !task.isCompleted);
                            }}>
                                <button type="submit" className="mt-0.5 text-slate-400 hover:text-slate-900 transition-colors">
                                    {task.isCompleted ? <Check size={16} /> : <Square size={16} />}
                                </button>
                            </form>
                            <div className={task.isCompleted ? 'line-through text-slate-400' : ''}>
                                <p className="text-sm font-medium leading-none">{task.title}</p>
                                <p className="text-xs text-slate-500 mt-1">{task.phase.goal.title} / {task.phase.title}</p>
                            </div>
                        </div>
                    ))}
                    {tasks.length === 0 && (
                        <p className="text-sm text-slate-400 italic">No tasks for today.</p>
                    )}
                </div>
                <div className="p-6 border-t border-slate-200 bg-slate-50">
                    <form action={addTask} className="space-y-3">
                        <select name="phaseId" className="w-full bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900" required>
                            <option value="">Select Phase</option>
                            {goals.map(g => g.phases.map(p => (
                                <option key={p.id} value={p.id}>{g.title} - {p.title}</option>
                            )))}
                        </select>
                        <div className="flex gap-2">
                            <input type="text" name="title" placeholder="New Task..." className="flex-1 bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900" required />
                            <button type="submit" className="p-2 border border-slate-300 hover:bg-slate-900 hover:text-white transition-colors">
                                <Plus size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </section>

            {/* Column 2: Habits */}
            <section className="w-1/3 h-full border-r border-slate-200 flex flex-col bg-slate-50/50">
                <header className="p-6 border-b border-slate-200">
                    <h2 className="text-xs font-bold tracking-widest uppercase text-slate-500">Routine</h2>
                </header>
                <div className="flex-1 overflow-y-auto p-6 space-y-2">
                    {habits.map((habit) => (
                        <div key={habit.id} className="flex items-center justify-between p-3 border border-slate-200 bg-white">
                            <span className="text-sm font-medium">{habit.title}</span>
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-slate-400 font-mono">Streak: {habit.streak}</span>
                                <form action={async () => {
                                    'use server';
                                    await toggleHabit(habit.id);
                                }}>
                                    <button type="submit" className={`p-1 rounded-full ${habit.completedToday ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-300 hover:bg-slate-200'}`}>
                                        <Check size={14} />
                                    </button>
                                </form>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-6 border-t border-slate-200">
                    <form action={addHabit} className="flex gap-2">
                        <input type="text" name="title" placeholder="New Habit..." className="flex-1 bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900" required />
                        <button type="submit" className="p-2 border border-slate-300 hover:bg-slate-900 hover:text-white transition-colors">
                            <Plus size={16} />
                        </button>
                    </form>
                </div>
            </section>

            {/* Column 3: Notes */}
            <section className="w-1/3 h-full flex flex-col bg-white">
                <header className="p-6 border-b border-slate-200">
                    <h2 className="text-xs font-bold tracking-widest uppercase text-slate-500">Brain Dump</h2>
                </header>
                <div className="p-6 border-b border-slate-200">
                    <NoteInput action={addNote} />
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {notes.map((note) => (
                        <div key={note.id} className="text-sm text-slate-600 border-b border-slate-100 pb-3 last:border-0">
                            <p className="whitespace-pre-wrap">{note.content}</p>
                            <p className="text-[10px] text-slate-300 mt-2">{note.createdAt.toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
