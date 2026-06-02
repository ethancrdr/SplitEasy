'use client';

import { recordSettlement } from './actions';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

interface SettleButtonProps {
  tripId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export function SettleButton({ tripId, fromUserId, toUserId, amount }: SettleButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSettle = async () => {
    setLoading(true);
    const result = await recordSettlement(tripId, fromUserId, toUserId, amount);
    if (result.success) {
      toast.success('Settlement recorded');
      router.refresh();
    } else {
      toast.error(result.error || 'Could not record the settlement');
      setLoading(false);
    }
  };

  return (
    <Button size="sm" onClick={handleSettle} disabled={loading}>
      <Check className="mr-1 h-4 w-4" />
      {loading ? 'Recording…' : 'Settle'}
    </Button>
  );
}
