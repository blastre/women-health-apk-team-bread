import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ob } from '../palette';

/** A) single full-width primary button */
export function SingleFooter({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      style={[styles.primaryBtn, disabled && styles.disabled]}>
      <Text style={styles.primaryText}>{label}</Text>
    </TouchableOpacity>
  );
}

/** B) "Not sure" ghost pill + "Next" primary pill, side by side */
export function DualFooter({
  secondaryLabel = 'Not sure',
  onSecondary,
  primaryLabel = 'Next',
  onPrimary,
  disabled,
}: {
  secondaryLabel?: string;
  onSecondary: () => void;
  primaryLabel?: string;
  onPrimary: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.dualRow}>
      <TouchableOpacity
        onPress={onSecondary}
        activeOpacity={0.85}
        style={[styles.secondaryBtn, { flex: 1 }]}>
        <Text style={styles.secondaryText}>{secondaryLabel}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onPrimary}
        disabled={disabled}
        activeOpacity={0.85}
        style={[styles.primaryBtn, { flex: 1, marginTop: 0 }, disabled && styles.disabled]}>
        <Text style={styles.primaryText}>{primaryLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

/** C) link + primary button + optional caption, stacked */
export function LinkFooter({
  linkLabel,
  onLink,
  primaryLabel,
  onPrimary,
  caption,
  disabled,
}: {
  linkLabel: string;
  onLink: () => void;
  primaryLabel: string;
  onPrimary: () => void;
  caption?: string;
  disabled?: boolean;
}) {
  return (
    <View>
      <TouchableOpacity onPress={onLink} activeOpacity={0.7} style={styles.linkWrap}>
        <Text style={styles.linkText}>{linkLabel}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onPrimary}
        disabled={disabled}
        activeOpacity={0.85}
        style={[styles.primaryBtn, disabled && styles.disabled]}>
        <Text style={styles.primaryText}>{primaryLabel}</Text>
      </TouchableOpacity>
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: ob.primaryBtnBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  primaryText: { fontSize: 16, fontWeight: '700', color: ob.primaryBtnText },
  disabled: { opacity: 0.4 },
  dualRow: { flexDirection: 'row', gap: 12 },
  secondaryBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: ob.secondaryBtnBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { fontSize: 15, fontWeight: '600', color: ob.secondaryBtnText },
  linkWrap: { alignItems: 'center', paddingVertical: 14 },
  linkText: { fontSize: 15, fontWeight: '600', color: ob.link },
  caption: {
    fontSize: 11.5,
    color: ob.textFaint,
    textAlign: 'center',
    marginTop: 12,
  },
});
