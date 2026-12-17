import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, Staff, Audit, Branch, errorMessage } from './api';
import { Card, Field, Button, Notice, styles as s } from './components/ui';

export function EmployeeManagement() {
  const q = useQueryClient();
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api<Staff[]>('staff') });
  const branches = useQuery({ queryKey: ['branches'], queryFn: () => api<Branch[]>('branches') });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branchId, setBranchId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const changed = () => { q.invalidateQueries({ queryKey: ['staff'] }); q.invalidateQueries({ queryKey: ['audit'] }); };
  const add = useMutation({
    mutationFn: (data: { email: string; password: string; branchId: number }) => api('staff', 'POST', data),
    onSuccess: () => { changed(); setEmail(''); setPassword(''); setMessage('Employee created'); },
    onError: e => setMessage(errorMessage(e))
  });
  const toggle = useMutation({
    mutationFn: (user: Staff) => api('staff/' + user.id + '/active', 'PATCH', { active: !user.active }),
    onSuccess: () => { changed(); setMessage('Account status updated'); },
    onError: e => setMessage(errorMessage(e))
  });
  return <>
    <Card><Text style={s.heading}>New employee</Text>
      <Field label="Email" value={email} onChange={setEmail} placeholder="name@company.com" />
      <Field label="Temporary password (12+ characters)" value={password} onChange={setPassword} password />
      <Text style={s.label}>Branch</Text><View style={s.row}>{branches.data?.map(b => <Button key={b.id}
        title={b.name} kind={branchId === b.id ? 'primary' : 'secondary'} onPress={() => setBranchId(b.id)} />)}</View>
      <Button title={add.isPending ? 'Creating…' : 'Create employee'} disabled={add.isPending} onPress={() => {
        if (!email.includes('@') || password.length < 12 || branchId === null) { setMessage('Enter an email, valid password and branch.'); return; }
        add.mutate({ email: email.trim(), password, branchId });
      }} /><Notice text={message} />
    </Card>
    <Card><Text style={s.heading}>Team accounts</Text>
      {staff.isPending && <Text>Loading…</Text>}
      {staff.error && <><Notice text={errorMessage(staff.error)} /><Button title="Retry" onPress={() => staff.refetch()} /></>}
      {branches.error && <><Notice text={errorMessage(branches.error)} /><Button title="Retry branches" onPress={() => branches.refetch()} /></>}
      {staff.data?.map(u => <View style={s.item} key={u.id}>
        <Text style={s.label}>{u.email}</Text>
        <Text style={s.muted}>{u.role} / {u.branchName} / {u.active ? 'Active' : 'Disabled'}</Text>
        {u.role === 'Employee' && <Button title={u.active ? 'Disable account' : 'Enable account'} kind={u.active ? 'danger' : 'secondary'}
          disabled={toggle.isPending} onPress={() => toggle.mutate(u)} />}
      </View>)}
    </Card>
  </>;
}

export function AuditHistory() {
  const log = useQuery({ queryKey: ['audit'], queryFn: () => api<Audit[]>('audit') });
  return <Card><View style={s.row}><Text style={s.heading}>Activity history</Text><Button title="Refresh" kind="secondary" onPress={() => log.refetch()} /></View>
    <Text style={s.muted}>Latest 100 recorded actions</Text>
    {log.isPending && <Text>Loading…</Text>}{log.error && <Notice text={errorMessage(log.error)} />}
    {log.data?.length === 0 && <Text>No activity yet</Text>}
    {log.data?.map(a => <View key={a.id} style={s.item}>
      <Text style={s.label}>{a.action.replace(/\./g, ' / ').replace(/_/g, ' ')}</Text>
      <Text>{a.target} — Actor #{a.actorId}</Text>
      <Text style={s.muted}>{new Date(a.createdAt.endsWith('Z') ? a.createdAt : a.createdAt + 'Z').toLocaleString()}</Text>
    </View>)}
  </Card>;
}
