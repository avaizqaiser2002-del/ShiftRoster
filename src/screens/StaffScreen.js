import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput,
  StyleSheet, Alert, Modal,
} from 'react-native';
import { CAT_STYLE, ALL_CATEGORIES } from '../data';

const GROUPS = [1, 2, 3, 4, 5, 6, 7];
const DAY_OF = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const BLANK = { erp: '', name: '', category: 'OW', role: '', group: 1 };

export default function StaffScreen({ staff, setStaff, setHistory }) {
  const [search,    setSearch]    = useState('');
  const [filterCat, setFilterCat] = useState('ALL');
  const [filterGrp, setFilterGrp] = useState(0);  // 0 = all
  const [modal,     setModal]     = useState(null); // null | 'edit' | 'add'
  const [form,      setForm]      = useState(BLANK);

  const filtered = useMemo(() => staff.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                        s.erp.includes(search);
    const matchCat = filterCat === 'ALL' || s.category === filterCat;
    const matchGrp = filterGrp === 0   || s.group === filterGrp;
    return matchSearch && matchCat && matchGrp;
  }), [staff, search, filterCat, filterGrp]);

  function openEdit(member) {
    setForm({ ...member });
    setModal('edit');
  }

  function openAdd() {
    setForm({ ...BLANK });
    setModal('add');
  }

  function saveForm() {
    if (!form.erp.trim() || !form.name.trim()) {
      Alert.alert('Required', 'ERP and Name cannot be empty.');
      return;
    }
    if (modal === 'add') {
      if (staff.some(s => s.erp === form.erp.trim())) {
        Alert.alert('Duplicate ERP', 'A staff member with this ERP already exists.');
        return;
      }
      setStaff(s => [...s, { ...form, erp: form.erp.trim(), name: form.name.trim() }]);
      setHistory(h => [{ date: new Date().toISOString().slice(0, 10), action: 'add', note: `Added ${form.name}` }, ...h].slice(0, 200));
    } else {
      setStaff(s => s.map(m => m.erp === form.erp ? { ...form } : m));
      setHistory(h => [{ date: new Date().toISOString().slice(0, 10), action: 'edit', note: `Updated ${form.name}` }, ...h].slice(0, 200));
    }
    setModal(null);
  }

  function deleteMember(erp, name) {
    Alert.alert('Remove Member', `Remove ${name} from the roster?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: () => {
          setStaff(s => s.filter(m => m.erp !== erp));
          setHistory(h => [{ date: new Date().toISOString().slice(0, 10), action: 'remove', note: `Removed ${name}` }, ...h].slice(0, 200));
        },
      },
    ]);
  }

  const cs = form.category ? (CAT_STYLE[form.category] || { bg: '#1a1a1a', c: '#888' }) : { bg: '#1a1a1a', c: '#888' };

  return (
    <View style={S.root}>
      <View style={S.header}>
        <View style={{ flex: 1 }}>
          <Text style={S.headerSub}>ROSTER</Text>
          <Text style={S.headerTitle}>Staff ({staff.length})</Text>
        </View>
        <TouchableOpacity style={S.addBtn} onPress={openAdd}>
          <Text style={S.addTxt}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={S.searchRow}>
        <TextInput
          style={S.searchInput}
          placeholder="Search name or ERP…"
          placeholderTextColor="#444"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Filter: Category */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.filterRow} contentContainerStyle={{ gap: 6, paddingHorizontal: 12 }}>
        {['ALL', ...ALL_CATEGORIES].map(cat => {
          const active = filterCat === cat;
          const cs2 = CAT_STYLE[cat] || { bg: '#1a1a1a', c: '#888' };
          return (
            <TouchableOpacity key={cat} onPress={() => setFilterCat(cat)}
              style={[S.filterChip, active && { backgroundColor: cs2.bg, borderColor: cs2.c }]}>
              <Text style={[S.filterTxt, active && { color: cs2.c }]}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Filter: Group */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={S.filterRow} contentContainerStyle={{ gap: 6, paddingHorizontal: 12 }}>
        {[0, ...GROUPS].map(g => (
          <TouchableOpacity key={g} onPress={() => setFilterGrp(g)}
            style={[S.filterChip, filterGrp === g && S.filterChipOn]}>
            <Text style={[S.filterTxt, filterGrp === g && S.filterTxtOn]}>
              {g === 0 ? 'All Groups' : `G${g} · ${DAY_OF[g]}`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={S.scroll} contentContainerStyle={S.pad}>
        <Text style={S.sectionLbl}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</Text>
        {filtered.map(m => {
          const mcs = CAT_STYLE[m.category] || { bg: '#1a1a1a', c: '#888' };
          return (
            <TouchableOpacity key={m.erp} style={S.card} onPress={() => openEdit(m)}>
              <View style={S.row}>
                <View style={{ flex: 1 }}>
                  <Text style={S.name}>{m.name}</Text>
                  <Text style={S.sub}>{m.role}</Text>
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                    <View style={[S.badge, { backgroundColor: mcs.bg }]}>
                      <Text style={[S.badgeTxt, { color: mcs.c }]}>{m.category}</Text>
                    </View>
                    <View style={S.groupPill}>
                      <Text style={S.groupPillTxt}>Group {m.group} · {DAY_OF[m.group]}</Text>
                    </View>
                    <Text style={S.erp}>#{m.erp}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => deleteMember(m.erp, m.name)} style={S.delBtn}>
                  <Text style={S.delTxt}>✕</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* ── Edit / Add Modal ── */}
      <Modal visible={!!modal} animationType="slide" transparent>
        <View style={S.modalOverlay}>
          <View style={S.modalBox}>
            <Text style={S.modalTitle}>{modal === 'add' ? 'Add Staff Member' : 'Edit Member'}</Text>

            <Text style={S.fieldLbl}>ERP Number</Text>
            <TextInput style={[S.input, modal === 'edit' && { color: '#555' }]}
              value={form.erp} onChangeText={v => setForm(f => ({ ...f, erp: v }))}
              editable={modal === 'add'} keyboardType="numeric" placeholderTextColor="#444"
              placeholder="e.g. 12345" />

            <Text style={S.fieldLbl}>Full Name</Text>
            <TextInput style={S.input} value={form.name}
              onChangeText={v => setForm(f => ({ ...f, name: v }))}
              placeholderTextColor="#444" placeholder="Full name" />

            <Text style={S.fieldLbl}>Role / Designation</Text>
            <TextInput style={S.input} value={form.role}
              onChangeText={v => setForm(f => ({ ...f, role: v }))}
              placeholderTextColor="#444" placeholder="e.g. Junior Executive OW" />

            <Text style={S.fieldLbl}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}
              contentContainerStyle={{ gap: 6 }}>
              {ALL_CATEGORIES.map(cat => {
                const active = form.category === cat;
                const cs3 = CAT_STYLE[cat] || { bg: '#1a1a1a', c: '#888' };
                return (
                  <TouchableOpacity key={cat} onPress={() => setForm(f => ({ ...f, category: cat }))}
                    style={[S.filterChip, active && { backgroundColor: cs3.bg, borderColor: cs3.c }]}>
                    <Text style={[S.filterTxt, active && { color: cs3.c }]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={S.fieldLbl}>Leave Group (Day off)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {GROUPS.map(g => (
                <TouchableOpacity key={g} onPress={() => setForm(f => ({ ...f, group: g }))}
                  style={[S.filterChip, form.group === g && S.filterChipOn]}>
                  <Text style={[S.filterTxt, form.group === g && S.filterTxtOn]}>
                    G{g} · {DAY_OF[g]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={S.modalActions}>
              <TouchableOpacity style={S.cancelBtn} onPress={() => setModal(null)}>
                <Text style={S.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[S.saveBtn, { backgroundColor: cs.bg, borderColor: cs.c }]} onPress={saveForm}>
                <Text style={[S.saveTxt, { color: cs.c }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const S = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#080808' },
  header:       { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  headerSub:    { fontSize: 10, color: '#555', letterSpacing: 2 },
  headerTitle:  { fontSize: 20, fontWeight: '800', color: '#fff' },
  addBtn:       { backgroundColor: '#1a1a3a', borderWidth: 1, borderColor: '#2a2a6a', borderRadius: 8, padding: 10 },
  addTxt:       { color: '#60a5fa', fontWeight: '700', fontSize: 13 },
  searchRow:    { padding: 12, paddingBottom: 4 },
  searchInput:  { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, padding: 10, color: '#fff', fontSize: 13 },
  filterRow:    { paddingVertical: 6 },
  filterChip:   { borderWidth: 1, borderColor: '#2a2a2a', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
  filterChipOn: { backgroundColor: '#1a1a3a', borderColor: '#3a3a8a' },
  filterTxt:    { color: '#555', fontSize: 11, fontWeight: '600' },
  filterTxtOn:  { color: '#60a5fa' },
  scroll:       { flex: 1 },
  pad:          { padding: 12 },
  sectionLbl:   { fontSize: 10, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  card:         { backgroundColor: '#0e0e0e', borderWidth: 1, borderColor: '#1a1a1a', borderRadius: 10, padding: 12, marginBottom: 8 },
  row:          { flexDirection: 'row', alignItems: 'center' },
  name:         { color: '#ccc', fontSize: 13, fontWeight: '700' },
  sub:          { color: '#555', fontSize: 11, marginTop: 1 },
  badge:        { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  badgeTxt:     { fontSize: 10, fontWeight: '700' },
  groupPill:    { backgroundColor: '#1a1a1a', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  groupPillTxt: { color: '#666', fontSize: 10 },
  erp:          { color: '#333', fontSize: 10, alignSelf: 'center' },
  delBtn:       { padding: 8 },
  delTxt:       { color: '#4a1a1a', fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: '#000a', justifyContent: 'flex-end' },
  modalBox:     { backgroundColor: '#0e0e0e', borderTopWidth: 1, borderTopColor: '#222', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, maxHeight: '90%' },
  modalTitle:   { color: '#fff', fontSize: 17, fontWeight: '800', marginBottom: 16 },
  fieldLbl:     { color: '#555', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  input:        { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, padding: 10, color: '#fff', fontSize: 13, marginBottom: 12 },
  modalActions: { flexDirection: 'row', gap: 10 },
  cancelBtn:    { flex: 1, padding: 12, borderWidth: 1, borderColor: '#222', borderRadius: 8, alignItems: 'center' },
  cancelTxt:    { color: '#555', fontWeight: '700' },
  saveBtn:      { flex: 2, padding: 12, borderWidth: 1, borderRadius: 8, alignItems: 'center' },
  saveTxt:      { fontWeight: '800', fontSize: 14 },
});
