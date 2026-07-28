
'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { fetchNoteById } from '@/lib/api';
import Modal from '@/components/Modal/Modal';
import css from './NotePreview.module.css';

interface NotePreviewClientProps {
    id: string;
}

export default function NotePreviewClient({ id }: NotePreviewClientProps) {
    const router = useRouter();

    const { data: note, isLoading, isError } = useQuery({
        queryKey: ['note', id],
        queryFn: () => fetchNoteById(id),
        refetchOnMount: false,
    });

    const handleClose = () => {
        router.back();
    };

    return (
        <Modal isOpen={true} onClose={handleClose}>
            <div className={css.container}>
                {isLoading && <p>Loading note...</p>}
                {isError && <p>Failed to load note details.</p>}

                {note && (
                    <article className={css.content}>
                        <span className={css.tag}>{note.tag}</span>
                        <h2 className={css.title}>{note.title}</h2>
                        <p className={css.text}>{note.content}</p>
                        {note.createdAt && (
                            <span className={css.date}>
                                {new Date(note.createdAt).toLocaleDateString()}
                            </span>
                        )}
                    </article>
                )}
            </div>
        </Modal>
    );
}