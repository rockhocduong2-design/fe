'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import SearchBar from './SearchBar';

export default function HomeSearchSection() {
    const router = useRouter();

    const handleRedirectSearch = (searchData: { checkIn: string, checkOut: string, adults: number, children: number }) => {
        // Biến cục data thành chuỗi query trên URL (?checkIn=...&checkOut=...)
        const params = new URLSearchParams({
            checkIn: searchData.checkIn,
            checkOut: searchData.checkOut,
            adults: searchData.adults.toString(),
            children: searchData.children.toString(),
        });
        
        router.push(`/search?${params.toString()}`);
    };

    return (
        <SearchBar onSearch={handleRedirectSearch} />
    );
}