import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { GroupRoom } from './Room';
import {
  Users,
  MessageSquare,
  User,
  UserPlus,
  FolderPlus,
  Share2,
  Check,
  LogOut,
  Bell,
} from 'lucide-react';

const inp: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  marginBottom: 12,
  borderRadius: 12,
  border: '1px solid #334155',
  background: '#F8FAFC',
  color: '#0F0D23',
  fontSize: 14,
  boxSizing: 'border-box',
};
const btn: React.CSSProperties = {
  background: '#7C3AED',
  color: '#F8FAFC',
  border: 'none',
  borderRadius: 12,
  padding: '0 16px',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

function playNotifySound() {
  try {
    const ctx = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {}
}

export default function LammaMain() {
  const [splash, setSplash] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [err, setErr] = useState('');

  const loadProf = async (uid: string, uEmail?: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .maybeSingle();
    if (data) setProfile(data);
    else {
      const fb = {
        id: uid,
        username: 'user_' + uid.slice(0, 5),
        full_name: fullName || 'User',
        email: uEmail || email || 'user@lamma.app',
      };
      await supabase.from('profiles').upsert(fb);
      setProfile(fb);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1800);
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadProf(session.user.id, session.user.email);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s) loadProf(s.user.id, s.user.email);
      else setProfile(null);
    });
    return () => {
      clearTimeout(t);
      subscription.unsubscribe();
    };
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setErr(error.message);
    } else {
      const clean = username
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');
      if (!clean || !fullName.trim())
        return setErr('Enter Full Name and valid Username');
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return setErr(error.message);
      if (data.user) {
        const prof = {
          id: data.user.id,
          username: clean,
          full_name: fullName.trim(),
          email: email.trim(),
        };
        const { error: pe } = await supabase.from('profiles').upsert(prof);
        if (pe) setErr('Username taken!');
        else setProfile(prof);
      }
    }
  };

  if (splash) {
    return (
      <div
        style={{
          height: '100vh',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 20px',
          color: '#0F0D23',
          fontFamily: 'sans-serif',
        }}
      >
        <div />
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 24,
              background: 'linear-gradient(135deg, #7C3AED, #3B82F6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <MessageSquare size={40} color="#F8FAFC" />
          </div>
          <h1 style={{ fontSize: 44, fontWeight: 900, margin: 0 }}>Lamma</h1>
        </div>
        <p
          style={{
            fontSize: 13,
            letterSpacing: 2,
            color: '#7C3AED',
            margin: 0,
          }}
        >
          bordlop company
        </p>
      </div>
    );
  }

  if (!session || !profile) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#F8FAFC',
          color: '#0F0D23',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          fontFamily: 'sans-serif',
        }}
      >
        <form
          onSubmit={handleAuth}
          style={{
            width: '100%',
            maxWidth: 380,
            background: '#FFFFFF',
            padding: 28,
            borderRadius: 24,
            border: '1px solid #E2E8F0',
          }}
        >
          <h1
            style={{
              textAlign: 'center',
              color: '#7C3AED',
              margin: '0 0 4px',
              fontSize: 34,
              fontWeight: 900,
            }}
          >
            Lamma
          </h1>
          <p
            style={{
              textAlign: 'center',
              color: '#64748B',
              fontSize: 11,
              letterSpacing: 1.5,
              margin: '0 0 24px',
            }}
          >
            bordlop company
          </p>
          {err && (
            <div
              style={{
                background: 'rgba(239,68,68,0.15)',
                border: '1px solid #EF4444',
                color: '#FCA5A5',
                padding: 10,
                borderRadius: 12,
                fontSize: 13,
                marginBottom: 14,
              }}
            >
              {err}
            </div>
          )}
          {!isLogin && (
            <>
              <input
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={inp}
              />
              <input
                placeholder="Username (e.g. ahmed)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={inp}
              />
            </>
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inp}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inp}
          />
          <button
            type="submit"
            style={{
              ...btn,
              width: '100%',
              padding: 14,
              justifyContent: 'center',
              fontSize: 16,
            }}
          >
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
          <p
            onClick={() => {
              setIsLogin(!isLogin);
              setErr('');
            }}
            style={{
              textAlign: 'center',
              color: '#7C3AED',
              fontSize: 13,
              marginTop: 16,
              cursor: 'pointer',
            }}
          >
            {isLogin ? 'Create Account' : 'Back to Log In'}
          </p>
        </form>
      </div>
    );
  }

  return <Dashboard profile={profile} />;
}
function Dashboard({ profile }: { profile: any }) {
  const [tab, setTab] = useState<'groups' | 'friends' | 'profile'>('groups');
  const [groups, setGroups] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [reqs, setReqs] = useState<any[]>([]);
  const [activeGroup, setActiveGroup] = useState<any>(null);
  const [fUser, setFUser] = useState('');
  const [gName, setGName] = useState('');
  const [msg, setMsg] = useState('');
  const [inviteBox, setInviteBox] = useState('');
  const [banner, setBanner] = useState<{ title: string; text: string } | null>(
    null
  );

  useEffect(() => {
    loadAll();
    if ('Notification' in window && Notification.permission === 'default')
      Notification.requestPermission();
    const msgSub = supabase
      .channel('global-notifs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (p) => {
          if (p.new.sender_name !== profile.full_name) {
            playNotifySound();
            setBanner({ title: p.new.sender_name, text: p.new.content });
            setTimeout(() => setBanner(null), 3500);
            if (
              'Notification' in window &&
              Notification.permission === 'granted'
            ) {
              new Notification(`Lamma • ${p.new.sender_name}`, {
                body: p.new.content,
              });
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'friends' },
        () => {
          playNotifySound();
          loadAll();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(msgSub);
    };
  }, []);

  const loadAll = async () => {
    const { data: g } = await supabase.from('groups').select('*');
    if (g) setGroups(g);
    const { data: f } = await supabase
      .from('friends')
      .select(
        '*, friend:profiles!friends_friend_id_fkey(*), sender:profiles!friends_user_id_fkey(*)'
      )
      .or(`user_id.eq.${profile.id},friend_id.eq.${profile.id}`);
    if (f) {
      setFriends(f.filter((x) => x.status === 'accepted'));
      setReqs(
        f.filter((x) => x.status === 'pending' && x.friend_id === profile.id)
      );
    }
  };

  const addFriend = async () => {
    setMsg('');
    const c = fUser.trim().toLowerCase().replace('@', '');
    if (!c || c === profile.username) return;
    const { data: t } = await supabase
      .from('profiles')
      .select('*')
      .eq('username', c)
      .maybeSingle();
    if (!t) return setMsg('User not found! Share invite link below.');
    await supabase
      .from('friends')
      .insert({ user_id: profile.id, friend_id: t.id, status: 'pending' });
    setFUser('');
    setMsg('Request sent to @' + c);
    loadAll();
  };

  const shareInvite = async () => {
    const inviteText = `Hey! Join me on Lamma by bordlop company!\nLink: ${window.location.origin}\nAdd my username: @${profile.username}`;
    setInviteBox(inviteText);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Lamma',
          text: inviteText,
          url: window.location.origin,
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(inviteText);
      setMsg('Invite copied to clipboard!');
    } catch {
      setMsg('Copy the invite text below:');
    }
  };

  const createGroup = async () => {
    if (!gName.trim()) return;
    const { data } = await supabase
      .from('groups')
      .insert({ name: gName.trim(), created_by: profile.id })
      .select()
      .single();
    if (data) {
      await supabase
        .from('group_members')
        .insert({ group_id: data.id, user_id: profile.id, role: 'admin' });
      setGName('');
      setActiveGroup(data);
    }
    loadAll();
  };
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        color: '#0F0D23',
        fontFamily: 'sans-serif',
        paddingBottom: 70,
      }}
    >
      {banner && (
        <div
          style={{
            position: 'fixed',
            top: 12,
            left: 16,
            right: 16,
            zIndex: 999,
            background: '#FFFFFF',
            border: '1px solid #7C3AED',
            borderRadius: 16,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 8px 25px rgba(0,229,155,0.25)',
          }}
        >
          <Bell size={20} color="#7C3AED" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 'bold', color: '#7C3AED' }}>
              {banner.title}
            </div>
            <div style={{ fontSize: 13, color: '#0F0D23' }}>{banner.text}</div>
          </div>
        </div>
      )}

      {activeGroup ? (
        <GroupRoom
          group={activeGroup}
          profile={profile}
          onBack={() => {
            setActiveGroup(null);
            loadAll();
          }}
        />
      ) : (
        <>
          <div
            style={{
              background: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #E2E8F0',
            }}
          >
            <div>
              <div style={{ fontSize: 22, fontWeight: 900 }}>Lamma</div>
              <div style={{ fontSize: 10, color: '#7C3AED' }}>
                bordlop company
              </div>
            </div>
            <div style={{ fontSize: 13, color: '#94A3B8' }}>
              @{profile.username}
            </div>
          </div>

          <div style={{ padding: 16, maxWidth: 600, margin: '0 auto' }}>
            {tab === 'groups' && (
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  <input
                    placeholder="New group name..."
                    value={gName}
                    onChange={(e) => setGName(e.target.value)}
                    style={{ ...inp, marginBottom: 0 }}
                  />
                  <button onClick={createGroup} style={btn}>
                    <FolderPlus size={18} /> Create
                  </button>
                </div>
                {groups.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 40,
                      color: '#64748B',
                    }}
                  >
                    No groups yet.
                  </div>
                ) : (
                  groups.map((g) => (
                    <div
                      key={g.id}
                      style={{
                        background: '#FFFFFF',
                        padding: 16,
                        borderRadius: 16,
                        marginBottom: 10,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div
                        onClick={() => setActiveGroup(g)}
                        style={{ flex: 1, cursor: 'pointer' }}
                      >
                        <b>{g.name}</b>{' '}
                        <span
                          style={{
                            color: '#7C3AED',
                            fontSize: 13,
                            marginLeft: 8,
                          }}
                        >
                          Open →
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          if (window.confirm(`Delete "${g.name}"?`)) {
                            await supabase
                              .from('groups')
                              .delete()
                              .eq('id', g.id);
                            loadAll();
                          }
                        }}
                        style={{
                          background: 'rgba(239,68,68,0.15)',
                          color: '#EF4444',
                          border: '1px solid #EF4444',
                          borderRadius: 10,
                          padding: '6px 10px',
                          fontSize: 12,
                          fontWeight: 'bold',
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'friends' && (
              <div>
                <div
                  style={{
                    background: '#FFFFFF',
                    padding: 14,
                    borderRadius: 16,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 'bold',
                      marginBottom: 8,
                    }}
                  >
                    Add Friend by Username
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      placeholder="username"
                      value={fUser}
                      onChange={(e) => setFUser(e.target.value)}
                      style={{ ...inp, marginBottom: 0 }}
                    />
                    <button onClick={addFriend} style={btn}>
                      <UserPlus size={18} /> Add
                    </button>
                  </div>
                  {msg && (
                    <div
                      style={{ color: '#7C3AED', fontSize: 12, marginTop: 8 }}
                    >
                      {msg}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    background: '#FFFFFF',
                    padding: 14,
                    borderRadius: 16,
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 'bold',
                      marginBottom: 8,
                    }}
                  >
                    Invite Friends to Lamma
                  </div>
                  <button
                    onClick={shareInvite}
                    style={{
                      ...btn,
                      width: '100%',
                      padding: 12,
                      justifyContent: 'center',
                      background: '#3B82F6',
                    }}
                  >
                    <Share2 size={18} /> Share Invite
                  </button>
                  {inviteBox && (
                    <textarea
                      readOnly
                      value={inviteBox}
                      onClick={(e) =>
                        (e.target as HTMLTextAreaElement).select()
                      }
                      style={{
                        ...inp,
                        marginTop: 10,
                        marginBottom: 0,
                        height: 75,
                        fontSize: 12,
                        color: '#7C3AED',
                      }}
                    />
                  )}
                </div>
                {reqs.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      background: '#FFFFFF',
                      padding: 12,
                      borderRadius: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                      border: '1px solid #7C3AED',
                    }}
                  >
                    <span>@{r.sender?.username}</span>
                    <button
                      onClick={async () => {
                        await supabase
                          .from('friends')
                          .update({ status: 'accepted' })
                          .eq('id', r.id);
                        loadAll();
                      }}
                      style={btn}
                    >
                      <Check size={16} /> Accept
                    </button>
                  </div>
                ))}
                {friends.map((f) => {
                  const o = f.user_id === profile.id ? f.friend : f.sender;
                  return (
                    <div
                      key={f.id}
                      onClick={async () => {
                        const { data: ex } = await supabase
                          .from('groups')
                          .select('*')
                          .eq('id', f.id)
                          .maybeSingle();
                        if (ex) return setActiveGroup(ex);
                        const { data: cr } = await supabase
                          .from('groups')
                          .insert({
                            id: f.id,
                            name: `${profile.full_name} & ${o?.full_name}`,
                            created_by: profile.id,
                          })
                          .select()
                          .single();
                        if (cr) setActiveGroup(cr);
                      }}
                      style={{
                        background: '#FFFFFF',
                        padding: 14,
                        borderRadius: 14,
                        marginBottom: 8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        border: '1px solid #E2E8F0',
                      }}
                    >
                      <div>
                        <b>{o?.full_name}</b>{' '}
                        <span style={{ color: '#7C3AED', fontSize: 13 }}>
                          (@{o?.username})
                        </span>
                      </div>
                      <span style={{ color: '#7C3AED', fontSize: 12 }}>
                        Chat & Call →
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'profile' && (
              <div style={{ textAlign: 'center', paddingTop: 30 }}>
                <h2>{profile.full_name}</h2>
                <p style={{ color: '#7C3AED' }}>@{profile.username}</p>
                <p style={{ color: '#64748B' }}>{profile.email}</p>
                <button
                  onClick={() => supabase.auth.signOut()}
                  style={{
                    ...btn,
                    background: '#EF4444',
                    color: '#0F0D23',
                    padding: '10px 20px',
                    margin: '20px auto',
                  }}
                >
                  <LogOut size={16} /> Log Out
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              background: '#FFFFFF',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              justifyContent: 'space-around',
              padding: '10px 0',
            }}
          >
            <button
              onClick={() => setTab('groups')}
              style={{
                background: 'none',
                border: 'none',
                color: tab === 'groups' ? '#7C3AED' : '#64748B',
                cursor: 'pointer',
              }}
            >
              <MessageSquare size={20} />
              <div style={{ fontSize: 11 }}>Groups</div>
            </button>
            <button
              onClick={() => setTab('friends')}
              style={{
                background: 'none',
                border: 'none',
                color: tab === 'friends' ? '#7C3AED' : '#64748B',
                cursor: 'pointer',
              }}
            >
              <Users size={20} />
              <div style={{ fontSize: 11 }}>
                {reqs.length > 0 ? `Friends (${reqs.length})` : 'Friends'}
              </div>
            </button>
            <button
              onClick={() => setTab('profile')}
              style={{
                background: 'none',
                border: 'none',
                color: tab === 'profile' ? '#7C3AED' : '#64748B',
                cursor: 'pointer',
              }}
            >
              <User size={20} />
              <div style={{ fontSize: 11 }}>Profile</div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
