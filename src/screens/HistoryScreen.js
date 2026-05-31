import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';

const ACTION_COLOR = { swap: '#4ade80', undo: '#f87171', override: '#fbbf24', staff: '#60a5fa' };

export default function HistoryScreen({ history, setHistory }) {
  const [filter, setFilter] = useState('all');

  const filters = ['all', 'swap', 'override', 'staff', 'undo'];
  const visible = filter === 'all' ? history : history.filter(h => h.action === filter);

  function clearAll() {
    Alert.alert('Clear History', 'Delete all history entries?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => setHistory([]) },
    ]);
  }

  return (
    <View style={S.root}>
      <View style={S.header}>
        <View style={{ flex: 1 }}>
          <Text style={S.headerSub}>AUDIT TRAIL</Text>
          <Text style={S.headerTitle}>History</Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity style={S.clearBtn} onPress={clearAll}>
            <Text style={S.clearTxt}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter pills */}
      <View style={S.pills}>
        {filters.map(f => (
          <TouchableOpacity key={f} style={[S.pill, filter === f && S.pillOn]} onPress={() => setFilter(f)}>
            <Text style={[S.pillTxt, filter === f && S.pillTxtOn]}>{f.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={S.scroll} contentContainerStyle={S.pad}>
        {visible.length === 0 ? (
          <View style={S.empty}>
            <Text style={S.emptyTxt}>No history yet.</Text>
            <Text style={S.emptyHint}>Swaps, overrides and staff changes will appear here.</Text>
          </View>
        ) : visible.map((h, i) => {
          const ac = ACTION_COLOR[h.action] || '#888';
          return (
            <View key={i} style={[S.card, { borderLeftColor: ac }]}>
              <View style={S.cardTop}>
                <Text style={S.date}>{h.date}</Text>
                <View style={[S.tag, { backgroundColor: ac + '22', borderColor: ac + '55' }]}>
                  <Text style={[S.tagTxt, { color: ac }]}>{h.action.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={S.note}>{h.note}</Text>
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
  clearBtn:   { backgroundColor: '#1a0707', borderWidth: 1, borderColor: '#3a1a1a', borderRadius: 8, padding: 8, paddingHorizontal: 14 },
  clearTxt:   { color: '#f87171', fontWeight: '700', fontSize: 12 },
  pills:      { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 6, flexWrap: 'wrap' },
  pill:       { backgroundColor: '#111', borderWidth: 1, borderColor: '#222', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  pillOn:     { backgroundColor: '#1a1a2a', borderColor: '#3a3a6a' },
  pillTxt:    { color: '#555', fontSize: 10, fontWeight: '700' },
  pillTxtOn:  { color: '#fff' },
  scroll:     { flex: 1 },
  pad:        { padding: 12 },
  card:       { backgroundColor: '#0e0e0e', borderWidth: 1, borderColor: '#1a1a1a', borderLeftWidth: 3, borderRadius: 10, padding: 12, marginBottom: 8 },
  cardTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  date:       { color: '#555', fontSize: 11, fontFamily: 'monospace' },
  tag:        { borderWidth: 1, borderRadius: 4, paddingHorizontal: 7, paddingVertical: 2 },
  tagTxt:     { fontSize: 9, fontWeight: '700' },
  note:       { color: '#bbb', fontSize: 13 },
  empty:      { alignItems: 'center', paddingTop: 60 },
  emptyTxt:   { color: '#555', fontSize: 15, fontWeight: '700' },
  emptyHint:  { color: '#333', fontSize: 12, marginTop: 6, textAlign: 'center' },
});
