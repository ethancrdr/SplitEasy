'use client';

import * as React from 'react';
import { Card, Avatar, MintButton } from '@/components/ui/wireframe';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from '@supabase/supabase-js';

interface ProfileClientProps {
  user: User;
  profile: { id: string; full_name: string; avatar_url: string | null } | null;
}

const ROWS = [
  { icon: '👤', label: 'Editar perfil', key: 'edit' },
  { icon: '💰', label: 'Moneda principal', key: 'currency', value: 'MXN' },
  { icon: '🔔', label: 'Notificaciones', key: 'notifications' },
  { icon: '👥', label: 'Amigos frecuentes', key: 'friends', value: '0' },
  { icon: '☀️', label: 'Apariencia', key: 'theme', value: 'Sistema' },
];

export function ProfileClient({ user, profile }: ProfileClientProps) {
  const [editOpen, setEditOpen] = React.useState(false);
  const [fullName, setFullName] = React.useState(profile?.full_name || '');

  const userName = profile?.full_name || user.email?.split('@')[0] || 'User';
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleSaveProfile = async () => {
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.id);
      setEditOpen(false);
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.4px] text-[#1E2B28]">
            Perfil
          </h1>
        </div>

        <Card className="rounded-[24px] p-6 flex items-center gap-4.5 mb-6">
          <Avatar name={userName} size={68} />
          <div className="flex-1 min-w-0">
            <p className="font-display text-[23px] font-semibold text-[#1E2B28]">{userName}</p>
            <p className="text-[14px] font-bold text-[#8A9994]">@{userName.toLowerCase().replace(/\s+/g, '')} · {user.email}</p>
          </div>
          <MintButton variant="ghost" className="w-auto" onClick={() => setEditOpen(true)}>
            Editar
          </MintButton>
        </Card>

        <div className="mt-6">
          <h2 className="font-display text-[20px] font-semibold text-[#1E2B28] mb-4">Ajustes</h2>

          <Card className="rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] overflow-hidden">
            {ROWS.map((row, i) => (
              <div
                key={row.key}
                className={`flex items-center gap-3.5 px-5 py-4 cursor-pointer hover:bg-[#F6F8F7] transition-all ${
                  i < ROWS.length - 1 ? 'border-b border-[#EAEFED]' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-[12px] bg-[#E6F8F2] flex items-center justify-center text-lg">
                  {row.icon}
                </div>
                <span className="flex-1 text-[15.5px] font-bold text-[#1E2B28]">{row.label}</span>
                {row.value && <span className="text-[14px] font-bold text-[#8A9994]">{row.value}</span>}
                <svg className="w-4 h-4 text-[#8A9994]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
                </svg>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-[#EAEFED]">
            <DialogTitle className="font-display text-[20px] font-semibold text-[#1E2B28]">Editar perfil</DialogTitle>
            <DialogDescription className="text-[#8A9994] text-sm">Actualiza tu información personal</DialogDescription>
          </DialogHeader>

          <div className="px-6 py-5 space-y-4">
            <div className="flex justify-center">
              <Avatar name={fullName || '?'} size={80} />
            </div>

            <div>
              <Label className="text-[13px] font-bold text-[#4B5B57] mb-2 block">Nombre completo</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre"
                className="bg-[#F6F8F7] border-none rounded-[15px] py-3 px-4 text-[16px] font-bold"
              />
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-[#EAEFED]">
            <MintButton className="w-full" onClick={handleSaveProfile}>
              Guardar cambios
            </MintButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}