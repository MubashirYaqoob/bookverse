import * as React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BRAND_CONFIG, EDITORIAL_PREVIEW_DATA } from "@bookverse/config";
import { BookEditionCard } from "../src/components/BookEditionCard";
import { LanguageTogglePill } from "../src/components/LanguageTogglePill";
import {
  MobileNavBar,
  type MobilePreviewTab,
} from "../src/components/MobileNavBar";
import { useMobileLocale } from "../src/i18n/locale-context";
import { getEditorialFont, getUiFont, mobileTheme } from "../src/theme/tokens";

export default function HomeScreen() {
  const [activeTab, setActiveTab] = React.useState<MobilePreviewTab>("home");
  const { locale, dict, isRtl, textAlign, writingDirection, rowDirection } =
    useMobileLocale();

  const editorialFont = getEditorialFont(locale);
  const uiFont = getUiFont(locale);

  const showLibrary = activeTab === "home" || activeTab === "library";
  const showCommunities = activeTab === "home" || activeTab === "communities";
  const showPeople = activeTab === "home" || activeTab === "people";

  const books = isRtl
    ? [...EDITORIAL_PREVIEW_DATA.books].reverse()
    : EDITORIAL_PREVIEW_DATA.books;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      {/* Sticky Top Masthead */}
      <View style={[styles.header, { flexDirection: rowDirection }]}>
        <View
          style={[
            styles.brandGroup,
            { alignItems: isRtl ? "flex-end" : "flex-start" },
          ]}
        >
          <Text style={styles.brandWordmark}>{BRAND_CONFIG.codename}</Text>
          <Text
            style={[
              styles.codenameSubtitle,
              { fontFamily: uiFont, textAlign, writingDirection },
            ]}
          >
            {dict.mobile.previewBanner}
          </Text>
        </View>
        <LanguageTogglePill />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Reading Room Hero (Shown on Home tab) */}
        {activeTab === "home" ? (
          <View style={styles.heroSection}>
            <View style={[styles.eyebrowRow, { flexDirection: rowDirection }]}>
              <View style={styles.eyebrowRule} />
              <Text
                style={[
                  styles.eyebrowText,
                  { fontFamily: uiFont, textAlign, writingDirection },
                ]}
              >
                {dict.mobile.readingRoomEyebrow}
              </Text>
            </View>

            <Text
              style={[
                styles.heroHeadline,
                {
                  fontFamily: editorialFont,
                  textAlign,
                  writingDirection,
                  lineHeight: isRtl ? 46 : 36,
                },
              ]}
            >
              {dict.hero.headline}
            </Text>

            <Text
              style={[
                styles.heroBody,
                {
                  fontFamily: uiFont,
                  textAlign,
                  writingDirection,
                  lineHeight: isRtl ? 27 : 22,
                },
              ]}
            >
              {dict.hero.subheadline}
            </Text>

            <View style={styles.noticeStrip}>
              <Text
                style={[
                  styles.noticeText,
                  { fontFamily: uiFont, textAlign, writingDirection },
                ]}
              >
                {dict.hero.curatorialNote}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Curated Bookshelf Preview */}
        {showLibrary ? (
          <View style={styles.section}>
            <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
              <Text
                style={[
                  styles.sectionIndex,
                  { fontFamily: mobileTheme.fonts.mono },
                ]}
              >
                {dict.library.sectionIndex}
              </Text>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    fontFamily: editorialFont,
                    textAlign,
                    writingDirection,
                    lineHeight: isRtl ? 34 : 26,
                  },
                ]}
              >
                {dict.mobile.shelfSectionTitle}
              </Text>
            </View>

            <Text
              style={[
                styles.sectionSubtitle,
                {
                  fontFamily: uiFont,
                  textAlign,
                  writingDirection,
                  lineHeight: isRtl ? 25 : 20,
                },
              ]}
            >
              {dict.library.collectionHeading}
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.shelfScroll}
            >
              {books.map((book) => (
                <BookEditionCard key={book.id} book={book} width={162} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Communities Preview */}
        {showCommunities ? (
          <View style={styles.section}>
            <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
              <Text
                style={[
                  styles.sectionIndex,
                  { fontFamily: mobileTheme.fonts.mono },
                ]}
              >
                {dict.communities.sectionIndex}
              </Text>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    fontFamily: editorialFont,
                    textAlign,
                    writingDirection,
                    lineHeight: isRtl ? 34 : 26,
                  },
                ]}
              >
                {dict.mobile.communitiesSectionTitle}
              </Text>
            </View>

            <View style={styles.stackGap}>
              {EDITORIAL_PREVIEW_DATA.communities.map((comm) => (
                <View key={comm.id} style={styles.folioCard}>
                  <View style={[styles.cardTopRow, { flexDirection: rowDirection }]}>
                    <View
                      style={[
                        styles.topicSquare,
                        { backgroundColor: comm.accentColor },
                      ]}
                    />
                    <Text
                      style={[
                        styles.topicLabel,
                        { fontFamily: uiFont, textAlign, writingDirection },
                      ]}
                    >
                      {comm.topic[locale]}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.cardHeading,
                      {
                        fontFamily: editorialFont,
                        textAlign,
                        writingDirection,
                        lineHeight: isRtl ? 32 : 24,
                      },
                    ]}
                  >
                    {comm.name[locale]}
                  </Text>

                  <Text
                    style={[
                      styles.cardBody,
                      {
                        fontFamily: uiFont,
                        textAlign,
                        writingDirection,
                        lineHeight: isRtl ? 25 : 20,
                      },
                    ]}
                  >
                    {comm.description[locale]}
                  </Text>

                  <View
                    style={[
                      styles.promptBox,
                      isRtl ? styles.promptBoxRtl : styles.promptBoxLtr,
                    ]}
                  >
                    <Text
                      style={[
                        styles.promptText,
                        {
                          fontFamily: uiFont,
                          textAlign,
                          writingDirection,
                          lineHeight: isRtl ? 24 : 18,
                        },
                      ]}
                    >
                      {comm.promptSnippet[locale]}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.illustrativeMeta,
                      { fontFamily: uiFont, textAlign, writingDirection },
                    ]}
                  >
                    {comm.illustrativeMembers[locale]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* People Discovery Preview */}
        {showPeople ? (
          <View style={styles.section}>
            <View style={[styles.sectionHeader, { flexDirection: rowDirection }]}>
              <Text
                style={[
                  styles.sectionIndex,
                  { fontFamily: mobileTheme.fonts.mono },
                ]}
              >
                {dict.people.sectionIndex}
              </Text>
              <Text
                style={[
                  styles.sectionTitle,
                  {
                    fontFamily: editorialFont,
                    textAlign,
                    writingDirection,
                    lineHeight: isRtl ? 34 : 26,
                  },
                ]}
              >
                {dict.mobile.peopleSectionTitle}
              </Text>
            </View>

            <View style={styles.stackGap}>
              {EDITORIAL_PREVIEW_DATA.readers.map((reader) => (
                <View key={reader.id} style={styles.folioCard}>
                  <View style={[styles.readerRow, { flexDirection: rowDirection }]}>
                    <View
                      style={[
                        styles.avatarBox,
                        { backgroundColor: `${reader.accentColor}26` },
                      ]}
                    >
                      <Text style={styles.avatarInitials}>{reader.initials}</Text>
                    </View>
                    <View style={styles.readerIdentity}>
                      <Text
                        style={[
                          styles.readerName,
                          {
                            fontFamily: editorialFont,
                            textAlign,
                            writingDirection,
                            lineHeight: isRtl ? 28 : 22,
                          },
                        ]}
                      >
                        {reader.name[locale]}
                      </Text>
                      <Text
                        style={[
                          styles.readerHandle,
                          { textAlign, writingDirection: "ltr" },
                        ]}
                      >
                        {reader.handle}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.cardBody,
                      {
                        fontFamily: uiFont,
                        textAlign,
                        writingDirection,
                        lineHeight: isRtl ? 25 : 20,
                      },
                    ]}
                  >
                    {reader.bio[locale]}
                  </Text>

                  <View
                    style={[
                      styles.chipRow,
                      {
                        flexDirection: rowDirection,
                      },
                    ]}
                  >
                    {reader.interests[locale].map((tag) => (
                      <View key={tag} style={styles.chip}>
                        <Text style={[styles.chipText, { fontFamily: uiFont }]}>
                          {tag}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <Text
                    style={[
                      styles.readingNow,
                      { fontFamily: uiFont, textAlign, writingDirection },
                    ]}
                  >
                    {dict.people.currentlyReadingLabel}: {reader.readingNow[locale]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <MobileNavBar activeTab={activeTab} onSelectTab={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: mobileTheme.colors.bgCanvas,
  },
  header: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: mobileTheme.spacing[4],
    paddingVertical: mobileTheme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.borderSubtle,
    backgroundColor: mobileTheme.colors.bgSurface,
  },
  brandGroup: {
    gap: 2,
  },
  brandWordmark: {
    fontFamily: mobileTheme.fonts.enSerif,
    fontSize: 20,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
    letterSpacing: 0.4,
  },
  codenameSubtitle: {
    fontSize: 11,
    color: mobileTheme.colors.accentBrass,
  },
  scrollContent: {
    paddingHorizontal: mobileTheme.spacing[4],
    paddingVertical: mobileTheme.spacing[5],
    gap: mobileTheme.spacing[8],
  },
  heroSection: {
    gap: mobileTheme.spacing[3],
    paddingBottom: mobileTheme.spacing[6],
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.borderSubtle,
  },
  eyebrowRow: {
    alignItems: "center",
    gap: mobileTheme.spacing[2],
  },
  eyebrowRule: {
    width: 18,
    height: 1,
    backgroundColor: mobileTheme.colors.accentPrimary,
  },
  eyebrowText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    letterSpacing: 0.6,
  },
  heroHeadline: {
    fontSize: 28,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  heroBody: {
    fontSize: 15,
    color: mobileTheme.colors.textSecondary,
  },
  noticeStrip: {
    marginTop: mobileTheme.spacing[1],
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderSubtle,
    backgroundColor: mobileTheme.colors.bgSurfaceSubtle,
    paddingHorizontal: mobileTheme.spacing[3],
    paddingVertical: mobileTheme.spacing[2],
    borderRadius: mobileTheme.radii.sm,
  },
  noticeText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  section: {
    gap: mobileTheme.spacing[3],
  },
  sectionHeader: {
    alignItems: "center",
    gap: mobileTheme.spacing[2],
  },
  sectionIndex: {
    fontSize: 12,
    color: mobileTheme.colors.accentPrimary,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 21,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
  },
  shelfScroll: {
    gap: mobileTheme.spacing[4],
    paddingVertical: mobileTheme.spacing[2],
  },
  stackGap: {
    gap: mobileTheme.spacing[3],
  },
  folioCard: {
    borderRadius: mobileTheme.radii.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderSubtle,
    backgroundColor: mobileTheme.colors.bgSurface,
    padding: mobileTheme.spacing[4],
    gap: mobileTheme.spacing[3],
  },
  cardTopRow: {
    alignItems: "center",
    gap: mobileTheme.spacing[2],
  },
  topicSquare: {
    width: 8,
    height: 8,
  },
  topicLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  cardHeading: {
    fontSize: 19,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  cardBody: {
    fontSize: 14,
    color: mobileTheme.colors.textSecondary,
  },
  promptBox: {
    backgroundColor: mobileTheme.colors.bgSurfaceElevated,
    padding: mobileTheme.spacing[3],
  },
  promptBoxLtr: {
    borderLeftWidth: 2,
    borderLeftColor: mobileTheme.colors.accentPrimary,
  },
  promptBoxRtl: {
    borderRightWidth: 2,
    borderRightColor: mobileTheme.colors.accentPrimary,
  },
  promptText: {
    fontSize: 12,
    color: mobileTheme.colors.textPrimary,
  },
  illustrativeMeta: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  readerRow: {
    alignItems: "center",
    gap: mobileTheme.spacing[3],
  },
  avatarBox: {
    width: 42,
    height: 42,
    borderRadius: mobileTheme.radii.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontFamily: mobileTheme.fonts.enSerif,
    fontSize: 14,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  readerIdentity: {
    flex: 1,
    gap: 2,
  },
  readerName: {
    fontSize: 17,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  readerHandle: {
    fontFamily: mobileTheme.fonts.mono,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  chipRow: {
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderRadius: mobileTheme.radii.xs,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderStrong,
    backgroundColor: mobileTheme.colors.bgSurfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  readingNow: {
    fontSize: 12,
    color: mobileTheme.colors.accentSecondary,
  },
});
