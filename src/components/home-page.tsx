'use client';

import { useState, useMemo, useRef } from 'react';
import { Avatar } from '@/components/avatar'
import { Badge } from '@/components/badge'
import { Divider } from '@/components/divider'
import { Heading, Subheading } from '@/components/heading'
import { Button } from '@/components/button'
import { PlayIcon, PauseIcon, ArrowDownCircleIcon, ChevronDownIcon } from '@heroicons/react/20/solid'
import {
  Dropdown,
  DropdownButton,
  DropdownMenu,
  DropdownItem,
} from '@/components/dropdown'
import clsx from 'clsx'
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '@/components/table'

// Interface for SoundClip
interface SoundClip {
  id: string;
  title: string;
  type: string;
  category: string;
  duration: string;
  audioSrc: string;
}

// Sound data is now derived from the files found in public/sounds
const soundFiles = [
  { name: 'click-1.mp3', type: 'Click', category: 'Interaction Sounds' },
  { name: 'click-2.mp3', type: 'Click', category: 'Interaction Sounds' },
  { name: 'click-3.wav', type: 'Click', category: 'Interaction Sounds' }, // Assuming .wav is fine, or adjust type/category as needed
];

const soundClips: SoundClip[] = soundFiles.map((file, index) => ({
  id: String(index + 1), // Using index for unique ID for this static list
  // Derive title from filename: "click-1.mp3" -> "Click 1"
  title: file.name.split('.')[0].replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
  type: file.type,
  category: file.category,
  duration: '0:01', // Placeholder duration, can be fetched later if needed
  audioSrc: `/sounds/${file.name}`,
}));

const ALL_CATEGORIES_VALUE = "All";

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES_VALUE);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  // soundClips is now directly defined above and used here

  const categoriesForFilter = useMemo(() => {
    const uniqueCategories = new Set(soundClips.map(clip => clip.category));
    return [ALL_CATEGORIES_VALUE, ...Array.from(uniqueCategories).sort()];
  }, []); // Dependency array is empty as soundClips is stable top-level const

  const filteredClips = useMemo(() => {
    if (selectedCategory === ALL_CATEGORIES_VALUE) {
      return soundClips;
    }
    return soundClips.filter(clip => clip.category === selectedCategory);
  }, [selectedCategory]); // Dependency on selectedCategory; soundClips is stable

  const selectedCategoryLabel = selectedCategory === ALL_CATEGORIES_VALUE ? "All Categories" : selectedCategory;

  const handlePlayPause = (clip: SoundClip) => {
    if (audioRef.current) {
      if (playingClipId === clip.id) {
        audioRef.current.pause();
        setPlayingClipId(null);
      } else {
        audioRef.current.src = clip.audioSrc;
        audioRef.current.play().catch(error => {
          console.error("Error playing audio:", error);
          setPlayingClipId(null);
        });
        setPlayingClipId(clip.id);
      }
    }
  };

  const handleDownload = (clip: SoundClip) => {
    const link = document.createElement('a');
    link.href = clip.audioSrc;
    const filename = clip.audioSrc.split('/').pop();
    link.setAttribute('download', filename || `${clip.title.replace(/ /g, '_')}.mp3`); // Fallback filename
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    link.remove(); // Ensure it's gone
  };

  return (
    <>
      <div className="flex flex-col items-start gap-y-4 mb-8 sm:flex-row sm:items-center sm:justify-between">
        <Heading>Sound Effects</Heading>
        <div className="w-full sm:w-auto sm:min-w-[240px]">
          <Dropdown>
            <DropdownButton as={Button} outline className="w-full justify-between">
              <span>{selectedCategoryLabel}</span>
              <ChevronDownIcon className="size-5 fill-zinc-500 group-data-[hover]:fill-zinc-600 dark:fill-zinc-400 dark:group-data-[hover]:fill-zinc-300" />
            </DropdownButton>
            <DropdownMenu className="min-w-[--button-width]">
              {categoriesForFilter.map(categoryValue => (
                <DropdownItem
                  key={categoryValue}
                  onClick={() => setSelectedCategory(categoryValue)}
                  className={clsx(
                    "text-left",
                    selectedCategory === categoryValue && 'bg-blue-100 dark:bg-blue-700/30'
                  )}
                >
                  {categoryValue === ALL_CATEGORIES_VALUE ? "All Categories" : categoryValue}
                </DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>
        </div>
      </div>

      {filteredClips.length > 0 ? (
        <Table dense striped className="mt-8">
          <TableHead>
            <TableRow>
              <TableHeader>Name</TableHeader>
              <TableHeader className="w-auto px-2 text-center">Play</TableHeader>
              <TableHeader className="w-auto px-2 text-center">Download</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredClips.map((clip) => (
              <TableRow key={clip.id}>
                <TableCell>
                  <span className="block truncate" title={clip.title}>
                    {clip.title}
                  </span>
                </TableCell>
                <TableCell className="text-center">
                  <Button plain onClick={() => handlePlayPause(clip)} className="w-24 justify-center cursor-pointer">
                    <span data-slot="icon" aria-hidden="true">
                      {playingClipId === clip.id ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
                    </span>
                    {playingClipId === clip.id ? 'Pause' : 'Play'}
                  </Button>
                </TableCell>
                <TableCell className="text-center">
                  <Button plain onClick={() => handleDownload(clip)} className="justify-center cursor-pointer">
                    <span data-slot="icon" aria-hidden="true"><ArrowDownCircleIcon className="size-4" /></span>
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="mt-8 text-center text-zinc-500 dark:text-zinc-400">
          No sound clips found for "{selectedCategory === ALL_CATEGORIES_VALUE ? "any category" : selectedCategory}".
        </p>
      )}
      <audio
        ref={audioRef}
        onEnded={() => setPlayingClipId(null)}
        onError={() => {
          console.error("Error with audio element");
          setPlayingClipId(null);
        }}
      />
    </>
  );
}
