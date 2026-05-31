import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet } from 'react-native';
import { CAT_STYLE, ALL_CATEGORIES } from '../data';

export default function SkillsScreen({ staff, skills, setSkills }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null); // erp

  const candidates = useMemo(() =>
    staff.filter(s =>
      s.category !== 'Support' &&
      (s.name.toLowerCase().includes(search.toLowerCase()) || s.erp.includes(search))
    ),
    [staff, search]
  );

  function toggleSkill(erp, cat) {
    setSkills(sk => {
      const cur  = sk[erp] || [];
      const next = cur.includes(cat) ? cur.filter(c => c !== cat) : [...cur, cat];
      return { ...sk, [erp]: next };
    });
  }

  const person     = staff.find(s => s.erp === selected);
  const personSkills = skills[selected] || [];
  const extraCats  = person
    ? ALL_CATEGORIES.filter(c => c !== person.category && c !== 'Support')
    : [];

  const taggedAll = useMemo(() =>
    staff.filter(s => (skills[s.erp] || []).length > 0),
    [staff, skills]
  );

  return (
    <View style={S.root}>
      <View style={S.header}>
        <Text style={S.headerSub}>CROSS-TRAINING</Text>
        <Text style={S.headerTitle}>Skills Matrix</Text>
      </View>

      <ScrollView style={S.scroll} contentContainerStyle={S.pad}>

        {/* Search + list */}
        <Text style={S.sectionLbl}>SELECT STAFF MEMBER</Text>
        <TextInput style={S.searchInput} placeholder="Search name or ERP…"
          placeholderTextColor="#444" value={search} onChangeText={setSearch} />

        {!selected && candidates.map(s => {
          const cs = CAT_STYLE[s.category] || { bg: '#1a1a1a', c: '#888' };
          const extras = skills[s.erp] || [];
          return (
            <TouchableOpacity key={s.erp} style={S.card} onPress={() => setSelected(s.erp)}>
              <View style={S.row}>
                <View style={{ flex: 1 }}>
                  <Text style={S.name}>{s.name}</Text>
                  <Text style={S.sub}>{s.role}</Text>
                  {extras.length > 0 &&
                    <Text style={{ color: '#fbbf24', fontSize: 10, marginTop: 3 }}>
                      ★ {extras.join(', ')}
                    </Text>
                  }
                </View>
                <View style={[S.badge, { backgroundColor: cs.bg }]}>
                  <Text style={[S.badgeTxt, { color: cs.c }]}>{s.category}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Edit skills for selected person */}
        {selected && person && <>
          <TouchableOpacity style={S.backBtn} onPress={() => setSelected(null)}>
            <Text style={S.backTxt}>← Back to list</Text>
          </TouchableOpacity>

          <View style={S.card}>
            <Text style={S.name}>{person.name}</Text>
            <Text style={S.sub}>Primary: {person.category} · Group {person.group}</Text>
          </View>

          <Text style={S.sectionLbl}>EXTRA SKILLS (tap to toggle)</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {extraCats.map(cat => {
              const has = personSkills.includes(cat);
              const cs  = CAT_STYLE[cat] || { bg: '#1a1a1a', c: '#888' };
              return (
                <TouchableOpacity key={cat} onPress={() => toggleSkill(selected, cat)}
                  style={[S.skillChip, has && { backgroundColor: cs.bg, borderColor: cs.c }]}>
                  <Text style={[S.skillTxt, has && { color: cs.c }]}>
                    {has ? '✓ ' : ''}{cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {personSkills.length > 0 &&
            <View style={[S.card, { borderColor: '#2a2a1a', backgroundColor: '#0e0e07' }]}>
              <Text style={{ color: '#fbbf24', fontSize: 12, fontWeight: '700' }}>
                Active cross-training: {personSkills.join(', ')}
              </Text>
              <Text style={{ color: '#555', fontSize: 11, marginTop: 3 }}>
                Swap engine will offer {person.name} as a replacement for these roles when on leave.
              </Text>
            </View>
          }
        </>}

        {/* Summary of all tagged */}
        {!selected && taggedAll.length > 0 && <>
          <Text style={[S.sectionLbl, { marginTop: 16 }]}>ALL CROSS-TRAINED STAFF</Text>
          {taggedAll.map(s => {
            const cs = CAT_STYLE[s.category] || { bg: '#1a1a1a', c: '#888' };
            return (
              <View key={s.erp} style={S.card}>
                <View style={S.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.name}>{s.name}</Text>
                    <Text style={{ color: '#fbbf24', fontSize: 11, marginTop: 2 }}>
                      ★ {(skills[s.erp] || []).join(', ')}
                    </Text>
                  </View>
                  <View style={[S.badge, { backgroundColor: cs.bg }]}>
                    <Text style={[S.badgeTxt, { color: cs.c }]}>{s.category}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </>}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  root:        { flex: 1, backgroundColor: '#080808' },
  header:      { padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  headerSub:   { fontSize: 10, color: '#555', letterSpacing: 2 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  scroll:      { flex: 1 },
  pad:         { padding: 12 },
  sectionLbl:  { fontSize: 10, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  searchInput: { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, padding: 10, color: '#fff', fontSize: 13, marginBottom: 10 },
  card:        { backgroundColor: '#0e0e0e', borderWidth: 1, borderColor: '#1a1a1a', borderRadius: 10, padding: 12, marginBottom: 8 },
  row:         { flexDirection: 'row', alignItems: 'center' },
  name:        { color: '#ccc', fontSize: 13, fontWeight: '700' },
  sub:         { color: '#555', fontSize: 11, marginTop: 1 },
  badge:       { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  badgeTxt:    { fontSize: 10, fontWeight: '700' },
  skillChip:   { borderWidth: 1, borderColor: '#2a2a2a', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 7 },
  skillTxt:    { color: '#555', fontSize: 12, fontWeight: '600' },
  backBtn:     { marginBottom: 10 },
  backTxt:     { color: '#60a5fa', fontSize: 13, fontWeight: '700' },
});
