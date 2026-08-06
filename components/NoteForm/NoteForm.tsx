'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createNote, type CreateNoteDto } from '@/lib/api';
import type { NoteTag } from '@/types/note';
import { useNoteStore } from '@/lib/store/noteStore';

import css from './NoteForm.module.css';

interface NoteFormProps {
    onClose?: () => void;
}

const TAG_OPTIONS: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'];

export default function NoteForm({ onClose }: NoteFormProps) {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { draft, setDraft, clearDraft } = useNoteStore();

    const createMutation = useMutation({
        mutationFn: (newNote: CreateNoteDto) => createNote(newNote),
        onSuccess: () => {
            clearDraft();
            queryClient.invalidateQueries({ queryKey: ['notes'] });
            router.push('/notes/filter/all');
        },
    });

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setDraft({ [name]: value });
    };

    const handleSubmitAction = (formData: FormData) => {
        const title = (formData.get('title') as string)?.trim();
        const content = (formData.get('content') as string)?.trim();
        const tag = formData.get('tag') as NoteTag;

        if (!title || !tag) {
            return;
        }

        createMutation.mutate({ title, content, tag });
    };

    const handleCancel = () => {
        if (onClose) {
            onClose();
        } else {
            router.back();
        }
    };

    return (
        <form action={handleSubmitAction} className={css.form}>
            <div className={css.formGroup}>
                <label htmlFor="title">Title</label>
                <input
                    id="title"
                    type="text"
                    name="title"
                    value={draft.title}
                    onChange={handleChange}
                    required
                    minLength={3}
                    maxLength={50}
                    className={css.input}
                    placeholder="Enter note title..."
                />
            </div>

            <div className={css.formGroup}>
                <label htmlFor="tag">Tag</label>
                <select
                    id="tag"
                    name="tag"
                    value={draft.tag}
                    onChange={handleChange}
                    className={css.select}
                >
                    {TAG_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            </div>

            <div className={css.formGroup}>
                <label htmlFor="content">Content</label>
                <textarea
                    id="content"
                    name="content"
                    value={draft.content}
                    onChange={handleChange}
                    rows={8}
                    maxLength={500}
                    className={css.textarea}
                    placeholder="Enter note content..."
                />
            </div>

            <div className={css.actions}>
                <button
                    type="button"
                    className={css.cancelButton}
                    onClick={handleCancel}
                    disabled={createMutation.isPending}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className={css.submitButton}
                    disabled={createMutation.isPending}
                >
                    {createMutation.isPending ? 'Creating...' : 'Create note'}
                </button>
            </div>
        </form>
    );
}