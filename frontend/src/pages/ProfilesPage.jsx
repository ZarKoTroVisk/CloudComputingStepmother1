import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

const TEAM_MEMBERS = [
  {
    initials: 'PA',
    name: 'Putu Argya Deriandra',
    nim: '103012440010',
    tag: 'Stepmother lover',
    bio: 'Believes people should read "A Stepmother Marchen"',
  },
  {
    initials: 'MH',
    name: 'Muhammad Hadyan Ghossan Susilo',
    nim: '103012440008',
    tag: 'The lover of romance',
    bio: 'Read too much "86" and should read Stepmother Marchen',
  },
  {
    initials: 'HA',
    name: 'Hafizh Azrial',
    nim: '103012440017',
    tag: 'Spurs Fan',
    bio: 'An ally of furries and a spurs fan. Needs to read Stepmother Marchen',
  },
  {
    initials: 'FJ',
    name: 'Farrell Jeremiah Nusah',
    nim: '103012440009',
    tag: 'The Lover of Keyboards',
    bio: 'Loves Keyboards a bit too much and is bad at CS2. Should read Stepmother Marchen',
  },
];

export default function ProfilesPage() {
  useEffect(() => {
    document.title = 'Team Profiles — CheckYoSpecs';
  }, []);

  return (
    <main className="page-shell">
      <Header />

      {/* Profile Banner */}
      <section className="profiles-hero">
        <div>
          <h1>Stemother Lovers (Group 4) - Team Profiles</h1>
          <p>
            The makers of <strong>CheckYoSpecs</strong> for Cloud Computing (Telkom University).
          </p>
        </div>
      </section>

      {/* 4 Member Profile Cards */}
      <section className="profiles-grid">
        {TEAM_MEMBERS.map((member) => (
          <article key={member.nim} className="profile-card">
            <div className="profile-top">
              <div className="profile-avatar">{member.initials}</div>
              <div>
                <h2 className="profile-name">{member.name}</h2>
                <div className="profile-id">NIM: {member.nim}</div>
              </div>
            </div>
            <div className="profile-meta-row">
              <span className="genre-pill">{member.tag}</span>
            </div>
            <p className="profile-bio">{member.bio}</p>
          </article>
        ))}
      </section>

      <div className="filter-actions">
        <Link to="/" className="btn btn-rose">
          &larr; Back to Compatibility Checker
        </Link>
        <span className="query-meta">School of Computing • Telkom University • 2026</span>
      </div>
    </main>
  );
}
