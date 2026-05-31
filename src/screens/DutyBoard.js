import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Share } from 'react-native';
import {
  DAY_NAMES, GROUP_COLORS, COVERAGE_RULES, CAT_STYLE, ALL_CATEGORIES,
  todayStr, dateToGroup, addDays, formatDate,
} from '../data';

export default function DutyBoard({ staff, skills, overrides }) {
  const [date, setDate] = useState(todayStr());
  const today  = todayStr();
  const group  = dateToGroup(date);
  const ov     = overrides[date] || {};
  const sickSet  = useMemo(() => new Set(ov.sick  || []), [ov]);
  const extraSet = useMemo(() => new Set(ov.extra || []), [ov]);

  const onLeave = useMemo(() =>
    staff.filter(s => s.group === group && !extraSet.has(s.erp)),
    [staff, group, extraSet]
  );

  const onDuty = useMemo(() =>
    staff.filter(s => (s.group !== group || extraSet.has(s.erp)) && !sickSet.has(s.erp)),
    [staff, group, sickSet, extraSet]
  );

  const sickStaff = useMemo(() =>
    (ov.sick || []).map(e => staff.find(s => s.erp === e)).filter(Boolean),
    [ov.sick, staff]
  );

  const coverage = useMemo(() => {
    const c = {};
    COVERAGE_RULES.forEach(r => { c[r.key] = 0; });
    onDuty.forEach(s => { if (c[s.category] !== undefined) c[s.category]++; });
    // add cross-trained coverage to TAB count
    onDuty.forEach(s => {
      (skills[s.erp] || []).forEach(cat => {
        if (cat === 'TAB') c['TAB'] = (c['TAB'] || 0); // counted separately in swap engine
      });
    });
    return c;
  }, [onDuty, skills]);

  async function shareWhatsApp() {
    const dateLabel = formatDate(date);
    let msg = `*DUTY LIST — ${DAY_NAMES[group]}, ${dateLabel}*\n*Group ${group} on Leave*\n\n`;
    ALL_CATEGORIES.forEach(cat => {
      const members = onDuty.filter(s => s.category === cat);
      if (!members.length) return;
      msg += `*${cat}*\n`;
      members.forEach((m, i) => { msg += `${i + 1}. ${m.erp} | ${m.name} | ${m.role}\n`; });
      msg += '\n';
    });
    if (sickStaff.length) {
      msg += `*Sick/Absent (swapped):*\n`;
      sickStaff.forEach((m, i) => { msg += `${i + 1}. ${m.name}\n`; });
    }
    try { await Share.share({ message: msg }); } catch {}
  }

  const gc = GROUP_COLORS[group];

  return (
    <View style={S.root}>
      {/* Header */}
      <View style={S.header}>
        <View style={{ flex: 1 }}>
          <Text style={S.headerSub}>DUTY BOARD</Text>
          <Text style={S.headerTitle}>{DAY_NAMES[group]}</Text>
          <Text style={[S.groupBadge, { color: gc }]}>Group {group} on Leave</Text>
        </View>
        <TouchableOpacity style={S.shareBtn} onPress={shareWhatsApp}>
          <Text style={S.shareTxt}>📲 Share</Text>
        </TouchableOpacity>
      </View>

      {/* Date navigator */}
      <View style={S.dateRow}>
        <TouchableOpacity style={S.navBtn} onPress={() => setDate(d => addDays(d, -1))}>
          <Text style={S.navTxt}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity style={S.dateBox} onPress={() => setDate(todayStr())}>
          <Text style={S.dateTxt}>{formatDate(date)}</Text>
          {date !== today && <Text style={S.todayHint}>tap to return to today</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={S.navBtn} onPress={() => setDate(d => addDays(d, 1))}>
          <Text style={S.navTxt}>›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={S.scroll} contentContainerStyle={S.pad}>

        {/* Coverage grid */}
        <Text style={S.sectionLbl}>COVERAGE</Text>
        <View style={S.covGrid}>
          {COVERAGE_RULES.map(r => {
            const v  = coverage[r.key] || 0;
            const ok = v >= r.min;
            return (
              <View key={r.key} style={[S.covCard, { backgroundColor: ok ? '#071a0d' : '#1a0707', borderColor: ok ? '#1a4a2a' : '#4a1a1a' }]}>
                <Text style={S.covIcon}>{r.icon}</Text>
                <Text style={S.covLabel}>{r.label}</Text>
                <Text style={[S.covVal, { color: ok ? '#4ade80' : '#f87171' }]}>{v}</Text>
                <Text style={S.covMin}>min {r.min}</Text>
              </View>
            );
          })}
        </View>

        {/* Sick / swapped */}
        {sickStaff.length > 0 && <>
          <Text style={S.sectionLbl}>SICK / SWAPPED</Text>
          <View style={S.card}>
            {sickStaff.map((m, i) => (
              <View key={m.erp} style={[S.row, i < sickStaff.length - 1 && S.divider]}>
                <Text style={[S.name, { color: '#f87171' }]}>{m.name}</Text>
                <View style={[S.badge, { backgroundColor: CAT_STYLE[m.category]?.bg }]}>
                  <Text style={[S.badgeTxt, { color: CAT_STYLE[m.category]?.c }]}>{m.category}</Text>
                </View>
              </View>
            ))}
          </View>
        </>}

        {/* On Leave */}
        <Text style={S.sectionLbl}>ON LEAVE ({onLeave.length})</Text>
        <View style={S.card}>
          {onLeave.map((m, i) => (
            <View key={m.erp} style={[S.row, i < onLeave.length - 1 && S.divider]}>
              <View style={{ flex: 1 }}>
                <Text style={S.name}>{m.name}</Text>
                <Text style={S.sub}>{m.role}</Text>
              </View>
              <View style={[S.badge, { backgroundColor: CAT_STYLE[m.category]?.bg }]}>
                <Text style={[S.badgeTxt, { color: CAT_STYLE[m.category]?.c }]}>{m.category}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* On Duty grouped by category */}
        <Text style={S.sectionLbl}>ON DUTY ({onDuty.length})</Text>
        {ALL_CATEGORIES.map(cat => {
          const members = onDuty.filter(s => s.category === cat);
          if (!members.length) return null;
          const cs = CAT_STYLE[cat] || { bg: '#1a1a1a', c: '#888' };
          return (
            <View key={cat} style={S.card}>
              <View style={[S.badge, { backgroundColor: cs.bg, alignSelf: 'flex-start', marginBottom: 8 }]}>
                <Text style={[S.badgeTxt, { color: cs.c }]}>{cat} · {members.length}</Text>
              </View>
              {members.map((m, i) => (
                <View key={m.erp} style={[S.row, i < members.length - 1 && S.divider]}>
                  <Text style={[S.name, { flex: 1 }]}>{m.name}</Text>
                  <Text style={S.erp}>#{m.erp}</Text>
                </View>
              ))}
            </View>
          );
        })}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#080808' },
  header:     { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  headerSub:  { fontSize: 10, color: '#555', letterSpacing: 2 },
  headerTitle:{ fontSize: 20, fontWeight: '800', color: '#fff' },
  groupBadge: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  shareBtn:   { backgroundColor: '#0f2a1a', borderWidth: 1, borderColor: '#2a5a2a', borderRadius: 8, padding: 10 },
  shareTxt:   { color: '#4ade80', fontWeight: '700', fontSize: 13 },
  dateRow:    { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 },
  navBtn:     { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  navTxt:     { color: '#fff', fontSize: 22, lineHeight: 26 },
  dateBox:    { flex: 1, backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 8, padding: 10, alignItems: 'center' },
  dateTxt:    { color: '#fff', fontWeight: '700', fontSize: 14 },
  todayHint:  { color: '#555', fontSize: 10, marginTop: 2 },
  scroll:     { flex: 1 },
  pad:        { padding: 12 },
  sectionLbl: { fontSize: 10, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6, marginTop: 4 },
  covGrid:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  covCard:    { width: '30%', flexGrow: 1, borderWidth: 1, borderRadius: 8, padding: 10 },
  covIcon:    { fontSize: 16 },
  covLabel:   { color: '#555', fontSize: 10, textTransform: 'uppercase', marginTop: 2 },
  covVal:     { fontSize: 18, fontWeight: '800', marginTop: 2 },
  covMin:     { color: '#444', fontSize: 10 },
  card:       { backgroundColor: '#0e0e0e', borderWidth: 1, borderColor: '#1a1a1a', borderRadius: 10, padding: 12, marginBottom: 10 },
  row:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7 },
  divider:    { borderBottomWidth: 1, borderBottomColor: '#1a1a1a' },
  name:       { color: '#ccc', fontSize: 13, fontWeight: '600' },
  sub:        { color: '#555', fontSize: 11, marginTop: 1 },
  badge:      { borderRadius: 4, paddingHorizontal: 7, paddingVertical: 3 },
  badgeTxt:   { fontSize: 10, fontWeight: '700' },
  erp:        { color: '#333', fontSize: 10 },
});
