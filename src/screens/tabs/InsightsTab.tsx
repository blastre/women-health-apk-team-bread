import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Feather from 'react-native-vector-icons/Feather';
import { Colors, radius, spacing, useTheme } from '../../theme';
import { Card } from '../../components/Card';
import { MedicalDocExtract, runMedicalOcrAndLog } from '../../ocr';
import { UserProfile } from '../../store';

type Props = {
  profile: UserProfile;
  onLogged?: () => void;
};

export function InsightsTab({ profile, onLogged }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MedicalDocExtract | null>(null);
  const [loggedDate, setLoggedDate] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFullText, setShowFullText] = useState(false);

  const handlePick = async (source: 'camera' | 'library') => {
    if (source === 'camera') {
      // Declaring android.permission.CAMERA in the manifest opts out of
      // react-native-image-picker's implicit-intent (no-permission) capture
      // path — once declared, the runtime grant is our responsibility.
      const granted =
        Platform.OS !== 'android' ||
        (await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, {
          title: 'Camera permission',
          message: 'Swasthi needs camera access to scan medical documents.',
          buttonPositive: 'OK',
        })) === PermissionsAndroid.RESULTS.GRANTED;
      if (!granted) {
        setError('Camera permission is needed to take a photo.');
        return;
      }
    }

    if (!profile.userId) {
      setError('Sign in to save scanned documents to your log.');
      return;
    }

    const options = { mediaType: 'photo' as const, quality: 0.8 as const };
    const response = source === 'camera' ? await launchCamera(options) : await launchImageLibrary(options);
    if (response.didCancel || !response.assets?.length) return;
    const asset = response.assets[0];
    if (!asset.uri) return;

    setImageUri(asset.uri);
    setResult(null);
    setLoggedDate(null);
    setError(null);
    setShowFullText(false);
    setLoading(true);
    try {
      const { extracted, date } = await runMedicalOcrAndLog(profile.userId, {
        uri: asset.uri,
        name: asset.fileName ?? 'document.jpg',
        type: asset.type ?? 'image/jpeg',
      });
      setResult(extracted);
      setLoggedDate(date);
      onLogged?.();
    } catch {
      setError("Couldn't read that document — check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <Text style={styles.h1}>Medical documents</Text>
      <Text style={styles.paragraph}>
        Scan a prescription or lab report to pull out doctors, medications, and follow-ups.
      </Text>

      <View style={styles.scanButtonsRow}>
        <TouchableOpacity style={styles.scanButton} onPress={() => handlePick('camera')} activeOpacity={0.8}>
          <Feather name="camera" size={18} color={colors.lilac} />
          <Text style={styles.scanButtonText}>Take photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.scanButton} onPress={() => handlePick('library')} activeOpacity={0.8}>
          <Feather name="upload" size={18} color={colors.lilac} />
          <Text style={styles.scanButtonText}>Upload image</Text>
        </TouchableOpacity>
      </View>

      {imageUri ? (
        <Card style={{ marginTop: spacing.md }}>
          <View style={styles.previewRow}>
            <Image source={{ uri: imageUri }} style={styles.previewThumb} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color={colors.lilac} />
                  <Text style={styles.loadingText}>Reading document…</Text>
                </View>
              ) : error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : result ? (
                <>
                  <Text style={styles.cardBody}>{result.summary}</Text>
                  {loggedDate ? <Text style={styles.savedNote}>Saved to your log for {loggedDate}</Text> : null}
                </>
              ) : null}
            </View>
          </View>

          {result && !loading ? (
            <View style={{ marginTop: spacing.md }}>
              {result.doctor || result.date ? (
                <View style={styles.metaRow}>
                  {result.doctor ? <Text style={styles.metaText}>{result.doctor}</Text> : null}
                  {result.date ? <Text style={styles.metaText}>{result.date}</Text> : null}
                </View>
              ) : null}

              <ResultSection label="Diagnoses" items={result.diagnoses} styles={styles} />
              <ResultSection label="Medications" items={result.medications} styles={styles} />
              <ResultSection label="Symptoms" items={result.symptoms} styles={styles} />
              <ResultSection label="Tests" items={result.tests} styles={styles} />
              <ResultSection label="Recommendations" items={result.recommendations} styles={styles} />

              {result.raw_text ? (
                <>
                  <TouchableOpacity
                    onPress={() => setShowFullText((o) => !o)}
                    activeOpacity={0.7}
                    style={styles.moreRow}>
                    <Text style={styles.moreLabel}>Full extracted text</Text>
                    <Text style={styles.moreChevron}>{showFullText ? '⌃' : '›'}</Text>
                  </TouchableOpacity>
                  {showFullText ? <Text style={styles.rawText}>{result.raw_text}</Text> : null}
                </>
              ) : null}
            </View>
          ) : null}
        </Card>
      ) : null}

      <Text style={styles.h1Spaced}>This week</Text>
      <Text style={styles.paragraph}>
        Three things worth your attention. Everything else looks steady.
      </Text>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Sleep dips before your period</Text>
          <View style={[styles.badge, { backgroundColor: colors.lilac }]} />
        </View>
        <View style={styles.barsRow}>
          {[
            { h: 0.74, dip: false },
            { h: 0.82, dip: false },
            { h: 0.9, dip: false },
            { h: 0.78, dip: false },
            { h: 0.58, dip: true },
            { h: 0.46, dip: true },
            { h: 0.52, dip: true },
          ].map((b, i) => (
            <View
              key={i}
              style={[
                styles.bar,
                { height: 60 * b.h, backgroundColor: b.dip ? colors.lilac : colors.track },
              ]}
            />
          ))}
        </View>
        <Text style={styles.cardBody}>
          You lose about 50 minutes a night in the four days before bleeding starts. An earlier
          wind-down on those days helps most people.
        </Text>
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowStart}>
          <View style={[styles.bulletDot, { backgroundColor: colors.apricot }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Eat for low iron this fortnight</Text>
            <Text style={styles.cardBody}>
              Pair iron-rich food with vitamin C, and keep tea away from meals. Swasthi drafted a week
              of meals from what you already cook.
            </Text>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.chipSolid}>
                <Text style={styles.chipSolidText}>See the plan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.chipGhost}>
                <Text style={styles.chipGhostText}>Not now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowStart}>
          <View style={[styles.bulletDot, { backgroundColor: colors.lilac }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Cycle length shifted twice this quarter</Text>
            <Text style={styles.cardBody}>
              Still within normal range. If it happens again next month, worth mentioning at your
              next visit.
            </Text>
          </View>
        </View>
      </Card>

      <Text style={styles.footNote}>
        Every insight shows the data and guidance behind it. Tap any card to see the reasoning.
      </Text>
    </ScrollView>
  );
}

function ResultSection({ label, items, styles }: { label: string; items: string[]; styles: any }) {
  if (!items || items.length === 0) return null;
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.sectionHeader}>{label}</Text>
      {items.map((item, i) => (
        <View key={i} style={styles.bulletRow}>
          <Text style={styles.bulletDotText}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    body: { padding: spacing.lg, paddingBottom: 120 },
    h1: { fontSize: 24, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
    h1Spaced: { fontSize: 24, fontWeight: '700', color: colors.ink, letterSpacing: -0.3, marginTop: spacing.xl },
    paragraph: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: 4 },
    scanButtonsRow: { flexDirection: 'row', marginTop: spacing.md },
    scanButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.lilacSoft,
      borderRadius: radius.pill,
      paddingVertical: 12,
      marginRight: spacing.sm,
    },
    scanButtonText: { fontSize: 13.5, fontWeight: '600', color: colors.lilac, marginLeft: 8 },
    previewRow: { flexDirection: 'row', alignItems: 'center' },
    previewThumb: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.cardAlt },
    loadingRow: { flexDirection: 'row', alignItems: 'center' },
    loadingText: { fontSize: 13, color: colors.textMuted, marginLeft: spacing.sm },
    errorText: { fontSize: 13, color: colors.blush, lineHeight: 18 },
    savedNote: { fontSize: 11.5, color: colors.mint, marginTop: 6, fontWeight: '600' },
    metaRow: { flexDirection: 'row', marginBottom: spacing.md },
    metaText: {
      fontSize: 12,
      color: colors.textMuted,
      backgroundColor: colors.cardAlt,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.pill,
      marginRight: spacing.sm,
    },
    sectionHeader: { fontSize: 13, fontWeight: '700', color: colors.ink, marginBottom: spacing.sm },
    bulletRow: { flexDirection: 'row', marginBottom: 6 },
    bulletDotText: { fontSize: 13, color: colors.lilac, marginRight: 8, lineHeight: 19 },
    bulletText: { flex: 1, fontSize: 13, color: colors.textMuted, lineHeight: 19 },
    moreRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    moreLabel: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
    moreChevron: { fontSize: 16, color: colors.lilac },
    rawText: { fontSize: 12.5, color: colors.textMuted, lineHeight: 18, marginTop: spacing.sm },
    cardTitle: { fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 6 },
    cardBody: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    rowStart: { flexDirection: 'row', alignItems: 'flex-start' },
    bulletDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, marginRight: spacing.md },
    badge: { width: 10, height: 10, borderRadius: 5 },
    barsRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: 60,
      marginVertical: spacing.md,
    },
    bar: {
      flex: 1,
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      marginHorizontal: 3,
      minWidth: 18,
    },
    actionRow: { flexDirection: 'row', marginTop: spacing.md },
    chipSolid: {
      backgroundColor: colors.cardAlt,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      marginRight: 8,
    },
    chipSolidText: { fontSize: 13, color: colors.ink, fontWeight: '500' },
    chipGhost: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
    },
    chipGhostText: { fontSize: 13, color: colors.textMuted },
    footNote: {
      fontSize: 11,
      color: colors.textFaint,
      marginTop: spacing.lg,
      textAlign: 'center',
    },
  });
}
