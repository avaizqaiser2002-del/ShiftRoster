import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Alert,
} from 'react-native';
import {
  DAY_NAMES, CAT_STYLE, todayStr, dateToGroup,
  formatDate, addDays,
} from '../data';

export default function SwapScreen({ staff, skills, overrides, setOverrides, setHistory }) {
  const [date,     setDate]     = useState(todayStr());
  const [sickErp,  setSickErp]  = useState(null);
  const [confirmed, setConfirmed] = useState(null);
  const today = todayStr();
  const group = dateToGroup(date);
  const ov    = overrides[date] || {};

  const onDuty = useMemo(() => {
    const sickSet  = new Set(ov.sick  || []);
    const extraSet = new Set(ov.extra || []);
    return staff.filter(s =>
      (s.group !== group || extraSet.has(s.erp)) && !sickSet.has(s.erp)
    );
  }, [staff, group, ov]);

  const replacements = useMemo(() => {
    if (!sickErp) return [];
    const sick = staff.find(s => s.erp === sickErp);
    if (!sick) return [];
    const sickSet = new Set([...(ov.sick || []), sickErp]);
    // people currently on leave for this group, not already sick
    return staff.filter(s =>
      s.group === group &&
      !sickSet.has(s.erp) &&
      !(ov.extra || []).includes(s.erp) &&
      (s.category === sick.category || (skills[s.erp] || []).includes(sick.category))
    );
  }, [sickErp, staff, group, ov, skills]);

  function confirmSwap(replErp) {
    const sick = staff.find(s => s.erp === sickErp);
    const repl = staff.find(s => s.erp === replErp);
    Alert.alert(
      'Confirm Swap',
      `Mark ${sick?.name} absent and call in ${repl?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm', onPress: () => {
            const prev = overrides[date] || {};
            setOverrides(o => ({
              ...o,
              [date]: {
                sick:  [...new Set([...(prev.sick  || []), sickErp])],
                extra: [...new Set([...(prev.extra || []), replErp])],
                note:  prev.note,
              },
            }));
            const note = `${sick?.name} (sick) → replaced by ${repl?.name}`;
            setHistory(h => [{ date, action: 'swap', note }, ...h].slice(0, 200));
            setConfirmed(replErp);
          },
        },
      ]
    );
  }

  function reset() { setSickErp(null); setConfirmed(null); }

  const sick = staff.find(s => s.erp === sickErp);

  return (
    <View style={S.root}>
      <View style={S.header}>
        <Text style={S.headerSub}>SICK DAY</Text>
        <Text style={S.headerTitle}>Swap Engine</Text>
      </View>

      {/* Date nav */}
      <View style={S.dateRow}>
        <TouchableOpacity style={S.navBtn} onPress={() => { setDate(d => addDays(d, -1)); reset(); }}>
          <Text style={S.navTxt}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.dateBox} onPress={() => { setDate(todayStr()); reset(); }}>
          <Text style={S.dateTxt}>{formatDate(date)}</Text>
          <Text style={S.dateSub}>{DAY_NAMES[group]} — Group {group} off</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.navBtn} onPress={() => { setDate(d => addDays(d, 1)); reset(); }}>
          <Text style={S.navTxt}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={S.scroll} contentContainerStyle={S.pad}>

        {/* Step 1: pick sick person */}
        {!sickErp && <>
          <Text style={S.sectionLbl}>WHO IS SICK? (select from on-duty staff)</Text>
          {onDuty.filter(s => s.category !== 'Support').map(s => {
            const cs = CAT_STYLE[s.category] || { bg: '#1a1a1a', c: '#888' };
            return (
              <TouchableOpacity key={s.erp} style={S.card} onPress={() => setSickErp(s.erp)}>
                <View style={S.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.name}>{s.name}</Text>
                    <Text style={S.sub}>{s.role}</Text>
                  </View>
                  <View style={[S.badge, { backgroundColor: cs.bg }]}>
                    <Text style={[S.badgeTxt, { color: cs.c }]}>{s.category}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </>}

        {/* Step 2: pick replacement */}
        {sickErp && !confirmed && <>
          <View style={[S.card, { borderColor: '#4a1a1a', backgroundColor: '#1a0707' }]}>
            <Text style={{ color: '#f87171', fontWeight: '700', fontSize: 13 }}>
              {sick?.name} ({sick?.category}) is absent
            </Text>
            <Text style={{ color: '#555', fontSize: 11, marginTop: 3 }}>
              Finding Group {group} members who can cover {sick?.category}
            </Text>
          </View>

          {replacements.length === 0
            ? <View style={[S.card, { borderColor: '#3a3a1a', backgroundColor: '#1a1a07' }]}>
                <Text style={{ color: '#fbbf24', fontSize: 13 }}>
                  ⚠ No eligible replacement found in Group {group}.{'\n'}
                  Tag OWs with extra skills in the Skills tab to expand options.
                </Text>
              </View>
            : <>
                <Text style={S.sectionLbl}>AVAILABLE FROM GROUP {group}</Text>
                {replacements.map(r => {
                  const cs = CAT_STYLE[r.category] || { bg: '#1a1a1a', c: '#888' };
                  const trained = (skills[r.erp] || []).includes(sick?.category);
                  return (
                    <TouchableOpacity key={r.erp} style={S.card} onPress={() => confirmSwap(r.erp)}>
                      <View style={S.row}>
                        <View style={{ flex: 1 }}>
                          <Text style={S.name}>{r.name}</Text>
                          <Text style={S.sub}>{r.role}</Text>
                          {trained && <Text style={{ color: '#fbbf24', fontSize: 10, marginTop: 2 }}>★ cross-trained for {sick?.category}</Text>}
                        </View>
                        <View style={[S.badge, { backgroundColor: cs.bg }]}>
                          <Text style={[S.badgeTxt, { color: cs.c }]}>{r.category}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </>
          }

          <TouchableOpacity style={S.cancelBtn} onPress={reset}>
            <Text style={S.cancelTxt}>← Back</Text>
          </TouchableOpacity>
        </>}

        {/* Confirmed */}
        {confirmed && <>
          <View style={[S.card, { borderColor: '#1a4a2a', backgroundColor: '#071a0d' }]}>
            <Text style={{ color: '#4ade80', fontWeight: '700', fontSize: 14 }}>✓ Swap Confirmed</Text>
            <Text style={{ color: '#555', fontSize: 12, marginTop: 4 }}>
              {sick?.name} marked absent.{'\n'}
              {staff.find(s => s.erp === confirmed)?.name} called in for duty.{'\n'}
              Duty Board updated automatically.
            </Text>
          </View>
          <TouchableOpacity style={S.cancelBtn} onPress={reset}>
            <Text style={{ color: '#4ade80', fontWeight: '700', fontSize: 13 }}>+ New Swap</Text>
          </TouchableOpacity>
        </>}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#080808' },
  header:     { padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  headerSub:  { fontSize: 10, color: '#555', letterSpacing: 2 },
  headerTitle:{ fontSize: 20, fontWeight: '800', color: '#fff' },
  dateRow:    { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 },
  navBtn:     { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  navTxt:     { color: '#fff', fontSize: 22, lineHeight: 26 },
  dateBox:    { flex: 1, backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, padding: 10, alignItems: 'center' },
  dateTxt:    { color: '#fff', fontWeight: '700', fontSize: 14 },
  dateSub:    { color: '#555', fontSize: 11, marginTop: 2 },
  scroll:     { flex: 1 },
  pad:        { padding: 12 },
  sectionLbl: { fontSize: 10, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6, marginTop: 4 },
  card:       { backgroundColor: '#0e0e0e', borderWidth: 1, borderColor: '#1a1a1a', borderRadius: 10, padding: 12, marginBottom: 8 },
  row:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name:       { color: '#ccc', fontSize: 13, fontWeight: '600' },
  sub:        { color: '#555', fontSize: 11, marginTop: 1 },
  badge:      { borderRadius: 4, paddingHorizontal: 7, paddingVertical: 3 },
  badgeTxt:   { fontSize: 10, fontWeight: '700' },
  cancelBtn:  { marginTop: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#222', borderRadius: 10 },
  cancelTxt:  { color: '#555', fontSize: 13 },
});
