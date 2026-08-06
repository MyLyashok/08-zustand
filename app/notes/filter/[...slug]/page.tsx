import type { Metadata } from 'next';
import { QueryClient, dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api';
import NotesClient from './Notes.client';

interface NotesPageProps {
    params: Promise<{
        slug?: string[];
    }>;
}

export async function generateMetadata({ params }: NotesPageProps): Promise<Metadata> {
    const { slug } = await params;
    const tag = slug?.[0] ?? 'all';

    const formattedTag =
        tag === 'all'
            ? 'All Notes'
            : tag.charAt(0).toUpperCase() + tag.slice(1) + ' Notes';

    const title = `${formattedTag} | NoteHub`;
    const description = `Browse and manage your notes filtered by tag: ${tag}.`;
    const url = `https://notehub.com/notes/filter/${tag}`;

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
                    alt: `NoteHub ${formattedTag}`,
                },
            ],
        },
    };
}

export default async function NotesPage({ params }: NotesPageProps) {
    const { slug } = await params;
    const tag = slug?.[0] ?? 'all';

    const queryClient = new QueryClient();

    await queryClient.prefetchQuery({
        queryKey: ['notes', tag],
        queryFn: () => fetchNotes(tag),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <NotesClient tag={tag} />
        </HydrationBoundary>
    );
}