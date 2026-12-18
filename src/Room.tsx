import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Send,
  Smile,
  Users,
  Trash2,
  UserPlus,
} from 'lucide-react';

export function GroupRoom({
  group,
  profile,
  onBack,
}: {
  group: any;
  profile: any;
  onBack: () => void;
}) {
  const [msgs, setMsgs] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [addUser, setAddUser] = useState('');
  const [text, setText] = useState('');
  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(false);
  const [showStickers, setShowStickers] = useState(false);

  const isAdmin = group.created_by === profile.id;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stickers = ['🔥', '😂', '🚀', '👑', '🥳', '❤️', '😎', '⚡', '👏', '✨'];

  useEffect(() => {
    loadMsgs();
    loadMembers();
    const ch = supabase
      .channel('room-' + group.id)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${group.id}`,
        },
        (p) => {
          setMsgs((prev) =>
            prev.some((m) => m.id === p.new.id) ? prev : [...prev, p.new]
          );
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
      stopMedia();
    };
  }, [group.id]);

  const loadMembers = async () => {
    const { data } = await supabase
      .from('group_members')
      .select('*, user:profiles(*)')
      .eq('group_id', group.id);
    if (data && data.length > 0) setMembers(data);
    else
      setMembers([
        {
          user_id: profile.id,
          role: isAdmin ? 'admin' : 'member',
          user: profile,
        },
      ]);
  };

  const addMemberByUser = async () => {
    const c = addUser.trim().toLowerCase().replace('@', '');
    if (!c) return;
    const { data: u } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', c)
      .maybeSingle();
    if (!u) return alert('Username not found!');
    await supabase
      .from('group_members')
      .upsert({ group_id: group.id, user_id: u.id, role: 'member' });
    setAddUser('');
    loadMembers();
  };

  const deleteGroup = async () => {
    if (!window.confirm('Delete this group permanently?')) return;
    await supabase.from('groups').delete().eq('id', group.id);
    endCall();
    onBack();
  };

  const stopMedia = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startCall = async (withVideo: boolean) => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: withVideo,
      });
      streamRef.current = s;
      setCamOn(withVideo);
      setMicOn(true);
      setInCall(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = s;
      }, 100);
    } catch {
      setInCall(true);
      setCamOn(false);
    }
  };

  const endCall = () => {
    stopMedia();
    setInCall(false);
    setCamOn(false);
  };
  const toggleCam = async () => {
    if (!camOn) {
      stopMedia();
      await startCall(true);
    } else {
      streamRef.current?.getVideoTracks().forEach((t) => t.stop());
      setCamOn(false);
    }
  };
  const toggleMic = () => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !micOn));
    setMicOn(!micOn);
  };

  const loadMsgs = async () => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('group_id', group.id)
      .order('created_at', { ascending: true });
    if (data) setMsgs(data);
  };

  const sendMsg = async (content: string, isSticker = false) => {
    if (!content.trim()) return;
    if (!isSticker) setText('');
    setShowStickers(false);
    const { data } = await supabase
      .from('messages')
      .insert({
        group_id: group.id,
        sender_name: profile.full_name,
        content: content.trim(),
        is_sticker: isSticker,
      })
      .select()
      .single();
    if (data)
      setMsgs((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data]
      );
  };
  const btn: React.CSSProperties = {
    background: '#7C3AED',
    color: '#F8FAFC',
    border: 'none',
    borderRadius: 12,
    padding: '8px 12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  };

  return (
    <div
      style={{
        height: '100vh',
        background: '#F8FAFC',
        color: '#0F0D23',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          padding: '10px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => {
              endCall();
              onBack();
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#7C3AED',
              fontSize: 20,
              cursor: 'pointer',
            }}
          >
            ←
          </button>
          <div
            onClick={() => setShowMembers(!showMembers)}
            style={{ cursor: 'pointer' }}
          >
            <div
              style={{
                fontWeight: 'bold',
                fontSize: 15,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {group.name}{' '}
              {isAdmin && (
                <span
                  style={{
                    fontSize: 10,
                    background: 'rgba(0,229,155,0.15)',
                    color: '#7C3AED',
                    padding: '2px 6px',
                    borderRadius: 6,
                  }}
                >
                  Admin 👑
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>
              Tap to view {members.length} members
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={() => setShowMembers(!showMembers)}
            style={{
              ...btn,
              background: '#E2E8F0',
              color: '#7C3AED',
              padding: 8,
            }}
          >
            <Users size={16} />
          </button>
          {!inCall && (
            <>
              <button
                onClick={() => startCall(false)}
                style={{ ...btn, padding: 8 }}
              >
                <Phone size={16} />
              </button>
              <button
                onClick={() => startCall(true)}
                style={{ ...btn, background: '#3B82F6', padding: 8 }}
              >
                <Video size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {showMembers && (
        <div
          style={{
            background: '#FFFFFF',
            padding: 14,
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <b style={{ fontSize: 14 }}>Group Members ({members.length})</b>
            {isAdmin && (
              <button
                onClick={deleteGroup}
                style={{
                  ...btn,
                  background: 'rgba(239,68,68,0.15)',
                  color: '#EF4444',
                  border: '1px solid #EF4444',
                  padding: '6px 10px',
                  fontSize: 12,
                }}
              >
                <Trash2 size={14} /> Delete Group
              </button>
            )}
          </div>
          {isAdmin && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
              <input
                placeholder="Add friend by username..."
                value={addUser}
                onChange={(e) => setAddUser(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid #334155',
                  background: '#F8FAFC',
                  color: '#0F0D23',
                  fontSize: 13,
                }}
              />
              <button
                onClick={addMemberByUser}
                style={{ ...btn, padding: '8px 12px', fontSize: 12 }}
              >
                <UserPlus size={14} /> Add
              </button>
            </div>
          )}
          {members.map((m) => (
            <div
              key={m.user_id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderTop: '1px solid #E2E8F0',
                fontSize: 13,
              }}
            >
              <span>
                {m.user?.full_name}{' '}
                <span style={{ color: '#64748B' }}>(@{m.user?.username})</span>
              </span>
              {m.role === 'admin' && (
                <span
                  style={{ color: '#7C3AED', fontWeight: 'bold', fontSize: 11 }}
                >
                  Admin 👑
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {inCall && (
        <div
          style={{
            background: '#0D1320',
            padding: '14px',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <div
              style={{
                width: 140,
                height: 120,
                background: '#E2E8F0',
                borderRadius: 14,
                overflow: 'hidden',
                position: 'relative',
                border: '2px solid #7C3AED',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {camOn ? (
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{ fontSize: 26, fontWeight: 'bold', color: '#7C3AED' }}
                >
                  {profile.full_name[0]}
                </div>
              )}
              <span
                style={{
                  position: 'absolute',
                  bottom: 4,
                  left: 6,
                  fontSize: 10,
                  background: 'rgba(0,0,0,0.6)',
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                {profile.full_name}
              </span>
            </div>
            <div
              style={{
                width: 140,
                height: 120,
                background: '#FFFFFF',
                borderRadius: 14,
                border: '1px solid #334155',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ fontSize: 22 }}>🎙️</div>
              <div style={{ fontSize: 11, color: '#7C3AED', marginTop: 4 }}>
                Live Room
              </div>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 10,
              marginTop: 10,
            }}
          >
            <button
              onClick={toggleMic}
              style={{
                ...btn,
                background: micOn ? '#E2E8F0' : '#EF4444',
                color: '#0F0D23',
                padding: 8,
              }}
            >
              {micOn ? <Mic size={16} /> : <MicOff size={16} />}
            </button>
            <button
              onClick={toggleCam}
              style={{
                ...btn,
                background: camOn ? '#3B82F6' : '#E2E8F0',
                color: camOn ? '#000' : '#fff',
                padding: 8,
              }}
            >
              {camOn ? <Video size={16} /> : <VideoOff size={16} />}
            </button>
            <button
              onClick={endCall}
              style={{
                ...btn,
                background: '#EF4444',
                color: '#0F0D23',
                padding: '8px 14px',
              }}
            >
              <PhoneOff size={16} /> End
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 14,
          display: 'flex',
          flexDirection: 'column-reverse',
        }}
      >
        {[...msgs].reverse().map((m) => {
          const isMe = m.sender_name === profile.full_name;
          return (
            <div
              key={m.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMe ? 'flex-end' : 'flex-start',
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 10, color: '#64748B', marginBottom: 2 }}>
                {m.sender_name}
              </span>
              <div
                style={
                  m.is_sticker
                    ? { fontSize: 42 }
                    : {
                        background: isMe ? '#7C3AED' : '#E2E8F0',
                        color: isMe ? '#F8FAFC' : '#fff',
                        padding: '10px 14px',
                        borderRadius: 16,
                        maxWidth: '75%',
                        fontSize: 14,
                      }
                }
              >
                {m.content}
              </div>
            </div>
          );
        })}
      </div>

      {showStickers && (
        <div
          style={{
            background: '#FFFFFF',
            padding: 8,
            display: 'flex',
            gap: 12,
            overflowX: 'auto',
            borderTop: '1px solid #E2E8F0',
          }}
        >
          {stickers.map((s) => (
            <span
              key={s}
              onClick={() => sendMsg(s, true)}
              style={{ fontSize: 28, cursor: 'pointer' }}
            >
              {s}
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          background: '#FFFFFF',
          padding: 10,
          display: 'flex',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <button
          onClick={() => setShowStickers(!showStickers)}
          style={{
            background: 'none',
            border: 'none',
            color: '#7C3AED',
            cursor: 'pointer',
          }}
        >
          <Smile size={24} />
        </button>
        <input
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMsg(text)}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: 12,
            border: '1px solid #334155',
            background: '#F8FAFC',
            color: '#0F0D23',
          }}
        />
        <button onClick={() => sendMsg(text)} style={btn}>
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
