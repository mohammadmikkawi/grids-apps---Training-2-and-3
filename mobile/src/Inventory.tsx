import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, Product, Branch, Draft, Session, daysLeft, validDate, errorMessage } from './api';
import { Card, Field, Button, Notice, styles as s } from './components/ui';

export function Inventory({ session }: { session: Session }) {
  const q = useQueryClient();
  const products = useQuery({ queryKey: ['products'], queryFn: () => api<Product[]>('products') });
  const branches = useQuery({ queryKey: ['branches'], queryFn: () => api<Branch[]>('branches') });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [editing, setEditing] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiry, setExpiry] = useState('');
  const [branch, setBranch] = useState(session.branchId);
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState<number | null>(null);
  const data = products.data || [];
  const reset = () => { setEditing(null); setName(''); setQuantity(''); setExpiry(''); setBranch(session.branchId); };
  const changed = () => { q.invalidateQueries({ queryKey: ['products'] }); q.invalidateQueries({ queryKey: ['audit'] }); };
  const save = useMutation({
    mutationFn: ({ draft, id }: { draft: Draft; id: number | null }) => api(id ? 'products/' + id : 'products', id ? 'PUT' : 'POST', draft),
    onSuccess: () => { changed(); reset(); setMessage('Product saved'); },
    onError: e => setMessage(errorMessage(e))
  });
  const remove = useMutation({
    mutationFn: (id: number) => api('products/' + id, 'DELETE'),
    onSuccess: () => { changed(); setConfirm(null); reset(); setMessage('Product deleted'); },
    onError: e => setMessage(errorMessage(e))
  });
  const submit = () => {
    const n = Number(quantity);
    if (!name.trim() || name.trim().length > 100 || !quantity.trim() || !Number.isInteger(n) || n < 0 || n > 1000000 || !validDate(expiry)) {
      setMessage('Enter a product name, whole quantity and valid date (YYYY-MM-DD).'); return;
    }
    setMessage('');
    save.mutate({ id: editing, draft: { name: name.trim(), quantity: n, expiryDate: expiry, branchId: branch } });
  };
  const soon = (p: Product) => daysLeft(p.expiryDate) >= 0 && daysLeft(p.expiryDate) <= 7;
  const expired = (p: Product) => daysLeft(p.expiryDate) < 0;
  const visible = data.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'All' || (filter === 'Soon' ? soon(p) : expired(p))));
  return <>
    <Card><Text style={s.heading}>Inventory overview</Text>
      <View style={s.row}>{[
        { label: 'Products', count: data.length }, { label: 'Expiring soon', count: data.filter(soon).length },
        { label: 'Expired', count: data.filter(expired).length }
      ].map(stat => <View key={stat.label} style={s.stat}><Text style={s.count}>{products.isPending ? '—' : stat.count}</Text><Text style={s.muted}>{stat.label}</Text></View>)}</View>
    </Card>
    <Card><Text style={s.heading}>{editing ? 'Edit product' : 'Add product'}</Text>
      <Field label="Product name" value={name} onChange={setName} />
      <Field label="Quantity" value={quantity} onChange={setQuantity} numeric />
      <Field label="Expiry date" value={expiry} onChange={setExpiry} placeholder="YYYY-MM-DD" />
      <Text style={s.label}>Branch</Text><View style={s.row}>{branches.data?.map(b => <Button key={b.id}
        title={b.name} kind={branch === b.id ? 'primary' : 'secondary'} onPress={() => setBranch(b.id)} />)}</View>
      <View style={s.row}><Button title={save.isPending ? 'Saving…' : 'Save product'} disabled={save.isPending || !branches.data} onPress={submit} />
        {editing !== null && <Button title="Cancel edit" kind="secondary" onPress={reset} />}</View>
      <Notice text={message} />
    </Card>
    <Card><Text style={s.heading}>Products</Text>
      <Field label="Search" placeholder="Product name" value={search} onChange={setSearch} />
      <View style={s.row}>{['All', 'Soon', 'Expired'].map(f => <Button key={f} title={f} kind={f === filter ? 'primary' : 'secondary'} onPress={() => setFilter(f)} />)}</View>
      {products.isPending && <Text>Loading products…</Text>}
      {(products.error || branches.error) && <><Notice text={errorMessage(products.error || branches.error)} /><Button title="Retry" onPress={() => { products.refetch(); branches.refetch(); }} /></>}
      {!products.isPending && !products.error && !visible.length && <Text style={s.muted}>No matching products</Text>}
      {visible.map(p => <View key={p.id} style={s.item}><Text style={s.heading}>{p.name}</Text>
        <Text style={s.muted}>{p.branchName} / Quantity: {p.quantity}</Text>
        <Text style={{ color: expired(p) ? '#a23d36' : soon(p) ? '#956211' : '#245b48' }}>{p.expiryDate} — {expired(p) ? 'Expired' : daysLeft(p.expiryDate) + ' days left'}</Text>
        <View style={s.row}><Button title="Edit" kind="secondary" onPress={() => {
          setEditing(p.id); setName(p.name); setQuantity(String(p.quantity)); setExpiry(p.expiryDate); setBranch(p.branchId); setMessage('Editing ' + p.name);
        }} />
          {session.role === 'Admin' && <Button title={confirm === p.id ? 'Confirm delete' : 'Delete'} kind="danger"
            disabled={remove.isPending} onPress={() => confirm === p.id ? remove.mutate(p.id) : setConfirm(p.id)} />}
          {confirm === p.id && <Button title="Cancel" kind="secondary" onPress={() => setConfirm(null)} />}</View>
      </View>)}
    </Card>
  </>;
}
