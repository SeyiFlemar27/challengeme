import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { MOCK_CHALLENGES } from '@/lib/mock/data';
import { getStorage } from '@/lib/storage';
import { useWallet } from '@/context/WalletContext';
import type { Challenge, Entry } from '@/types';
import { generateId } from '@/lib/utils';
import { AgreementModal } from '@/components/agreements/AgreementModal';
import { toast } from 'sonner';

export function ChallengeEnter() {
  const params = useParams();
  const navigate = useNavigate();
  const challengeId = params.id || '';
  const allChallenges: Challenge[] = [...MOCK_CHALLENGES, ...getStorage<Challenge[]>('challenges', [])];
  const challenge = allChallenges.find(c => c.id === challengeId);
  const { balance, deductCoins } = useWallet();
  const [termsOpen, setTermsOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<'dorocoin' | 'card' | null>(null);
  const [loading, setLoading] = useState(false);

  const entries = getStorage<Entry[]>('userEntries', []);
  const hasEntered = entries.some(e => e.challengeId === challengeId);
  const isFree = !challenge || challenge.prizeType === 'bragging' || challenge.entryFee === 0;
  const totalPool = challenge ? challenge.entryFee * challenge.currentParticipants : 0;

  if (!challenge) return <Container><Section><p className="text-center text-[#9CA3AF] py-8">Challenge not found</p></Section></Container>;

  if (hasEntered) {
    return (
      <Container><Section>
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-2">Already Entered</h1>
          <p className="text-[#9CA3AF] mb-6">You have already entered this challenge.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="secondary" onClick={() => navigate(`/challenges/${challengeId}`)}>View Challenge</Button>
            <Button onClick={() => navigate('/my-entries')}>My Entries</Button>
          </div>
        </div>
      </Section></Container>
    );
  }

  const handleFreeEntry = () => {
    const entry: Entry = { id: `entry_${generateId()}`, challengeId, userId: localStorage.getItem('userId') || 'user_current', entryFee: 0, paymentMethod: 'dorocoin', status: 'active', enteredAt: new Date().toISOString(), challengeTitle: challenge.title, challengeImage: challenge.coverImage, challengeCategory: challenge.category, challengePhase: challenge.phase };
    const updated = [...entries, entry];
    localStorage.setItem('fdoro_userEntries', JSON.stringify(updated));
    toast.success('Entry submitted successfully');
    navigate(`/challenges/${challengeId}/entry-success`, { state: { entry, paymentMethod: 'free' } });
  };

  const handleDoroCoinPay = () => {
    if (balance < challenge.entryFee) { toast.error('Insufficient DoroCoins'); return; }
    setLoading(true);
    setTimeout(() => {
      deductCoins(challenge.entryFee, `Entry fee: ${challenge.title}`);
      const entry: Entry = { id: `entry_${generateId()}`, challengeId, userId: localStorage.getItem('userId') || 'user_current', entryFee: challenge.entryFee, paymentMethod: 'dorocoin', status: 'active', enteredAt: new Date().toISOString(), challengeTitle: challenge.title, challengeImage: challenge.coverImage, challengeCategory: challenge.category, challengePhase: challenge.phase };
      const updated = [...entries, entry];
      localStorage.setItem('fdoro_userEntries', JSON.stringify(updated));
      toast.success('Entry submitted successfully');
      navigate(`/challenges/${challengeId}/entry-success`, { state: { entry, paymentMethod: 'dorocoin', breakdown: { winner: challenge.entryFee * 0.5, creator: challenge.entryFee * 0.35, platform: challenge.entryFee * 0.15 } } });
      setLoading(false);
    }, 900);
  };

  const handleCardPay = () => {
    setLoading(true);
    setTimeout(() => {
      const entry: Entry = { id: `entry_${generateId()}`, challengeId, userId: localStorage.getItem('userId') || 'user_current', entryFee: challenge.entryFee, paymentMethod: 'card', status: 'active', enteredAt: new Date().toISOString(), challengeTitle: challenge.title, challengeImage: challenge.coverImage, challengeCategory: challenge.category, challengePhase: challenge.phase };
      const updated = [...entries, entry];
      localStorage.setItem('fdoro_userEntries', JSON.stringify(updated));
      toast.success('Entry submitted successfully');
      navigate(`/challenges/${challengeId}/entry-success`, { state: { entry, paymentMethod: 'card', breakdown: { winner: challenge.entryFee * 0.5, creator: challenge.entryFee * 0.35, platform: challenge.entryFee * 0.15 } } });
      setLoading(false);
    }, 900);
  };

  return (
    <Container><Section>
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Enter Challenge</h1>
        <Card className="overflow-hidden p-0">
          <img src={challenge.coverImage} alt="" className="w-full h-40 object-cover" />
          <div className="p-4">
            <Badge className="mb-2">{challenge.category}</Badge>
            <h2 className="text-lg font-semibold">{challenge.title}</h2>
            <p className="text-sm text-[#9CA3AF] mt-1">{challenge.description}</p>
          </div>
        </Card>

        {!isFree && (
          <Card>
            <h3 className="text-sm font-semibold mb-3">Prize Distribution</h3>
            <div className="flex h-3 rounded-full overflow-hidden mb-2">
              <div className="w-[50%] bg-emerald-500" /><div className="w-[35%] bg-yellow-500" /><div className="w-[15%] bg-gray-500" />
            </div>
            <div className="flex justify-between text-xs text-[#9CA3AF]">
              <span>Winner 50%</span><span>Creator 35%</span><span>Platform 15%</span>
            </div>
          </Card>
        )}

        <Button fullWidth onClick={() => isFree ? handleFreeEntry() : setTermsOpen(true)}>
          {isFree ? 'Enter Free Challenge' : `Enter Now (${challenge.entryFee} DC)`}
        </Button>

        <AgreementModal open={termsOpen} onClose={() => setTermsOpen(false)} title="Challenge Entry Agreement"
          onAgree={() => { setTermsOpen(false); if (isFree) handleFreeEntry(); else setPaymentOpen(true); }}>
          <p className="mb-2">By entering this challenge, you agree to:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Comply with all platform rules</li>
            <li>Submit original work</li>
            <li>Accept judging criteria</li>
            <li>Understand submission may be public</li>
            <li>Accept prize distribution terms (50/35/15)</li>
            {!isFree && <li>Entry fee is non-refundable</li>}
          </ul>
        </AgreementModal>

        {/* Payment Modal */}
        {paymentOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={() => setPaymentOpen(false)} />
            <div className="relative w-full max-w-sm bg-[#1C1C1F] border border-[rgba(255,255,255,0.08)] rounded-lg p-4 space-y-4">
              <h3 className="text-base font-semibold">Payment</h3>
              {!payMethod ? (
                <div className="space-y-3">
                  <Button fullWidth onClick={() => setPayMethod('dorocoin')}>Pay with DoroCoin (Balance: {balance})</Button>
                  <Button fullWidth variant="secondary" onClick={() => setPayMethod('card')}>Pay with Card</Button>
                </div>
              ) : payMethod === 'dorocoin' ? (
                <div className="space-y-3">
                  <p className="text-sm">Current balance: <span className="font-bold">{balance} DC</span></p>
                  {balance < challenge.entryFee && <p className="text-xs text-red-400">Insufficient balance. Need {challenge.entryFee - balance} more DC.</p>}
                  <Button fullWidth loading={loading} disabled={balance < challenge.entryFee} onClick={handleDoroCoinPay}>Pay {challenge.entryFee} DoroCoins</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Input placeholder="Cardholder Name" />
                  <Input placeholder="1234 5678 9012 3456" />
                  <div className="grid grid-cols-2 gap-2"><Input placeholder="MM/YY" /><Input placeholder="CVV" type="password" /></div>
                  <p className="text-xs text-[#6B7280]">This is a mock checkout for demonstration purposes.</p>
                  <Button fullWidth loading={loading} onClick={handleCardPay}>Pay ${challenge.entryFee}</Button>
                </div>
              )}
              <Button variant="ghost" fullWidth onClick={() => { setPaymentOpen(false); setPayMethod(null); }}>Cancel</Button>
            </div>
          </div>
        )}
      </div>
    </Section></Container>
  );
}
