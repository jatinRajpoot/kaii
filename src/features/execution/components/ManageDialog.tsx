'use client';

import { useState } from 'react';
import { Plus, X, Trash2, Target, Layers } from 'lucide-react';

type Goal = {
    id: string;
    title: string;
    phases: Phase[];
};

type Phase = {
    id: string;
    title: string;
    status: string;
};

interface ManageDialogProps {
    goals: Goal[];
    onClose: () => void;
    createGoalAction: (formData: FormData) => Promise<void>;
    createPhaseAction: (formData: FormData) => Promise<void>;
    deleteGoalAction: (goalId: string) => Promise<void>;
    deletePhaseAction: (phaseId: string) => Promise<void>;
}

export function ManageDialog({
    goals,
    onClose,
    createGoalAction,
    createPhaseAction,
    deleteGoalAction,
    deletePhaseAction,
}: ManageDialogProps) {
    const [activeTab, setActiveTab] = useState<'goals' | 'phases'>('goals');
    const [selectedGoalId, setSelectedGoalId] = useState<string>('');

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="text-lg font-bold tracking-tight">Manage Goals & Phases</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('goals')}
                        className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'goals'
                                ? 'border-b-2 border-slate-900 text-slate-900'
                                : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Target size={16} />
                            Goals
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('phases')}
                        className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${activeTab === 'phases'
                                ? 'border-b-2 border-slate-900 text-slate-900'
                                : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Layers size={16} />
                            Phases
                        </div>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'goals' ? (
                        <div className="space-y-4">
                            {/* Create Goal Form */}
                            <form action={createGoalAction} className="flex gap-2 pb-4 border-b border-slate-200">
                                <input
                                    type="text"
                                    name="title"
                                    placeholder="New Goal..."
                                    className="flex-1 bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900"
                                    required
                                />
                                <button
                                    type="submit"
                                    className="p-2 border border-slate-300 hover:bg-slate-900 hover:text-white transition-colors"
                                >
                                    <Plus size={16} />
                                </button>
                            </form>

                            {/* Goals List */}
                            {goals.length === 0 ? (
                                <p className="text-sm text-slate-400 italic text-center py-8">No goals yet. Create one above!</p>
                            ) : (
                                <div className="space-y-2">
                                    {goals.map((goal) => (
                                        <div key={goal.id} className="border border-slate-200 p-4 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-sm">{goal.title}</h3>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        {goal.phases.length} phase{goal.phases.length !== 1 ? 's' : ''}
                                                    </p>
                                                </div>
                                                <form action={async () => await deleteGoalAction(goal.id)}>
                                                    <button
                                                        type="submit"
                                                        className="text-slate-300 hover:text-red-500 transition-colors"
                                                        onClick={(e) => {
                                                            if (!confirm(`Delete "${goal.title}" and all its phases?`)) {
                                                                e.preventDefault();
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </form>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Create Phase Form */}
                            <form action={createPhaseAction} className="space-y-3 pb-4 border-b border-slate-200">
                                <select
                                    name="goalId"
                                    value={selectedGoalId}
                                    onChange={(e) => setSelectedGoalId(e.target.value)}
                                    className="w-full bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900"
                                    required
                                >
                                    <option value="">Select Goal...</option>
                                    {goals.map((goal) => (
                                        <option key={goal.id} value={goal.id}>
                                            {goal.title}
                                        </option>
                                    ))}
                                </select>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="New Phase..."
                                        className="flex-1 bg-transparent border-b border-slate-300 py-2 text-sm focus:outline-none focus:border-slate-900"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="p-2 border border-slate-300 hover:bg-slate-900 hover:text-white transition-colors"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>
                            </form>

                            {/* Phases List */}
                            {goals.length === 0 ? (
                                <p className="text-sm text-slate-400 italic text-center py-8">Create a goal first!</p>
                            ) : goals.every(g => g.phases.length === 0) ? (
                                <p className="text-sm text-slate-400 italic text-center py-8">No phases yet. Create one above!</p>
                            ) : (
                                <div className="space-y-4">
                                    {goals.map((goal) =>
                                        goal.phases.length > 0 ? (
                                            <div key={goal.id}>
                                                <h4 className="text-xs font-bold tracking-widest uppercase text-slate-500 mb-2">
                                                    {goal.title}
                                                </h4>
                                                <div className="space-y-2">
                                                    {goal.phases.map((phase) => (
                                                        <div
                                                            key={phase.id}
                                                            className="border border-slate-200 p-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                                                        >
                                                            <div>
                                                                <p className="text-sm font-medium">{phase.title}</p>
                                                                <p className="text-xs text-slate-400 mt-0.5">{phase.status}</p>
                                                            </div>
                                                            <form action={async () => await deletePhaseAction(phase.id)}>
                                                                <button
                                                                    type="submit"
                                                                    className="text-slate-300 hover:text-red-500 transition-colors"
                                                                    onClick={(e) => {
                                                                        if (!confirm(`Delete phase "${phase.title}"?`)) {
                                                                            e.preventDefault();
                                                                        }
                                                                    }}
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </form>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : null
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
