import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, radius, spacing, useTheme } from '../theme';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { LogEntry, saveLog } from '../store';
import { addDays, ymd } from '../cycle';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const FLOWS: Array<{ key: NonNullable<LogEntry['flow']>; label: string }> = [
  { key: 'none', label: 'None' },
  { key: 'light', label: 'Light' },
  { key: 'medium', label: 'Medium' },
  { key: 'heavy', label: 'Heavy' },
];

const MOODS = ['Calm', 'Low energy', 'Anxious', 'Irritable', 'Happy', 'Focused'];
const SYMPTOMS = ['Cramps', 'Bloating', 'Headache', 'Acne', 'Back pain', 'Tender breasts', 'Nausea', 'Insomnia'];

export function TrackModal({ visible, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [flow, setFlow] = useState<LogEntry['flow']>();
  const [moods, setMoods] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const toggle = (arr: string[], v: string, setter: (a: string[]) => void) => {
    setter(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  };

  const handleSave = async () => {
    await saveLog({
      date: ymd(selectedDate),
      flow,
      mood: moods,
      symptoms,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Today</Text>
          <TouchableOpacity onPress={handleSave} accessibilityLabel="Save">
            <Text style={styles.saveTop}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={styles.dayStrip}>
            {days.map((d, i) => {
              const active = ymd(d) === ymd(selectedDate);
              const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => setSelectedDate(d)}
                  style={styles.dayCell}>
                  <Text style={[styles.dayLabel, active && styles.dayLabelActive]}>
                    {dayName.slice(0, 3)}
                  </Text>
                  <View style={[styles.dayNumCircle, active && styles.dayNumCircleActive]}>
                    <Text style={[styles.dayNum, active && styles.dayNumActive]}>{d.getDate()}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Flow</Text>
            <View style={styles.chipRow}>
              {FLOWS.map((f) => (
                <Chip
                  key={f.key}
                  label={f.label}
                  tone="blush"
                  selected={flow === f.key}
                  onPress={() => setFlow(f.key)}
                />
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Mood</Text>
            <View style={styles.chipRow}>
              {MOODS.map((m) => (
                <Chip
                  key={m}
                  label={m}
                  tone="lilac"
                  selected={moods.includes(m)}
                  onPress={() => toggle(moods, m, setMoods)}
                />
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Symptoms</Text>
            <View style={styles.chipRow}>
              {SYMPTOMS.map((s) => (
                <Chip
                  key={s}
                  label={s}
                  tone="lilac"
                  selected={symptoms.includes(s)}
                  onPress={() => toggle(symptoms, s, setSymptoms)}
                />
              ))}
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Notes</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add a note or voice memo…"
              placeholderTextColor={colors.textFaint}
              value={note}
              onChangeText={setNote}
              multiline
            />
          </View>

          <Button label="Save today" onPress={handleSave} style={{ marginTop: spacing.md }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.bg,
    },
    close: { fontSize: 20, color: colors.textMuted, width: 40 },
    title: { fontSize: 17, fontWeight: '700', color: colors.ink },
    saveTop: { fontSize: 14, color: colors.lilac, fontWeight: '600', width: 40, textAlign: 'right' },
    body: { padding: spacing.lg, paddingBottom: 40 },
    dayStrip: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg },
    dayCell: { alignItems: 'center' },
    dayLabel: { fontSize: 10.5, color: colors.textFaint, marginBottom: 6 },
    dayLabelActive: { color: colors.ink, fontWeight: '600' },
    dayNumCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dayNumCircleActive: {
      backgroundColor: colors.ink,
      borderColor: colors.ink,
    },
    dayNum: { fontSize: 12.5, color: colors.ink },
    dayNumActive: { color: colors.bg, fontWeight: '600' },
    sectionCard: {
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    section: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: spacing.md },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: -8 },
    notesInput: {
      minHeight: 68,
      fontSize: 13.5,
      color: colors.ink,
      textAlignVertical: 'top',
      marginTop: 4,
    },
  });
}
