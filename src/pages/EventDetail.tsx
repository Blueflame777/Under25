import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  PlayCircle,
  Trophy,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { EventItem } from '../types/database';
import { Countdown } from '../components/Countdown';
import {
  resolveEventStatus,
  toDirectImageUrl,
  toEmbedVideoUrl,
} from '../utils/media';

export const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const { data } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .single();
      if (data) setEvent(data as EventItem);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center font-display text-xl font-bold">
        Loading event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-extrabold">Event not found</h1>
        <Link to="/" className="btn-primary">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>
    );
  }

  const status = resolveEventStatus(event.event_date, event.status);
  const deadlinePassed =
    Boolean(event.deadline) &&
    new Date(event.deadline as string).getTime() < Date.now();
  const links = Array.isArray(event.important_links) ? event.important_links : [];
  const winners = Array.isArray(event.winners) ? event.winners : [];
  const media = Array.isArray(event.media_gallery) ? event.media_gallery : [];

  const photos = media.filter((m) => m.type === 'photo');
  const videos = media.filter((m) => m.type === 'video');
  const albums = media.filter((m) => m.type === 'album');

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-[#FF5500]"
      >
        <ArrowLeft size={16} /> Back to All Events
      </Link>

      {/* HERO POSTER & CORE DETAILS */}
      <article className="u25-card overflow-hidden rounded-3xl bg-white dark:bg-[#141414]">
        {event.poster_url && (
          <div className="relative h-64 sm:h-96 w-full border-b-2 border-[#0A0A0A]/15 dark:border-white/15 bg-[#0A0A0A]">
            <img
              src={toDirectImageUrl(event.poster_url, 1800)}
              alt={event.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="u25-sticker bg-[#FF5500] text-[#0A0A0A] text-xs px-3 py-1 rounded-md">
              {event.category}
            </span>
            <span
              className={`rounded-full border-2 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider ${
                status === 'live'
                  ? 'border-red-600 bg-red-500 text-white animate-pulse'
                  : status === 'upcoming'
                  ? 'border-[#0A0A0A] dark:border-white bg-[#FAF8F5] dark:bg-white/10 text-[#0A0A0A] dark:text-white'
                  : 'border-gray-400 text-gray-600 dark:text-gray-300'
              }`}
            >
              {status === 'live'
                ? '● Happening Now'
                : status === 'upcoming'
                ? 'Upcoming Event'
                : 'Past Event'}
            </span>
            {event.deadline && event.deadline_extended && (
              <span className="u25-sticker rounded-md bg-[#0A0A0A] dark:bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#FF5500] dark:text-[#0A0A0A]">
                Deadline Extended
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight text-[#0A0A0A] dark:text-white">
            {event.title}
          </h1>

          <div className="flex flex-wrap gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0A0A0A]/15 dark:border-white/15 bg-[#FAF8F5] dark:bg-white/5 px-3.5 py-2">
              <Calendar size={16} className="text-[#FF5500]" />
              {new Date(event.event_date).toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0A0A0A]/15 dark:border-white/15 bg-[#FAF8F5] dark:bg-white/5 px-3.5 py-2">
              <MapPin size={16} className="text-[#FF5500]" />
              {event.venue}
            </span>
            {event.deadline && (
              <span
                className={`inline-flex flex-wrap items-center gap-2 rounded-xl border-2 px-3.5 py-2 ${
                  deadlinePassed
                    ? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
                    : 'border-[#FF5500] bg-[#FF5500]/10 text-[#0A0A0A] dark:text-white'
                }`}
              >
                <Clock
                  size={16}
                  className={deadlinePassed ? 'text-red-500' : 'text-[#FF5500]'}
                />
                <span className="font-bold">
                  {event.deadline_label || 'Registration Deadline'}:
                </span>
                {event.deadline_extended && event.original_deadline && (
                  <span className="line-through opacity-60 text-xs">
                    {new Date(event.original_deadline).toLocaleString()}
                  </span>
                )}
                <span>{new Date(event.deadline).toLocaleString()}</span>
                {deadlinePassed && (
                  <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    Closed
                  </span>
                )}
              </span>
            )}
          </div>

          {/* COUNTDOWNS */}
          {(status === 'upcoming' || (event.deadline && !deadlinePassed && status !== 'past')) && (
            <div className="flex flex-wrap gap-4">
              {status === 'upcoming' && (
                <div className="inline-block rounded-2xl bg-[#0A0A0A] p-4 text-white">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-[#FF5500]">
                    Event Starts In
                  </div>
                  <Countdown targetDate={event.event_date} />
                </div>
              )}

              {event.deadline && !deadlinePassed  && (
                <div className="inline-block rounded-2xl border-2 border-[#FF5500] bg-[#0A0A0A] p-4 text-white">
                  <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FF5500]">
                    <span>
                      {event.deadline_label || 'Deadline'} Closes In
                    </span>
                    {event.deadline_extended && (
                      <span className="rounded bg-[#FF5500] px-1.5 py-0.5 text-[9px] font-extrabold text-[#0A0A0A]">
                        Extended
                      </span>
                    )}
                  </div>
                  <Countdown targetDate={event.deadline} />
                </div>
              )}
            </div>
          )}

          <div className="whitespace-pre-line text-base leading-relaxed text-gray-800 dark:text-gray-200 border-t-2 border-[#0A0A0A]/10 dark:border-white/10 pt-6">
            {event.description}
          </div>

          {/* IMPORTANT LINKS */}
          {links.length > 0 && (
            <div className="space-y-3 pt-2">
              <h2 className="font-display text-lg font-extrabold uppercase tracking-wide text-[#0A0A0A] dark:text-white">
                Important Links
              </h2>
              <div className="flex flex-wrap gap-3">
                {links.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`u25-btn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold ${
                      idx === 0
                        ? 'bg-[#FF5500] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]'
                        : 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] hover:bg-[#FF5500] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {item.label} <ExternalLink size={15} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      {/* WINNERS PODIUM SECTION */}
      {winners.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2 border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-3">
            <Trophy className="h-6 w-6 text-[#FF5500]" />
            <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
              OFFICIAL <span className="text-[#FF5500]">WINNERS</span>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {winners.map((win, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-6 space-y-2 ${
                  idx === 0
                    ? 'u25-card-darkshadow bg-[#FF5500] text-[#0A0A0A]'
                    : 'u25-card bg-white dark:bg-[#141414] text-[#0A0A0A] dark:text-white'
                }`}
              >
                <span
                  className={`u25-sticker text-[10px] px-2.5 py-0.5 rounded-md ${
                    idx === 0
                      ? 'bg-white text-[#0A0A0A]'
                      : 'bg-[#FF5500] text-[#0A0A0A]'
                  }`}
                >
                  🏆 {win.position}
                </span>
                <h3 className="font-display text-2xl font-extrabold pt-1">{win.name}</h3>
                {win.details && (
                  <p className="text-sm font-medium opacity-85">{win.details}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EXTERNAL PHOTO/DRIVE ALBUMS */}
      {albums.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white flex items-center gap-2">
            <FolderOpen className="text-[#FF5500]" /> Full Photo & Video Folders
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {albums.map((album, idx) => (
              <a
                key={idx}
                href={album.url}
                target="_blank"
                rel="noopener noreferrer"
                className="u25-card flex items-center justify-between rounded-2xl bg-white dark:bg-[#141414] p-5"
              >
                <div>
                  <div className="font-display font-extrabold text-lg text-[#0A0A0A] dark:text-white">
                    {album.caption || 'Open Photo / Video Album'}
                  </div>
                  <div className="text-xs text-[#FF5500] font-bold uppercase mt-1">
                    Opens in new tab
                  </div>
                </div>
                <ExternalLink className="text-[#FF5500] shrink-0" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* PHOTOS GALLERY */}
      {photos.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white flex items-center gap-2">
            <ImageIcon className="text-[#FF5500]" /> Event Gallery ({photos.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo, idx) => {
              const directUrl = toDirectImageUrl(photo.url, 1400);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxUrl(directUrl)}
                  className="u25-card overflow-hidden rounded-2xl bg-white dark:bg-[#141414] text-left group"
                >
                  <img
                    src={directUrl}
                    alt={photo.caption || `Event photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {photo.caption && (
                    <div className="p-3 text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {photo.caption}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* VIDEOS SECTION */}
      {videos.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white flex items-center gap-2">
            <PlayCircle className="text-[#FF5500]" /> Event Videos
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {videos.map((vid, idx) => {
              const embedUrl = toEmbedVideoUrl(vid.url);
              return (
                <div
                  key={idx}
                  className="u25-card overflow-hidden rounded-2xl bg-white dark:bg-[#141414]"
                >
                  {embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={vid.caption || `Event Video ${idx + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="aspect-video w-full border-0"
                    />
                  ) : (
                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex aspect-video flex-col items-center justify-center gap-2 bg-[#0A0A0A] text-white hover:text-[#FF5500]"
                    >
                      <PlayCircle size={44} />
                      <span className="font-bold text-sm">Watch External Video</span>
                    </a>
                  )}
                  {vid.caption && (
                    <div className="p-3 text-xs font-bold text-[#0A0A0A] dark:text-white">
                      {vid.caption}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PHOTO LIGHTBOX MODAL */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-5 rounded-full bg-white p-2 text-[#0A0A0A]"
          >
            <X size={20} />
          </button>
          <img
            src={lightboxUrl}
            alt="Full preview"
            referrerPolicy="no-referrer"
            className="max-h-[90vh] max-w-[95vw] rounded-2xl border-2 border-white object-contain"
          />
        </div>
      )}
    </div>
  );
};