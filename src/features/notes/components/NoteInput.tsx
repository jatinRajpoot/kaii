'use client';

import { useRef } from 'react';

interface NoteInputProps {
    action: (formData: FormData) => Promise<void>;
}

export function NoteInput({ action }: NoteInputProps) {
    const formRef = useRef<HTMLFormElement>(null);

    return (
        <form
            ref={formRef}
            action={async (formData) => {
                await action(formData);
                formRef.current?.reset();
            }}
        >
            <textarea
                name="content"
                placeholder="Capture thought..."
                className="w-full h-24 bg-slate-50 p-3 text-sm border border-slate-200 focus:outline-none focus:border-slate-900 resize-none"
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                    }
                }}
            />
        </form>
    );
}
