import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, StatusBar, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_STAFF } from './src/data';
import DutyBoard    from './src/screens/DutyBoard';
import SwapScreen   from './src/screens/SwapScreen';
import StaffScreen  from './src/screens/StaffScreen';
import SkillsScreen from './src/screens/SkillsScreen';
import HistoryScreen from './src/screens/HistoryScreen';

async function storageGet(key) {
  try { const v = await AsyncStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch { return null; }
}
async function storageSet(key, val) {
  try { await AsyncStorage.setItem(key, JSON.stringify(val)); } catch {}
}

const TABS = [
  { id: 'duty',    icon: '📋', label: 'Duty'    },
  { id: 'swap',    icon: '🔄', label: 'Swap'    },
  { id: 'staff',   icon: '👥', label: 'Staff'   },
  { id: 'skills',  icon: '🛠',  label: 'Skills'  },
  { id: 'history', icon: '📜', label: 'History' },
];

export default function App() {
  const [tab,       setTab]       = useState('duty');
  const [staff,     setStaff]     = useState(INITIAL_STAFF);
  const [skills,    setSkills]    = useState({});
  const [overrides, setOverrides] = useState({});
  const [history,   setHistory]   = useState([]);
  const [loaded,    setLoaded]    = useState(false);

  useEffect(() => {
    (async () => {
      const s  = await storageGet('staff');
      const sk = await storageGet('skills');
      const ov = await storageGet('overrides');
      const hi = await storageGet('history');
      if (s)  setStaff(s);
      if (sk) setSkills(sk);
      if (ov) setOverrides(ov);
      if (hi) setHistory(hi);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) storageSet('staff',     staff);     }, [staff,     loaded]);
  useEffect(() => { if (loaded) storageSet('skills',    skills);    }, [skills,    loaded]);
  useEffect(() => { if (loaded) storageSet('overrides', overrides); }, [overrides, loaded]);
  useEffect(() => { if (loaded) storageSet('history',   history);   }, [history,   loaded]);

  if (!loaded) return (
    <View style={S.loading}>
      <ActivityIndicator size="large" color="#4ade80" />
    </View>
  );

  const props = { staff, setStaff, skills, setSkills, overrides, setOverrides, history, setHistory };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080808" />
      <View style={S.root}>
        {tab === 'duty'    && <DutyBoard    {...props} />}
        {tab === 'swap'    && <SwapScreen   {...props} />}
        {tab === 'staff'   && <StaffScreen  {...props} />}
        {tab === 'skills'  && <SkillsScreen {...props} />}
        {tab === 'history' && <HistoryScreen {...props} />}

        <View style={S.bar}>
          {TABS.map(t => (
            <TouchableOpacity key={t.id} style={S.tabBtn} onPress={() => setTab(t.id)}>
              {tab === t.id && <View style={S.line} />}
              <Text style={S.icon}>{t.icon}</Text>
              <Text style={[S.lbl, tab === t.id && S.lblOn]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#080808', justifyContent: 'center', alignItems: 'center' },
  safe:    { flex: 1, backgroundColor: '#080808' },
  root:    { flex: 1 },
  bar:     { flexDirection: 'row', backgroundColor: '#0a0a0a', borderTopWidth: 1, borderTopColor: '#1a1a1a', paddingBottom: 8 },
  tabBtn:  { flex: 1, alignItems: 'center', paddingTop: 8, position: 'relative' },
  line:    { position: 'absolute', top: 0, left: '20%', right: '20%', height: 2, backgroundColor: '#fff', borderRadius: 1 },
  icon:    { fontSize: 17 },
  lbl:     { fontSize: 9, color: '#555', marginTop: 2 },
  lblOn:   { color: '#fff', fontWeight: '700' },
});
