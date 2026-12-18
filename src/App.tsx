import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { GroupRoom } from './Room';
import {
  Users,
  MessageSquare,
  User,
  UserPlus,
  FolderPlus,
  Mail,
  Check,
  LogOut,
} from 'lucide-react';

const inp: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  marginBottom: 12,
  borderRadius: 12,
  border: '1px solid #334155',
  background: '#090D16',
  color: '#fff',
  fontSize: 14,
  boxSizing: 'border-box',
};
const btn: React.CSSProperties = {
  background: '#00E59B',
  color: '#090D16',
  border: 'none',
  borderRadius: 12,
  padding: '0 16px',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

export default function App() {
  const [splash, setSplash] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2000);
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadProf(session.user.id);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s) loadProf(s.user.id);
      else setProfile(null);
    });
    return () => {
      clearTimeout(t);
      subscription.unsubscribe();
    };
  }, []);

  const loadProf = async (uid: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single();
    if (data) setProfile(data);
  };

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
        const { error: pe } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            username: clean,
            full_name: fullName.trim(),
            email: email.trim(),
          });
        if (pe) setErr('Username taken!');
        else loadProf(data.user.id);
      }
    }
  };

  if (splash) {
    return (
      <div
        style={{
          height: '100vh',
          background: 'linear-gradient(180deg, #111927 0%, #090D16 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 20px',
          color: '#fff',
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
              background: 'linear-gradient(135deg, #00E59B, #00B8D4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <MessageSquare size={40} color="#090D16" />
          </div>
          <h1 style={{ fontSize: 44, fontWeight: 900, margin: 0 }}>Lamma</h1>
        </div>
        <p
          style={{
            fontSize: 13,
            letterSpacing: 2,
            color: '#00E59B',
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
          background: '#090D16',
          color: '#fff',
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
            background: '#111927',
            padding: 28,
            borderRadius: 24,
            border: '1px solid #1E293B',
          }}
        >
          <h1
            style={{
              textAlign: 'center',
              color: '#00E59B',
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
              color: '#00E59B',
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
  const [invMail, setInvMail] = useState('');
  const [gName, setGName] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    loadAll();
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
      .single();
    if (!t) return setMsg('User not found! Send email invite below.');
    await supabase
      .from('friends')
      .insert({ user_id: profile.id, friend_id: t.id, status: 'pending' });
    setFUser('');
    setMsg('Request sent to @' + c);
    loadAll();
  };

  const inviteEmail = () => {
    if (!invMail.includes('@')) return;
    window.open(
      `mailto:${invMail}?subject=${encodeURIComponent(
        'Join Lamma App'
      )}&body=${encodeURIComponent(
        `Join me on Lamma by bordlop company: ${window.location.origin}\nAdd my username: @${profile.username}`
      )}`
    );
    setInvMail('');
  };

  const createGroup = async () => {
    if (!gName.trim()) return;
    const { data } = await supabase
      .from('groups')
      .insert({ name: gName.trim(), created_by: profile.id })
      .select()
      .single();
    setGName('');
    if (data) setActiveGroup(data);
    loadAll();
  };

  if (activeGroup)
    return (
      <GroupRoom
        group={activeGroup}
        profile={profile}
        onBack={() => setActiveGroup(null)}
      />
    );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#090D16',
        color: '#fff',
        fontFamily: 'sans-serif',
        paddingBottom: 70,
      }}
    >
      <div
        style={{
          background: '#111927',
          padding: '14px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #1E293B',
        }}
      >
        <div>
          <div style={{ fontSize: 22, fontWeight: 900 }}>Lamma</div>
          <div style={{ fontSize: 10, color: '#00E59B' }}>bordlop company</div>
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
                style={{ textAlign: 'center', padding: 40, color: '#64748B' }}
              >
                No groups yet.
              </div>
            ) : (
              groups.map((g) => (
                <div
                  key={g.id}
                  onClick={() => setActiveGroup(g)}
                  style={{
                    background: '#111927',
                    padding: 16,
                    borderRadius: 16,
                    marginBottom: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    border: '1px solid #1E293B',
                  }}
                >
                  <b>{g.name}</b>
                  <span style={{ color: '#00E59B' }}>Open →</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'friends' && (
          <div>
            <div
              style={{
                background: '#111927',
                padding: 14,
                borderRadius: 16,
                marginBottom: 12,
              }}
            >
              <div
                style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 8 }}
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
                <div style={{ color: '#00E59B', fontSize: 12, marginTop: 6 }}>
                  {msg}
                </div>
              )}
            </div>
            <div
              style={{
                background: '#111927',
                padding: 14,
                borderRadius: 16,
                marginBottom: 14,
              }}
            >
              <div
                style={{ fontSize: 13, fontWeight: 'bold', marginBottom: 8 }}
              >
                Invite via Email to Download App
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  placeholder="friend@email.com"
                  value={invMail}
                  onChange={(e) => setInvMail(e.target.value)}
                  style={{ ...inp, marginBottom: 0 }}
                />
                <button
                  onClick={inviteEmail}
                  style={{ ...btn, background: '#00B8D4' }}
                >
                  <Mail size={18} /> Invite
                </button>
              </div>
            </div>
            {reqs.map((r) => (
              <div
                key={r.id}
                style={{
                  background: '#111927',
                  padding: 12,
                  borderRadius: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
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
                  style={{
                    background: '#111927',
                    padding: 12,
                    borderRadius: 12,
                    marginBottom: 8,
                  }}
                >
                  <b>{o?.full_name}</b> (@{o?.username})
                </div>
              );
            })}
          </div>
        )}

        {tab === 'profile' && (
          <div style={{ textAlign: 'center', paddingTop: 30 }}>
            <h2>{profile.full_name}</h2>
            <p style={{ color: '#00E59B' }}>@{profile.username}</p>
            <p style={{ color: '#64748B' }}>{profile.email}</p>
            <button
              onClick={() => supabase.auth.signOut()}
              style={{
                ...btn,
                background: '#EF4444',
                color: '#fff',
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
          background: '#111927',
          borderTop: '1px solid #1E293B',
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
            color: tab === 'groups' ? '#00E59B' : '#64748B',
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
            color: tab === 'friends' ? '#00E59B' : '#64748B',
            cursor: 'pointer',
          }}
        >
          <Users size={20} />
          <div style={{ fontSize: 11 }}>Friends</div>
        </button>
        <button
          onClick={() => setTab('profile')}
          style={{
            background: 'none',
            border: 'none',
            color: tab === 'profile' ? '#00E59B' : '#64748B',
            cursor: 'pointer',
          }}
        >
          <User size={20} />
          <div style={{ fontSize: 11 }}>Profile</div>
        </button>
      </div>
    </div>
  );
}
