import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { MOCK_CHALLENGES } from '@/lib/mock/data';
import { getStorage } from '@/lib/storage';
import type { Challenge, Entry } from '@/types';
import { formatDateTime, formatDate } from '@/lib/utils';
import { Users, Share2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { AgreementModal } from '@/components/agreements/AgreementModal';
import { Input } from '@/components/ui/Input';
import { SubmissionFormModal } from '@/components/challenge/SubmissionFormModal';

export function ChallengeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const allChallenges: Challenge[] = [...MOCK_CHALLENGES, ...getStorage<Challenge[]>('challenges', [])];
  const challenge = allChallenges.find(c => c.id === id);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);
  const entries = getStorage<Entry[]>('userEntries', []);
  const hasEntered = entries.some(e => e.challengeId === id);

  if (!challenge) return <Container><Section><p className="text-center text-[#9CA3AF] py-8">Challenge not found</p></Section></Container>;

  const isFree = challenge.prizeType === 'bragging' || challenge.entryFee === 0;
  const totalPool = challenge.entryFee * challenge.currentParticipants;

  const handleShare = () => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied'); };

  const getActionButtons = () => {
    switch (challenge.phase) {
      case 'upcoming':
        return <Button disabled fullWidth>Registration opens soon</Button>;
      case 'entry_open':
        if (hasEntered) {
          return (
            <div className="space-y-2">
              <Button fullWidth onClick={() => setSubmitOpen(true)}>Submit Your Work</Button>
              <Button fullWidth variant="secondary" onClick={() => navigate(`/challenges/${id}/voting`)}>View Submissions and Vote</Button>
            </div>
          );
        }
        return <Button fullWidth onClick={() => navigate(`/challenges/${id}/enter`)}>{isFree ? 'Enter Free Challenge' : `Enter Now (${challenge.entryFee} DC)`}</Button>;
      case 'entry_closed':
        return <Button disabled fullWidth>Entry Closed</Button>;
      case 'voting':
        return <Button fullWidth onClick={() => navigate(`/challenges/${id}/voting`)}>View Submissions and Vote</Button>;
      case 'pending_verification':
      case 'completed':
        return <Button fullWidth onClick={() => navigate(`/challenges/${id}/winners`)}>View Winners</Button>;
      default:
        return null;
    }
  };

  return (
    <Container>
      <Section>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <img src={challenge.coverImage} alt="" className="w-full h-48 md:h-64 object-cover rounded-lg" loading="lazy" />
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge>{challenge.category}</Badge>
                <Badge variant={challenge.status === 'live' ? 'success' : challenge.status === 'upcoming' ? 'info' : 'default'}>{challenge.status}</Badge>
                <Badge>{challenge.format}</Badge>
              </div>
              <h1 className="text-3xl font-bold mb-2">{challenge.title}</h1>
              <p className="text-[#9CA3AF] text-sm">{challenge.description}</p>
            </div>

            {/* Prize Distribution */}
            {!isFree && (
              <Card>
                <h3 className="text-sm font-semibold mb-3">Prize Distribution</h3>
                <div className="flex h-3 rounded-full overflow-hidden mb-3">
                  <div className="w-[50%] bg-emerald-500" />
                  <div className="w-[35%] bg-yellow-500" />
                  <div className="w-[15%] bg-gray-500" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div><span className="text-emerald-400 font-medium">Winner: 50%</span><br /><span className="text-[#9CA3AF]">{(totalPool * 0.5).toFixed(0)} DC</span></div>
                  <div><span className="text-yellow-400 font-medium">Creator: 35%</span><br /><span className="text-[#9CA3AF]">{(totalPool * 0.35).toFixed(0)} DC</span></div>
                  <div><span className="text-gray-400 font-medium">Platform: 15%</span><br /><span className="text-[#9CA3AF]">{(totalPool * 0.15).toFixed(0)} DC</span></div>
                </div>
              </Card>
            )}

            {/* Timeline */}
            <Card>
              <h3 className="text-sm font-semibold mb-3">Timeline</h3>
              <div className="space-y-3">
                {[
                  { label: 'Registration Deadline', date: challenge.registrationDeadline },
                  { label: 'Challenge Start', date: challenge.startDate },
                  { label: 'Challenge End', date: challenge.endDate },
                  ...(challenge.votingEndDate ? [{ label: 'Voting End', date: challenge.votingEndDate }] : []),
                  ...(challenge.resultsDate ? [{ label: 'Results', date: challenge.resultsDate }] : []),
                ].map((t, i) => {
                  const past = new Date(t.date) < new Date();
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${past ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                      <span className="text-sm flex-1">{t.label}</span>
                      <span className="text-xs text-[#9CA3AF]">{formatDate(t.date)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Rules */}
            {challenge.rules.length > 0 && (
              <Card>
                <h3 className="text-sm font-semibold mb-3">Rules</h3>
                <ul className="space-y-2">
                  {challenge.rules.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#9CA3AF]"><Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />{r}</li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Comments */}
            <Card>
              <h3 className="text-sm font-semibold mb-3">Comments</h3>
              <div className="space-y-3 mb-4">
                {[
                  { name: 'Alex Rivera', text: 'This looks amazing! Can\'t wait to participate.', time: '2h ago' },
                  { name: 'Jordan Lee', text: 'The prize pool is impressive. Good luck everyone!', time: '5h ago' },
                ].map((c, i) => (
                  <div key={i} className="bg-[#161618] rounded-md p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{c.name}</span>
                      <span className="text-xs text-[#6B7280]">{c.time}</span>
                    </div>
                    <p className="text-xs text-[#9CA3AF]">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input placeholder="Add a comment..." value={comment} onChange={e => setComment(e.target.value)} />
                <Button onClick={() => { setComment(''); toast.success('Comment posted'); }} disabled={!comment.trim()}>Post</Button>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Entry Fee</span><span className="text-sm font-medium">{isFree ? <span className="text-emerald-400">Free</span> : `${challenge.entryFee} DC`}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Participants</span><span className="text-sm font-medium flex items-center gap-1"><Users size={14} /> {challenge.currentParticipants}/{challenge.maxParticipants}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Format</span><span className="text-sm font-medium">{challenge.format}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Prize Type</span><span className="text-sm font-medium">{challenge.prizeType}</span></div>
                {challenge.prizeDescription && <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Prize</span><span className="text-sm font-medium gold-text">{challenge.prizeDescription}</span></div>}
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">Start</span><span className="text-xs">{formatDateTime(challenge.startDate)}</span></div>
                <div className="flex items-center justify-between"><span className="text-xs text-[#9CA3AF]">End</span><span className="text-xs">{formatDateTime(challenge.endDate)}</span></div>
              </div>
              <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.08)] space-y-2">
                {getActionButtons()}
                <Button variant="ghost" fullWidth onClick={handleShare}><Share2 size={14} /> Share</Button>
              </div>
            </Card>

            {hasEntered && (challenge.phase === 'entry_open' || challenge.phase === 'voting') && (
              <Card className="border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-2 mb-2">
                  <Check size={16} className="text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-400">You are entered</span>
                </div>
                <p className="text-xs text-[#9CA3AF] mb-3">Submit your work before the deadline to participate in voting.</p>
                <Button fullWidth onClick={() => setSubmitOpen(true)}>Submit Your Work</Button>
              </Card>
            )}

            {challenge.sponsorshipEnabled && (
              <Card>
                <h3 className="text-sm font-semibold mb-2">Sponsorship</h3>
                <p className="text-xs text-[#9CA3AF] mb-3">Fund the prize and negotiate ROI split.</p>
                <Button variant="secondary" fullWidth onClick={() => setSponsorOpen(true)}>Propose Sponsorship</Button>
              </Card>
            )}
          </div>
        </div>
      </Section>
      <AgreementModal open={sponsorOpen} onClose={() => setSponsorOpen(false)} onAgree={() => { toast.success('Sponsorship proposed'); setSponsorOpen(false); }} title="Sponsor Agreement">
        <p className="mb-2">By proposing a sponsorship, you agree to the following terms:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Sponsor will fund the designated prize amount.</li>
          <li>Default ROI split is 12% to sponsor, 3% to creator.</li>
          <li>Both parties must agree before sponsorship is finalized.</li>
          <li>Platform retains standard 15% fee.</li>
          <li>Sponsorship terms are binding once confirmed.</li>
        </ul>
      </AgreementModal>
      <SubmissionFormModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        challengeId={id || ''}
        onSuccess={() => navigate(`/challenges/${id}/submission-success`)}
      />
    </Container>
  );
}
