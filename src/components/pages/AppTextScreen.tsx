/**
 * @fileoverview Structured text content screen for React Native — the
 * counterpart of `AppTextPage` in `@sudobility/building_blocks`.
 *
 * Takes the web's `TextPageContent` and draws it in the web's order: the
 * title, the "last updated" line, then each section — a paragraph, a list
 * (with its optional description and closing paragraph), or titled
 * subsections of lists — and, when given, the contact section: its heading and
 * description, the contact details in a panel, and the GDPR notice in an info
 * panel below it. Use it for a Privacy Policy, Terms of Service and the like.
 *
 * What is native here: the page scrolls in a `ScrollView` (or the
 * `ScreenWrapper` the app gives), addresses open through `Linking`, and HTML
 * is drawn as inline text (see `../../utils/inline-html`).
 */
import React from 'react';
import { View, Text, ScrollView, Linking, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type {
  GdprNotice,
  TextPageContactInfo,
  TextPageContent,
  TextSection,
} from '../../types';
import { renderInlineHtml } from '../../utils/inline-html';
import { useIsRTL } from '../../hooks/useRTL';

const rtlStyles = StyleSheet.create({
  text: {
    writingDirection: 'rtl',
  },
});

export interface AppTextScreenProps {
  /** All text content (same data type as the web's `AppTextPage`) */
  text: TextPageContent;
  /**
   * Current date for the "last updated" line (default: today, in the device's
   * locale — as on the web)
   */
  lastUpdatedDate?: string;
  /** Optional wrapper component for the screen layout (the web's `PageWrapper`) */
  ScreenWrapper?: React.ComponentType<{ children: React.ReactNode }>;
  /** Custom style for the content container */
  style?: StyleProp<ViewStyle>;
  /**
   * Opens an address the page links to — `mailto:` for the contact emails, the
   * website URL, and any `<a href>` in HTML content. Default: `Linking.openURL`.
   */
  onLinkPress?: (url: string) => void;
}

/**
 * The shape a section may have at run time: the web's three, plus what this
 * package accepted before it took the web's types (a section with both a
 * paragraph and a list, a subsection with a paragraph).
 */
interface LooseSection {
  title: string;
  content?: string;
  isHtml?: boolean;
  description?: string;
  items?: string[];
  additionalContent?: string;
  subsections?: LooseSection[];
}

function openUrl(url: string) {
  // A device with no mail client rejects `mailto:`; that must not surface as
  // an unhandled rejection from a tap.
  Promise.resolve(Linking.openURL(url)).catch(() => {});
}

/** The web's link: the theme's primary, underlined. */
const LINK = 'text-primary underline';

/** The web's body text: foreground, relaxed leading. */
const BODY = 'text-base leading-relaxed text-foreground';

/** The web's h2: bold, 32 above and 16 below. */
const SECTION_HEADING = 'text-2xl font-bold text-foreground mt-8 mb-4';

/** The GDPR notice's text: the info colour, as the web's `ui.text.info`. */
const GDPR_TEXT = 'text-base font-medium text-info';

interface TextParts {
  isRTL: boolean;
  onLinkPress: (url: string) => void;
}

function Paragraph({
  children,
  html,
  parts,
  tight,
}: {
  children: string;
  html?: boolean;
  parts: TextParts;
  tight?: boolean;
}) {
  const { isRTL, onLinkPress } = parts;
  return (
    <Text
      className={`${BODY} ${tight ? 'mb-4' : 'mb-6'}`}
      style={isRTL ? rtlStyles.text : undefined}
    >
      {html
        ? renderInlineHtml(children, { linkClassName: LINK, onLinkPress })
        : children}
    </Text>
  );
}

/** A bulleted list. Items are inline HTML, as on the web. */
function List({ items, parts }: { items: string[]; parts: TextParts }) {
  const { isRTL, onLinkPress } = parts;
  return (
    <View className='mb-6 gap-1' accessibilityRole='list'>
      {items.map((item, index) => (
        <View key={index} className='flex-row'>
          <Text className={`${BODY} me-2`}>{'•'}</Text>
          <Text
            className={`${BODY} flex-1`}
            style={isRTL ? rtlStyles.text : undefined}
          >
            {renderInlineHtml(item, { linkClassName: LINK, onLinkPress })}
          </Text>
        </View>
      ))}
    </View>
  );
}

function SectionBody({
  section,
  parts,
}: {
  section: TextSection;
  parts: TextParts;
}) {
  const { isRTL } = parts;
  const loose = section as LooseSection;

  if (Array.isArray(loose.subsections)) {
    // Section with subsections (h3 + lists)
    return (
      <>
        {loose.subsections.map((subsection, index) => (
          <React.Fragment key={index}>
            <Text
              className='text-xl font-semibold text-foreground mt-6 mb-3'
              style={isRTL ? rtlStyles.text : undefined}
              accessibilityRole='header'
            >
              {subsection.title}
            </Text>
            {subsection.content ? (
              <Paragraph parts={parts} html={subsection.isHtml} tight>
                {subsection.content}
              </Paragraph>
            ) : null}
            {Array.isArray(subsection.items) ? (
              <List items={subsection.items} parts={parts} />
            ) : null}
          </React.Fragment>
        ))}
      </>
    );
  }

  if (Array.isArray(loose.items)) {
    // Section with list
    const lead = loose.description ?? loose.content;
    return (
      <>
        {lead ? (
          <Paragraph parts={parts} tight>
            {lead}
          </Paragraph>
        ) : null}
        <List items={loose.items} parts={parts} />
        {loose.additionalContent ? (
          <Paragraph parts={parts}>{loose.additionalContent}</Paragraph>
        ) : null}
      </>
    );
  }

  // Section with paragraph content (HTML or plain text)
  return loose.content ? (
    <Paragraph parts={parts} html={loose.isHtml}>
      {loose.content}
    </Paragraph>
  ) : null;
}

function ContactInfo({
  info,
  parts,
}: {
  info: TextPageContactInfo | string;
  parts: TextParts;
}) {
  const { isRTL, onLinkPress } = parts;
  const link = (label: string, url: string) => (
    <Text
      className={LINK}
      accessibilityRole='link'
      onPress={() => onLinkPress(url)}
    >
      {label}
    </Text>
  );

  return (
    <View className='bg-muted p-4 rounded-lg'>
      <Text className={BODY} style={isRTL ? rtlStyles.text : undefined}>
        {typeof info === 'string' ? (
          info
        ) : (
          <>
            {info.emailLabel} {link(info.email, `mailto:${info.email}`)}
            {'\n'}
            {info.websiteLabel} {link(info.websiteUrl, info.websiteUrl)}
            {info.dpoLabel && info.dpoEmail ? (
              <>
                {'\n'}
                {info.dpoLabel} {link(info.dpoEmail, `mailto:${info.dpoEmail}`)}
              </>
            ) : null}
          </>
        )}
      </Text>
    </View>
  );
}

function GdprPanel({
  notice,
  dpoEmail,
  parts,
}: {
  notice: GdprNotice | string;
  dpoEmail?: string;
  parts: TextParts;
}) {
  const { isRTL, onLinkPress } = parts;
  const rtl = isRTL ? rtlStyles.text : undefined;
  return (
    <View className='mt-8 p-4 rounded-lg border border-info/30 bg-info/10'>
      {typeof notice === 'string' ? (
        <Text className={GDPR_TEXT} style={rtl}>
          {notice}
        </Text>
      ) : (
        <>
          <Text
            className='text-lg font-semibold text-info mb-2'
            style={rtl}
            accessibilityRole='header'
          >
            {notice.title}
          </Text>
          <Text className={GDPR_TEXT} style={rtl}>
            {notice.content}
            {dpoEmail ? (
              <>
                {' '}
                <Text
                  className={LINK}
                  accessibilityRole='link'
                  onPress={() => onLinkPress(`mailto:${dpoEmail}`)}
                >
                  {dpoEmail}
                </Text>
              </>
            ) : null}
          </Text>
        </>
      )}
    </View>
  );
}

/**
 * AppTextScreen - a text screen for legal/informational pages.
 *
 * @example
 * ```tsx
 * <AppTextScreen
 *   text={{
 *     title: 'Privacy Policy',
 *     lastUpdated: 'Last updated: {{date}}',
 *     sections: [
 *       { title: 'Introduction', content: 'We respect your privacy...' },
 *       { title: 'Data We Collect', items: ['Email', 'Usage data'] },
 *       {
 *         title: 'Information We Collect',
 *         subsections: [
 *           { title: 'You Provide', items: ['Email', 'Name'] },
 *           { title: 'Automatic', items: ['IP', 'Device'] },
 *         ],
 *       },
 *     ],
 *     contact: {
 *       title: 'Contact',
 *       description: 'Questions?',
 *       info: {
 *         emailLabel: 'Email:',
 *         email: 'support@example.com',
 *         websiteLabel: 'Website:',
 *         websiteUrl: 'https://example.com',
 *       },
 *     },
 *   }}
 *   lastUpdatedDate='January 1, 2025'
 * />
 * ```
 */
export function AppTextScreen({
  text,
  lastUpdatedDate = new Date().toLocaleDateString(),
  ScreenWrapper,
  style,
  onLinkPress = openUrl,
}: AppTextScreenProps) {
  const isRTL = useIsRTL();
  const rtl = isRTL ? rtlStyles.text : undefined;
  const parts: TextParts = { isRTL, onLinkPress };
  const contact = text.contact;

  const content = (
    <View className='p-4' style={style}>
      <Text
        className='text-4xl font-bold text-foreground mb-8'
        style={rtl}
        accessibilityRole='header'
      >
        {text.title}
      </Text>

      {text.lastUpdated ? (
        <Paragraph parts={parts}>
          {text.lastUpdated.replace('{{date}}', lastUpdatedDate)}
        </Paragraph>
      ) : null}

      {/* Render all sections */}
      {text.sections.map((section, index) => (
        <React.Fragment key={index}>
          <Text
            className={SECTION_HEADING}
            style={rtl}
            accessibilityRole='header'
          >
            {section.title}
          </Text>
          <SectionBody section={section} parts={parts} />
        </React.Fragment>
      ))}

      {/* Contact Section */}
      {contact ? (
        <>
          <Text
            className={SECTION_HEADING}
            style={rtl}
            accessibilityRole='header'
          >
            {contact.title}
          </Text>
          <Paragraph parts={parts} html={contact.isHtml}>
            {contact.description}
          </Paragraph>
          <ContactInfo info={contact.info} parts={parts} />

          {/* GDPR Notice */}
          {contact.gdprNotice ? (
            <GdprPanel
              notice={contact.gdprNotice}
              dpoEmail={
                typeof contact.info === 'string'
                  ? undefined
                  : contact.info.dpoEmail
              }
              parts={parts}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );

  if (ScreenWrapper) {
    return <ScreenWrapper>{content}</ScreenWrapper>;
  }

  return (
    <ScrollView
      contentContainerClassName='grow'
      // Full-bleed, with the safe area as scroll insets.
      contentInsetAdjustmentBehavior='automatic'
    >
      {content}
    </ScrollView>
  );
}
