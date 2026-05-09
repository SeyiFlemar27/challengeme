import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { PageHeader } from '@/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { MOCK_CHALLENGES } from '@/lib/mock/data';
import { getStorage } from '@/lib/storage';
import { useRole } from '@/context/RoleContext';
import type { Challenge } from '@/types';
import { getTimeUntil } from '@/lib/utils';
import { Plus, Users } from 'lucide-react';

const STATUSES = ['All', 'live', 'upcoming', 'ended'];

export function Challenges() {
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { isCreator } = useRole();

  const allChallenges: Challenge[] = [...MOCK_CHALLENGES, ...getStorage<Challenge[]>('challenges', [])];
  const filtered = allChallenges.filter(c => {
    const sMatch = status === 'All' || c.status === status;
    const qMatch = !search || c.title.toLowerCase().includes(search.toLowerCase());
    return sMatch && qMatch;
  });

  return (
    <Container>
      <Section>
        <PageHeader title="Challenges" subtitle="Browse and join competitions"
          actions={isCreator ? <Button onClick={() => navigate('/challenges/create')}><Plus size={16} /> Create Challenge</Button> : undefined} />
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex gap-2">
            {STATUSES.map(s => (
              <button key={s} onClick={() => setStatus(s)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${status === s ? 'gold-gradient text-black font-semibold border-transparent' : 'border-[rgba(255,255,255,0.08)] text-[#9CA3AF]'}`}>
                {s === 'All' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <Input placeholder="Search challenges..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(c => (
            <Card key={c.id} onClick={() => navigate(`/challenges/${c.id}`)} className="overflow-hidden p-0">
              <div className="relative">
                <img src={c.coverImage} alt="" className="w-full h-36 object-cover" loading="lazy" />
                <Badge variant={c.status === 'live' ? 'success' : c.status === 'upcoming' ? 'info' : 'default'} className="absolute top-2 left-2">{c.status}</Badge>
                <Badge className="absolute top-2 right-2">{c.format}</Badge>
              </div>
              <div className="p-4">
                <p className="text-xs text-[#9CA3AF] mb-1">{c.category}</p>
                <p className="font-semibold text-sm mb-1">{c.title}</p>
                <p className="text-xs text-[#9CA3AF] line-clamp-2 mb-3">{c.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9CA3AF]">{getTimeUntil(c.startDate)}</span>
                  <span className="flex items-center gap-1"><Users size={12} />{c.currentParticipants}</span>
                  {c.entryFee > 0 ? <span className="gold-text font-medium">{c.entryFee} DC</span> : <span className="text-emerald-400">Free</span>}
                </div>
              </div>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && <p className="text-center text-[#9CA3AF] py-8">No challenges found</p>}
      </Section>
    </Container>
  );
}
