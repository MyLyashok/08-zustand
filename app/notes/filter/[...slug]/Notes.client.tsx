'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api';
import NoteList from '@/components/NoteList/NoteList';
import SearchBox from '@/components/SearchBox/SearchBox';
import Pagination from '@/components/Pagination/Pagination';
import css from './NotesPage.module.css';

interface NotesClientProps {
    tag?: string;
}

function useDebounce<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

export default function NotesClient({ tag }: NotesClientProps) {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const debouncedSearch = useDebounce(search, 500);
    const prevTagRef = useRef(tag);

    useEffect(() => {
        if (prevTagRef.current !== tag) {
            setPage(1);
            prevTagRef.current = tag;
        }
    }, [tag]);

    const { data, isLoading, isError } = useQuery({
        queryKey: ['notes', debouncedSearch, page, tag],
        queryFn: () => fetchNotes(debouncedSearch, page, tag),
        placeholderData: keepPreviousData,
        refetchOnMount: false,
    });

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const notes = data?.notes ?? [];
    const totalPages = data?.totalPages ?? 1;

    return (
        <main className={css.main}>
            <div className={css.container}>
                <div className={css.topBar}>
                    <h1 className={css.title}>My Notes</h1>
                    <Link href="/notes/action/create" className={css.createBtn}>
                        Create Note +
                    </Link>
                </div>

                <SearchBox value={search} onChange={handleSearchChange} />

                {isLoading && <p>Loading, please wait...</p>}
                {isError && <p>Something went wrong.</p>}

                {!isLoading && !isError && (
                    <>
                        <NoteList notes={notes} />
                        {totalPages > 1 && (
                            <Pagination
                                pageCount={totalPages}
                                currentPage={page}
                                onPageChange={(newPage) => setPage(newPage)}
                            />
                        )}
                    </>
                )}
            </div>
        </main>
    );
}