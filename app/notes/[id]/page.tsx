import type { Metadata } from 'next';
import { QueryClient, dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { fetchNoteById } from '@/lib/api';
import NoteDetailsClient from './NoteDetails.client';

interface Props {
    params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;

    try {
        const note = await fetchNoteById(id);

        if (!note) {
            return {
                title: 'Note Not Found | NoteHub',
                description: 'The requested note could not be found.',
            };
        }

        const title = `${note.title} | NoteHub`;
        const description = note.content
            ? note.content.slice(0, 150)
            : `Details for note: ${note.title}`;
        const url = `https://notehub.com/notes/${id}`;

        return {
            title,
            description,
            openGraph: {
                title,
                description,
                url,
                images: [
                    {
                        url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
                        width: 1200,
                        height: 630,
                        alt: note.title,
                    },
                ],
            },
        };
    } catch {
        return {
            title: 'Note Details | NoteHub',
            description: 'View note details on NoteHub.',
        };
    }
}

export default async function NoteDetailsPage({ params }: Props) {
    const { id } = await params;
    const queryClient = new QueryClient();

    await queryClient.prefetchQuery({
        queryKey: ['note', id],
        queryFn: () => fetchNoteById(id),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <NoteDetailsClient />
        </HydrationBoundary>
    );
}