import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ob } from '../palette';

type Props = {
  onBack?: () => void;
  icon?: ReactNode;
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  centerTitle?: boolean;
};

export function ScreenShell({
  onBack,
  icon,
  title,
  subtitle,
  children,
  footer,
  scroll = true,
  centerTitle = true,
}: Props) {
  const Body = scroll ? ScrollView : View;
  const bodyProps = scroll
    ? { contentContainerStyle: styles.scrollBody, keyboardShouldPersistTaps: 'handled' as const, showsVerticalScrollIndicator: false }
    : { style: styles.flexBody };

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityLabel="Back">
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
      </View>

      <Body {...(bodyProps as any)}>
        {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
        {title ? (
          <Text style={[styles.title, centerTitle && styles.center]}>{title}</Text>
        ) : null}
        {subtitle ? (
          <Text style={[styles.subtitle, centerTitle && styles.center]}>{subtitle}</Text>
        ) : null}
        {children}
      </Body>

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ob.bg },
  headerRow: { paddingHorizontal: 20, paddingTop: 12 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ob.row,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 26, color: ob.text, marginTop: -2 },
  scrollBody: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40, flexGrow: 1 },
  flexBody: { flex: 1, paddingHorizontal: 24, paddingTop: 20 },
  iconWrap: { alignItems: 'center', marginBottom: 20 },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: ob.text,
    letterSpacing: -0.4,
    lineHeight: 33,
  },
  subtitle: {
    fontSize: 14,
    color: ob.textMuted,
    lineHeight: 20,
    marginTop: 12,
  },
  center: { textAlign: 'center' },
  footer: { paddingHorizontal: 24, paddingBottom: 28, paddingTop: 12 },
});
