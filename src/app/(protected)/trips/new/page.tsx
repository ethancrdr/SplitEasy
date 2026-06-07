'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  CURRENCIES,
  GROUP_TYPES,
  GROUP_TYPE_LABELS,
  GROUP_TYPE_ICONS,
  GROUP_TYPE_DESCRIPTIONS,
  type GroupType,
} from '@/lib/constants';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

type Step = 'type' | 'info' | 'currency' | 'members';

export default function NewTripPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = React.useState<Step>('info');
  const [loading, setLoading] = React.useState(false);
  
  // Form state
  const [groupType, setGroupType] = React.useState<GroupType>('trip');
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [currency, setCurrency] = React.useState('USD');
  const [memberEmails, setMemberEmails] = React.useState<string[]>([]);
  const [newEmail, setNewEmail] = React.useState('');

  const steps: Step[] = ['type', 'info', 'currency', 'members'];
  const currentStepIndex = steps.indexOf(step);

  const handleNext = () => {
    const nextStep = steps[currentStepIndex + 1];
    if (nextStep) setStep(nextStep);
  };

  const handleBack = () => {
    const prevStep = steps[currentStepIndex - 1];
    if (prevStep) setStep(prevStep);
  };

  const addMemberEmail = () => {
    const email = newEmail.trim();
    if (!email) return;
    if (!memberEmails.includes(email)) {
      setMemberEmails([...memberEmails, email]);
    }
    setNewEmail('');
  };

  const removeMemberEmail = (email: string) => {
    setMemberEmails(memberEmails.filter(e => e !== email));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch('/api/trips/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          currency,
          groupType,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || 'Failed to create trip');
        setLoading(false);
        return;
      }

      toast.success('Group created successfully!');
      router.push(`/trips/${result.trip.id}`);
    } catch (err) {
      console.error('Create group error:', err);
      toast.error('Failed to create group');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl p-8">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <a href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to dashboard
            </a>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Create a group</h1>
          <p className="mt-2 text-muted-foreground">
            Trips, roommates, couples, events — set it up in a few simple steps
          </p>
        </div>

        {/* Progress indicator */}
        <div className="mb-8 flex items-center gap-2">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div
                className={`h-1.5 w-12 rounded-full transition-colors ${
                  i <= currentStepIndex ? 'bg-primary' : 'bg-muted'
                }`}
              />
            </React.Fragment>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 'type' && 'What kind of group?'}
              {step === 'info' && 'Group information'}
              {step === 'currency' && 'Choose a currency'}
              {step === 'members' && 'Invite members (optional)'}
            </CardTitle>
            <CardDescription>
              {step === 'type' && 'Pick the kind of shared expenses you want to track'}
              {step === 'info' && 'Give your group a name so everyone knows what it\'s for'}
              {step === 'currency' && 'All expenses and balances will be shown in this currency'}
              {step === 'members' && 'You can always add more people later'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {step === 'type' && (
              <div className="grid grid-cols-2 gap-3">
                {GROUP_TYPES.map((gt) => (
                  <button
                    key={gt}
                    type="button"
                    onClick={() => setGroupType(gt)}
                    aria-pressed={groupType === gt}
                    className={`flex flex-col items-start gap-1 rounded-lg border p-4 text-left transition-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      groupType === gt
                        ? 'border-primary bg-primary/5'
                        : 'border-input hover:bg-accent'
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">{GROUP_TYPE_ICONS[gt]}</span>
                    <span className="text-sm font-semibold">{GROUP_TYPE_LABELS[gt]}</span>
                    <span className="text-xs text-muted-foreground">{GROUP_TYPE_DESCRIPTIONS[gt]}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 'info' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder={groupType === 'trip' ? 'Weekend in Barcelona' : groupType === 'household' ? 'Apartment 4B' : GROUP_TYPE_LABELS[groupType]}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <textarea
                    id="description"
                    placeholder="What's this trip for?"
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </>
            )}

            {step === 'currency' && (
              <div className="grid grid-cols-2 gap-3">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`flex items-center justify-between rounded-lg border p-4 text-left transition-default ${
                      currency === c.code
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-input hover:bg-accent'
                    }`}
                  >
                    <div>
                      <span className="text-lg font-semibold">{c.symbol}</span>
                      <span className="ml-2 text-sm">{c.code}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{c.name}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 'members' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="friend@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMemberEmail())}
                  />
                  <Button type="button" variant="outline" onClick={addMemberEmail}>
                    Add
                  </Button>
                </div>

                {memberEmails.length > 0 && (
                  <div className="space-y-2">
                    {memberEmails.map((email) => (
                      <div
                        key={email}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <span className="text-sm">{email}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMemberEmail(email)}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {memberEmails.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    You&apos;ll be able to invite members after creating the trip
                  </p>
                )}
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4">
              {currentStepIndex > 0 ? (
                <Button variant="outline" onClick={handleBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              ) : (
                <div />
              )}

              {currentStepIndex < steps.length - 1 ? (
                <Button onClick={handleNext}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? 'Creating...' : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Create group
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
