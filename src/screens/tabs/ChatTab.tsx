import { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, radius, spacing, useTheme } from '../../theme';

type Msg =
  | { id: string; kind: 'text'; from: 'user' | 'luna'; text: string }
  | { id: string; kind: 'reason'; label: string; body: string }
  | { id: string; kind: 'chips'; items: string[] };

const SEED: Msg[] = [
  {
    id: 'u1',
    kind: 'text',
    from: 'user',
    text: "I've had cramps for three days and I'm exhausted. Is that normal?",
  },
  {
    id: 'l1',
    kind: 'text',
    from: 'luna',
    text:
      'Three days of cramping is common, and your ferritin from 12 Aug was low, which explains a lot of the tiredness.\n\nTwo things that usually help: heat plus gentle movement, and iron with vitamin C at lunch.',
  },
  {
    id: 'r1',
    kind: 'reason',
    label: 'WHY I SAID THAT',
    body:
      'Your logs: 3 days cramps, sleep down 48 min. Your labs: ferritin 9 ng/mL. Guideline: FOGSI anaemia in women, 2023.',
  },
  {
    id: 'c1',
    kind: 'chips',
    items: ['When should I see a doctor?', 'Book a gynae visit'],
  },
];

const CANNED = [
  "That's a good pattern to watch — I'll flag it for your next visit.",
  'Based on your logs this cycle looks within your typical range.',
  'Try a small change first: extra water and sleep, then log again in 3 days.',
  'Your last lab was normal for this. Would you like me to draft a note for your doctor?',
];

type Props = {
  onClose?: () => void;
};

export function ChatTab({ onClose }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [messages, setMessages] = useState<Msg[]>(SEED);
  const [text, setText] = useState('');
  const listRef = useRef<FlatList<Msg>>(null);

  const send = (override?: string) => {
    const value = (override ?? text).trim();
    if (!value) return;
    const nextUser: Msg = {
      id: `u${messages.length + 1}`,
      kind: 'text',
      from: 'user',
      text: value,
    };
    const reply: Msg = {
      id: `l${messages.length + 2}`,
      kind: 'text',
      from: 'luna',
      text: CANNED[messages.length % CANNED.length],
    };
    setMessages((m) => [...m, nextUser, reply]);
    setText('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.headerBtn} accessibilityLabel="Back">
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar} />
          <View>
            <Text style={styles.title}>Luna</Text>
            <Text style={styles.subtitle}>Knows your cycle, labs and sleep</Text>
          </View>
        </View>
        <View style={styles.headerBtn} />
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.kind === 'text') return <Bubble msg={item} styles={styles} colors={colors} />;
          if (item.kind === 'reason')
            return <Reason label={item.label} body={item.body} styles={styles} />;
          return <QuickReplies items={item.items} onTap={(t) => send(t)} styles={styles} />;
        }}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Ask or hold to speak"
          placeholderTextColor={colors.textFaint}
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => send()}
          returnKeyType="send"
          multiline
        />
        <View style={styles.micBtn}>
          <View style={styles.micIcon} />
        </View>
        <TouchableOpacity style={styles.sendBtn} onPress={() => send()} accessibilityLabel="Send">
          <Text style={styles.sendArrow}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({
  msg,
  styles,
  colors,
}: {
  msg: Extract<Msg, { kind: 'text' }>;
  styles: any;
  colors: Colors;
}) {
  const isUser = msg.from === 'user';
  return (
    <View style={[styles.bubbleRow, isUser ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleLuna]}>
        <Text style={[styles.bubbleText, isUser && { color: colors.bg }]}>{msg.text}</Text>
      </View>
    </View>
  );
}

function Reason({ label, body, styles }: { label: string; body: string; styles: any }) {
  return (
    <View style={[styles.bubbleRow, styles.rowLeft]}>
      <View style={styles.reasonBox}>
        <Text style={styles.reasonLabel}>{label}</Text>
        <Text style={styles.reasonBody}>{body}</Text>
      </View>
    </View>
  );
}

function QuickReplies({
  items,
  onTap,
  styles,
}: {
  items: string[];
  onTap: (t: string) => void;
  styles: any;
}) {
  return (
    <View style={styles.chipsRow}>
      {items.map((it) => (
        <TouchableOpacity
          key={it}
          style={styles.chip}
          onPress={() => onTap(it)}
          activeOpacity={0.8}>
          <Text style={styles.chipText}>{it}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backArrow: { fontSize: 28, color: colors.ink, marginTop: -3 },
    headerCenter: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    headerAvatar: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: colors.lilac,
      marginRight: 10,
    },
    title: { fontSize: 15, fontWeight: '700', color: colors.ink },
    subtitle: { fontSize: 11.5, color: colors.textFaint, marginTop: 2 },
    list: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
    bubbleRow: { flexDirection: 'row', marginBottom: spacing.md },
    rowLeft: { justifyContent: 'flex-start' },
    rowRight: { justifyContent: 'flex-end' },
    bubble: {
      maxWidth: '82%',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 20,
    },
    bubbleLuna: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderBottomLeftRadius: 6,
    },
    bubbleUser: {
      backgroundColor: colors.ink,
      borderBottomRightRadius: 6,
    },
    bubbleText: { fontSize: 13.5, color: colors.ink, lineHeight: 20 },
    reasonBox: {
      maxWidth: '86%',
      backgroundColor: colors.lilacSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 14,
    },
    reasonLabel: {
      fontSize: 11,
      color: colors.lilac,
      fontWeight: '700',
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    reasonBody: { fontSize: 12.5, color: colors.textMuted, lineHeight: 18 },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: spacing.md,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginRight: 8,
      marginBottom: 8,
    },
    chipText: { fontSize: 12.5, color: colors.ink, fontWeight: '500' },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.md,
      paddingBottom: spacing.lg,
      backgroundColor: colors.bg,
    },
    input: {
      flex: 1,
      minHeight: 44,
      maxHeight: 120,
      paddingHorizontal: 18,
      paddingVertical: 10,
      fontSize: 14,
      color: colors.ink,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.pill,
    },
    micBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.lilacSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
    micIcon: {
      width: 8,
      height: 14,
      borderRadius: 4,
      backgroundColor: colors.lilac,
    },
    sendBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 6,
    },
    sendArrow: { color: colors.bg, fontSize: 18, fontWeight: '700' },
  });
}
