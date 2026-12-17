import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Heart,
  ImagePlus,
  MapPin,
  MessageSquare,
  Phone,
  Trash2,
  Trophy,
} from 'lucide-react';
import { supabase, uploadImage } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import {
  EventComment,
  EventItem,
  EventWinner,
  GalleryPhoto,
} from '../types/database';

export const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile, signInWithCollegeGoogle } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [winners, setWinners] = useState<EventWinner[]>([]);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [comments, setComments] = useState<EventComment[]>([]);
  const [likesCount, setLikesCount] = useState(0);
  const [likedByMe, setLikedByMe] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const [showRegModal, setShowRegModal] = useState(false);
  const [formResponses, setFormResponses] = useState<Record<string, string>>({});
  const [newComment, setNewComment] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');

  const loadAll = async () => {
    if (!id) return;
    const [evRes, winRes, galRes, comRes, likeRes] = await Promise.all([
      supabase.from('events').select('*').eq('id', id).single(),
      supabase.from('event_winners').select('*').eq('event_id', id).order('display_order'),
      supabase
        .from('event_gallery')
        .select('*, profiles(full_name)')
        .eq('event_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('event_comments')
        .select('*, profiles(full_name, avatar_url)')
        .eq('event_id', id)
        .order('created_at', { ascending: false }),
      supabase.from('event_likes').select('user_id').eq('event_id', id),
    ]);

    if (evRes.data) setEvent(evRes.data as EventItem);
    if (winRes.data) setWinners(winRes.data as EventWinner[]);
    if (galRes.data) setGallery(galRes.data as GalleryPhoto[]);
    if (comRes.data) setComments(comRes.data as EventComment[]);
    if (likeRes.data) {
      setLikesCount(likeRes.data.length);
      setLikedByMe(Boolean(profile && likeRes.data.some((l) => l.user_id === profile.id)));
    }

    if (profile) {
      const { data: reg } = await supabase
        .from('registrations')
        .select('id')
        .eq('event_id', id)
        .eq('user_id', profile.id)
        .maybeSingle();
      setIsRegistered(Boolean(reg));
    }
  };

  useEffect(() => {
    loadAll();
  }, [id, profile?.id]);

  const toggleLike = async () => {
    if (!profile) return signInWithCollegeGoogle();
    if (!id) return;
    if (likedByMe) {
      await supabase.from('event_likes').delete().eq('event_id', id).eq('user_id', profile.id);
    } else {
      await supabase.from('event_likes').insert({ event_id: id, user_id: profile.id });
    }
    loadAll();
  };

  const submitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !id) return;
    const { error } = await supabase.from('registrations').insert({
      event_id: id,
      user_id: profile.id,
      responses: formResponses,
    });
    if (error) {
      alert(error.message);
    } else {
      setShowRegModal(false);
      setIsRegistered(true);
      alert('Successfully registered! View your QR pass in your Profile.');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile || !id) return;
    try {
      setUploadingPhoto(true);
      const image_url = await uploadImage(file, 'gallery');
      const { error } = await supabase.from('event_gallery').insert({
        event_id: id,
        uploaded_by: profile.id,
        image_url,
        caption: photoCaption || null,
      });
      if (error) throw error;
      setPhotoCaption('');
      loadAll();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const deletePhoto = async (photoId: string) => {
    if (!confirm('Remove this photo?')) return;
    await supabase.from('event_gallery').delete().eq('id', photoId);
    loadAll();
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return signInWithCollegeGoogle();
    if (!newComment.trim() || !id) return;
    await supabase.from('event_comments').insert({
      event_id: id,
      user_id: profile.id,
      content: newComment.trim(),
    });
    setNewComment('');
    loadAll();
  };

  const deleteComment = async (commentId: string) => {
    await supabase.from('event_comments').delete().eq('id', commentId);
    loadAll();
  };

  if (!event) return <div className="p-10 text-center">Loading event...</div>;

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      {/* BANNER & HEADER */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card">
        <img
          src={event.poster_url || 'https://placehold.co/1200x480/15151C/FFD400?text=Under25+IIIT+Kottayam'}
          alt={event.title}
          className="max-h-[420px] w-full object-cover"
        />
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="rounded bg-brand-yellow/20 px-2.5 py-1 text-xs font-bold text-yellow-700 dark:text-brand-yellow">
                {event.category}
              </span>
              <h1 className="text-3xl font-black">{event.title}</h1>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar size={16} /> {new Date(event.event_date).toLocaleString()}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={16} /> {event.venue}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={toggleLike} className="btn-secondary">
                <Heart size={18} className={likedByMe ? 'fill-red-500 text-red-500' : ''} />
                <span>{likesCount}</span>
              </button>

              {isRegistered ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-500/20 px-4 py-2 font-semibold text-green-500">
                  <CheckCircle2 size={18} /> Registered
                </span>
              ) : event.registration_open ? (
                <button
                  onClick={() => (profile ? setShowRegModal(true) : signInWithCollegeGoogle())}
                  className="btn-primary"
                >
                  Register Now
                </button>
              ) : (
                <span className="rounded-lg bg-gray-500/20 px-4 py-2 text-sm font-semibold text-gray-400">
                  Registrations Closed
                </span>
              )}
            </div>
          </div>

          <p className="whitespace-pre-line text-gray-700 dark:text-gray-300 leading-relaxed">
            {event.description}
          </p>

          {/* IMPORTANT LINKS & POCS */}
          <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-gray-200 dark:border-gray-800">
            {event.important_links?.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400">
                  Important Links
                </h3>
                <div className="flex flex-wrap gap-2">
                  {event.important_links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary text-sm py-1.5"
                    >
                      <ExternalLink size={14} /> {link.label}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {event.pocs?.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400">
                  Points of Contact
                </h3>
                <div className="space-y-2">
                  {event.pocs.map((poc, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-lg bg-gray-100 dark:bg-brand-dark px-3 py-2 text-sm">
                      <div>
                        <span className="font-semibold">{poc.name}</span>{' '}
                        <span className="text-xs text-gray-400">({poc.role})</span>
                      </div>
                      <a href={`tel:${poc.phone}`} className="flex items-center gap-1 text-brand-yellow font-medium">
                        <Phone size={14} /> {poc.phone}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* COMPETITION WINNERS */}
      {event.is_competition && winners.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <Trophy className="text-brand-yellow" /> Competition Winners
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {winners.map((w) => (
              <div
                key={w.id}
                className="rounded-xl border border-yellow-500/40 bg-white dark:bg-brand-card p-5 text-center space-y-3"
              >
                <span className="inline-block rounded-full bg-brand-yellow px-3 py-0.5 text-xs font-black text-black">
                  {w.position}
                </span>
                <img
                  src={w.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(w.name)}&background=FFD400&color=000`}
                  alt={w.name}
                  className="mx-auto h-24 w-24 rounded-full object-cover border-2 border-brand-yellow"
                />
                <div>
                  <div className="font-bold text-lg">{w.name}</div>
                  <div className="text-sm text-gray-400">{w.year}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* EVENT GALLERY */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-extrabold">Event Gallery</h2>
          {profile ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Optional caption..."
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                className="input-field w-44"
              />
              <label className="btn-primary cursor-pointer text-sm">
                <ImagePlus size={16} />
                <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
              </label>
            </div>
          ) : (
            <button onClick={signInWithCollegeGoogle} className="btn-secondary text-sm">
              Login to upload photos
            </button>
          )}
        </div>

        {gallery.length === 0 ? (
          <p className="text-sm text-gray-500">No photos uploaded yet. Be the first to share!</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {gallery.map((photo) => (
              <div key={photo.id} className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card">
                <img src={photo.image_url} alt={photo.caption || 'Event photo'} className="h-52 w-full object-cover" />
                <div className="flex items-center justify-between p-3 text-xs">
                  <div>
                    <div className="font-semibold">Uploaded by {photo.profiles?.full_name || 'Student'}</div>
                    {photo.caption && <div className="text-gray-400">{photo.caption}</div>}
                  </div>
                  {(profile?.is_admin || profile?.id === photo.uploaded_by) && (
                    <button onClick={() => deletePhoto(photo.id)} className="text-red-500 hover:underline">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* COMMENTS SECTION */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold">
          <MessageSquare size={22} /> Discussion ({comments.length})
        </h2>

        <form onSubmit={postComment} className="flex gap-2">
          <input
            type="text"
            placeholder={profile ? 'Write a comment...' : 'Login with @iiitkottayam.ac.in to comment'}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="input-field"
          />
          <button type="submit" className="btn-primary">Post</button>
        </form>

        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start justify-between rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-bold">{c.profiles?.full_name || 'Student'}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(c.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">{c.content}</p>
              </div>
              {(profile?.is_admin || profile?.id === c.user_id) && (
                <button onClick={() => deleteComment(c.id)} className="text-red-500 p-1">
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* DYNAMIC REGISTRATION MODAL */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={submitRegistration}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white dark:bg-brand-card p-6 border border-gray-700"
          >
            <h3 className="text-xl font-bold">Register for {event.title}</h3>
            <p className="text-xs text-gray-400">
              Registering as <strong>{profile?.full_name}</strong> ({profile?.email})
            </p>

            {event.custom_fields?.map((field) => (
              <div key={field.id} className="space-y-1">
                <label className="text-sm font-medium">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                {field.type === 'select' ? (
                  <select
                    required={field.required}
                    className="input-field"
                    value={formResponses[field.label] || ''}
                    onChange={(e) =>
                      setFormResponses((prev) => ({ ...prev, [field.label]: e.target.value }))
                    }
                  >
                    <option value="">Select...</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    required={field.required}
                    className="input-field"
                    value={formResponses[field.label] || ''}
                    onChange={(e) =>
                      setFormResponses((prev) => ({ ...prev, [field.label]: e.target.value }))
                    }
                  />
                )}
              </div>
            ))}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowRegModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Confirm Registration
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
