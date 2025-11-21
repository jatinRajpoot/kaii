'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { ManageDialog } from './ManageDialog';

type Goal = {
    id: string;
    title: string;
    phases: Phase[];
    createdAt: Date;
};

type Phase = {
    id: string;
    title: string;
    status: string;
    goalId: string;
    createdAt: Date;
};

interface ManageDialogWrapperProps {
    goals: Goal[];
    createGoalAction: (formData: FormData) => Promise<void>;
    createPhaseAction: (formData: FormData) => Promise<void>;
    deleteGoalAction: (goalId: string) => Promise<void>;
    deletePhaseAction: (phaseId: string) => Promise<void>;
}

export function ManageDialogWrapper({
    goals,
    createGoalAction,
    createPhaseAction,
    deleteGoalAction,
    deletePhaseAction,
}: ManageDialogWrapperProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="p-2 border border-slate-300 hover:bg-slate-900 hover:text-white transition-colors"
                title="Manage Goals & Phases"
            >
                <Settings size={16} />
            </button>
            {isOpen && (
                <ManageDialog
                    goals={goals}
                    onClose={() => setIsOpen(false)}
                    createGoalAction={createGoalAction}
                    createPhaseAction={createPhaseAction}
                    deleteGoalAction={deleteGoalAction}
                    deletePhaseAction={deletePhaseAction}
                />
            )}
        </>
    );
}
