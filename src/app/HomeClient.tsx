'use client';

import { Plus, Check, Square, Settings } from 'lucide-react';
import { ManageDialogWrapper } from '@/features/execution/components/ManageDialogWrapper';
import { NoteInput } from '@/features/notes/components/NoteInput';
import { useState } from 'react';

type Task = {
    id: string;
    title: string;
    isCompleted: boolean;
    dueDate: Date;
    phase: {
        title: string;
        goal: {
            title: string;
        };
    };
};

type Habit = {
    id: string;
    title: string;
    streak: number;
    completedToday: boolean;
};

type Note = {
    id: string;
    content: string;
    createdAt: Date;
};

type Goal = {
    id: string;
    title: string;
    phases: {
        id: string;
        title: string;
    }[];
};

type HomeClientProps = {
    tasks: Task[];
    habits: Habit[];
    notes: Note[];
    goals: Goal[];
    today: Date;
    addTask: (formData: FormData) => Promise<void>;
    addHabit: (formData: FormData) => Promise<void>;
    addNote: (formData: FormData) => Promise<void>;
    toggleTask: (taskId: string, isCompleted: boolean) => Promise<void>;
    toggleHabit: (habitId: string) => Promise<void>;
    addGoal: (formData: FormData) => Promise<void>;
    addPhase: (formData: FormData) => Promise<void>;
    removeGoal: (goalId: string) => Promise<void>;
    removePhase: (phaseId: string) => Promise<void>;
};

type TabType = 'plan' | 'routine' | 'dump';

export default function HomeClient({
    tasks,
    habits,
    notes,
    goals,
    today,
    addTask,
    addHabit,
    addNote,
    toggleTask,
    toggleHabit,
    addGoal,
    addPhase,
    removeGoal,
    removePhase,
}: HomeClientProps) {
    const [activeTab, setActiveTab] = useState<TabType>('plan');

    const todayDate = new Date(today);
    const todayFormatted = todayDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    // Get today's date in YYYY-MM-DD format for the date input default
    const getTodayInputValue = () => {
        const year = todayDate.getFullYear();
        const month = String(todayDate.getMonth() + 1).padStart(2, '0');
        const day = String(todayDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <main className="flex h-screen w-full bg-slate-50 text-slate-900 font-sans overflow-hidden flex-col md:flex-row">
            {/* Mobile Tab Navigation */}
            <div className="md:hidden flex border-b border-slate-200 bg-white">
                <button
                    onClick={() => setActiveTab('plan')}
                    className={`flex-1 py-3 px-4 text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'plan'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    Today's Plan
                </button>
                <button
                    onClick={() => setActiveTab('routine')}
                    className={`flex-1 py-3 px-4 text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'routine'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    Routine
                </button>
                <button
                    onClick={() => setActiveTab('dump')}
                    className={`flex-1 py-3 px-4 text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'dump'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    Brain Dump
                </button>
            </div>

            {/* Column 1: Execution */}
            <section className={`w-full md:w-1/3 h-full border-r border-slate-200 flex flex-col ${activeTab !== 'plan' ? 'hidden md:flex' : 'flex'}`}>
                <header className="p-6 border-b border-slate-200 flex items-start justify-between">
                    <div>
                        <h2 className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-1">Today's Plan</h2>
                        <h1 className="text-2xl font-bold tracking-tight">{todayFormatted}</h1>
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
                                await toggleTask(task.id, !task.isCompleted);
                            }}>
                                <button type="submit" className="mt-0.5 text-slate-400 hover:text-slate-900 transition-colors">
                                    {task.isCompleted ? <Check size={16} /> : <Square size={16} />}
                                </button>
                            </form>
                            <div className={task.isCompleted ? 'line-through text-slate-400' : ''}>
                                <p className="text-sm font-medium leading-none">{task.title}</p>
                                <p className="text-xs text-slate-500 mt-1">{task.phase.goal.title} / {task.phase.title}</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                    {new Date(task.dueDate) < new Date(today) && !task.isCompleted && (
                                        <span className="ml-2 text-red-500 font-semibold">OVERDUE</span>
                                    )}
                                </p>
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
                        <input
                            type="date"
                            name="dueDate"
                            defaultValue={getTodayInputValue()}
                            className="w-full bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900"
                            required
                        />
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
            <section className={`w-full md:w-1/3 h-full border-r border-slate-200 flex flex-col bg-slate-50/50 ${activeTab !== 'routine' ? 'hidden md:flex' : 'flex'}`}>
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
            <section className={`w-full md:w-1/3 h-full flex flex-col bg-white ${activeTab !== 'dump' ? 'hidden md:flex' : 'flex'}`}>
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
                            <p className="text-[10px] text-slate-300 mt-2" suppressHydrationWarning>{new Date(note.createdAt).toLocaleString()}</p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}
