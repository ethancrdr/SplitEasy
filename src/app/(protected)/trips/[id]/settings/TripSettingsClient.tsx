'use client';

import * as React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar } from '@/components/ui/wireframe';
import { Copy, Link2, Check, Download } from 'lucide-react';
import { RemoveMemberDialog } from './RemoveMemberDialog';
import type { TripMember } from '@/types';
import { useT } from '@/lib/i18n/I18nProvider';

interface TripSettingsClientProps {
  trip: {
    id: string;
    name: string;
    description: string | null;
    currency: string;
    owner_id: string;
  };
  members: (TripMember & { profile?: { full_name?: string } })[];
  currentUserId: string;
}

export function TripSettingsClient({ trip, members, currentUserId }: TripSettingsClientProps) {
  const t = useT();
  const router = useRouter();
  const [removingMember, setRemovingMember] = React.useState<TripMember | null>(null);
  const [deletingTrip, setDeletingTrip] = React.useState(false);
  const [inviteUrl, setInviteUrl] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const isOwner = trip.owner_id === currentUserId;

  const handleUpdateTrip = async (formData: FormData) => {
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const currency = formData.get('currency') as string;

    const supabase = createClient();
    const { error } = await supabase
      .from('trips')
      .update({
        name,
        description: description || null,
        currency,
        updated_at: new Date().toISOString(),
      })
      .eq('id', trip.id);

    if (error) {
      toast.error('Error al actualizar viaje');
    } else {
      toast.success('Viaje actualizado');
      router.refresh();
    }
  };

  const handleDeleteTrip = async () => {
    if (!confirm('¿Estás seguro? Esto eliminará todos los gastos y datos asociados.')) {
      return;
    }

    setDeletingTrip(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('trips')
        .delete()
        .eq('id', trip.id);

      if (error) throw error;

      toast.success('Viaje eliminado');
      window.location.href = '/dashboard';
    } catch (error) {
      toast.error('Error al eliminar viaje');
      setDeletingTrip(false);
    }
  };

  const handleCreateInvite = async () => {
    try {
      const response = await fetch('/api/invites/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripId: trip.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear enlace');
      }

      setInviteUrl(data.url);
      await navigator.clipboard.writeText(data.url);
      toast.success('Enlace copiado');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al crear enlace');
    }
  };

  return (
    <div className="p-8">
      <div className="mx-auto max-w-2xl">
        <Button variant="ghost" asChild className="mb-4">
          <Link href={`/trips/${trip.id}`}>← Volver al viaje</Link>
        </Button>

        <h1 className="text-3xl font-bold tracking-tight mb-8">Configuración del viaje</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>General</CardTitle>
            <CardDescription>Actualiza el nombre, descripción y moneda del viaje</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={handleUpdateTrip} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del viaje</Label>
                <Input id="name" name="name" defaultValue={trip.name} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <textarea
                  id="description"
                  name="description"
                  defaultValue={trip.description || ''}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Moneda</Label>
                <select
                  id="currency"
                  name="currency"
                  defaultValue={trip.currency}
                  className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="CRC">CRC — Costa Rican Colon</option>
                  <option value="MXN">MXN — Mexican Peso</option>
                  <option value="COP">COP — Colombian Peso</option>
                </select>
              </div>
              <Button type="submit">Guardar cambios</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Miembros</CardTitle>
            <CardDescription>Miembros actuales del viaje</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between py-2 border-b border-[var(--border-soft)] last:border-b-0">
                  <div className="flex items-center gap-3">
                    <Avatar name={member.profile?.full_name || '?'} size={36} />
                    <div>
                      <p className="font-medium text-[var(--foreground)]">
                        {member.profile?.full_name || 'Unknown'}
                        {member.user_id === currentUserId && (
                          <span className="ml-2 text-xs font-extrabold text-[var(--primary)] bg-[var(--primary-soft)] px-2 py-1 rounded-[9px]">Tú</span>
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground capitalize">{member.role}</p>
                    </div>
                  </div>
                  {member.role !== 'owner' && isOwner && (
                    <button
                      onClick={() => setRemovingMember(member)}
                      className="px-3 py-1.5 rounded-[10px] text-sm font-semibold text-[var(--destructive)] hover:bg-[#FFF5F4] transition-all"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Invitar miembros</CardTitle>
            <CardDescription>Genera un enlace único para invitar a alguien al viaje</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleCreateInvite} className="gap-2">
              <Link2 className="h-4 w-4" />
              Generar enlace de invitación
            </Button>
            {inviteUrl && (
              <div className="rounded-[10px] border border-[var(--border-soft)] bg-[#F7F9F8] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-mono truncate">{inviteUrl}</p>
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(inviteUrl);
                      toast.success('Enlace copiado');
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="shrink-0 rounded-[10px] p-2 hover:bg-[var(--primary-soft)] transition-all"
                  >
                    {copied ? <Check className="h-4 w-4 text-[var(--primary)]" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Los enlaces expiran en 7 días y son de un solo uso
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Exportar datos</CardTitle>
            <CardDescription>Descarga los gastos y balances de este viaje</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="gap-2">
              <a href={`/trips/${trip.id}/export?format=csv`} download>
                <Download className="h-4 w-4" aria-hidden="true" />
                Exportar CSV
              </a>
            </Button>
            <Button asChild variant="outline" className="gap-2">
              <a href={`/trips/${trip.id}/export?format=json`} download>
                <Download className="h-4 w-4" aria-hidden="true" />
                Exportar JSON
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Zona de peligro</CardTitle>
            <CardDescription>Acciones irreversibles.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button
              variant="destructive"
              onClick={handleDeleteTrip}
              disabled={deletingTrip}
            >
              {deletingTrip ? 'Eliminando...' : 'Eliminar viaje'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <RemoveMemberDialog
        open={!!removingMember}
        onOpenChange={(open) => !open && setRemovingMember(null)}
        member={removingMember}
        tripId={trip.id}
        isOwner={removingMember?.user_id === currentUserId}
      />
    </div>
  );
}