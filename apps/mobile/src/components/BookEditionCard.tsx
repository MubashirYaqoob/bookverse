import { StyleSheet, Text, View } from "react-native";
import type { EditorialBookPreview } from "@bookverse/config";
import { useMobileLocale } from "../i18n/locale-context";
import { getEditorialFont, getUiFont, mobileTheme } from "../theme/tokens";

export function BookEditionCard({
  book,
  width = 164,
}: {
  book: EditorialBookPreview;
  width?: number;
}) {
  const { locale, dict, isRtl, textAlign, writingDirection, rowDirection } =
    useMobileLocale();

  const editorialFont = getEditorialFont(locale);
  const uiFont = getUiFont(locale);

  return (
    <View style={[styles.wrapper, { width }]}>
      <View style={[styles.cover, { height: Math.round(width * 1.48) }]}>
        <View
          style={[
            styles.spine,
            isRtl ? styles.spineRight : styles.spineLeft,
            { backgroundColor: book.spineColor },
          ]}
        />
        <View style={[styles.topRule, { backgroundColor: book.accentColor }]} />

        <View
          style={[
            styles.coverInner,
            isRtl ? styles.coverInnerRtl : styles.coverInnerLtr,
          ]}
        >
          <View style={[styles.metaRow, { flexDirection: rowDirection }]}>
            <Text
              numberOfLines={1}
              style={[
                styles.genreText,
                { fontFamily: uiFont, textAlign, writingDirection },
              ]}
            >
              {book.genre[locale]}
            </Text>
            <Text style={styles.yearText}>{book.year}</Text>
          </View>

          <View style={styles.titleBlock}>
            <View
              style={[
                styles.accentRule,
                {
                  backgroundColor: book.accentColor,
                  alignSelf: isRtl ? "flex-end" : "flex-start",
                },
              ]}
            />
            <Text
              numberOfLines={3}
              style={[
                styles.coverTitle,
                {
                  fontFamily: editorialFont,
                  textAlign,
                  writingDirection,
                  lineHeight: isRtl ? 28 : 22,
                },
              ]}
            >
              {book.title[locale]}
            </Text>
          </View>

          <View style={styles.coverFooter}>
            <Text
              numberOfLines={1}
              style={[
                styles.authorText,
                { fontFamily: uiFont, textAlign, writingDirection },
              ]}
            >
              {book.author[locale]}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                styles.rightsText,
                { fontFamily: uiFont, textAlign, writingDirection },
              ]}
            >
              {dict.library.editionLabel} · {book.rightsBadge[locale]}
            </Text>
          </View>
        </View>
      </View>

      <Text
        numberOfLines={2}
        style={[
          styles.captionNote,
          {
            fontFamily: uiFont,
            textAlign,
            writingDirection,
            lineHeight: isRtl ? 21 : 17,
          },
        ]}
      >
        {book.note[locale]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: mobileTheme.spacing[2],
  },
  cover: {
    borderRadius: mobileTheme.radii.book,
    borderWidth: 1,
    borderColor: mobileTheme.colors.borderStrong,
    backgroundColor: mobileTheme.colors.bgFolio,
    overflow: "hidden",
    position: "relative",
  },
  spine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 10,
  },
  spineLeft: {
    left: 0,
  },
  spineRight: {
    right: 0,
  },
  topRule: {
    height: 3,
    width: "100%",
  },
  coverInner: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: mobileTheme.spacing[3],
  },
  coverInnerLtr: {
    paddingLeft: 18,
    paddingRight: 12,
  },
  coverInnerRtl: {
    paddingRight: 18,
    paddingLeft: 12,
  },
  metaRow: {
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  genreText: {
    flex: 1,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  yearText: {
    fontFamily: mobileTheme.fonts.mono,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  titleBlock: {
    gap: 8,
  },
  accentRule: {
    height: 1,
    width: 24,
  },
  coverTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: mobileTheme.colors.textPrimary,
  },
  coverFooter: {
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.borderSubtle,
    paddingTop: 8,
    gap: 2,
  },
  authorText: {
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  rightsText: {
    fontSize: 10,
    color: mobileTheme.colors.accentSecondary,
  },
  captionNote: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
});
