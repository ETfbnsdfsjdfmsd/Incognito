import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import type { Profile, SafetyDocument } from '@/types/db';

/**
 * The deliverable. This is the artefact that gets emailed to a builder and put
 * in a site file, so it is laid out like a compliance document rather than a
 * styled web page: fixed header block, numbered activity table, and a visible
 * sign-off panel.
 *
 * Only built-in Helvetica is used — registering a custom font means shipping a
 * font file into a serverless bundle, and the failure mode (blank PDF in
 * production only) is not worth the typography.
 */

const COLORS = {
  ink: '#1f2933',
  body: '#3e4c59',
  muted: '#7b8794',
  line: '#cbd2d9',
  brand: '#f0b429',
  warnBg: '#fffbea',
  warnText: '#8d2b0b',
};

const RISK_COLORS: Record<string, string> = {
  Low: '#047857',
  Medium: '#b45309',
  High: '#c2410c',
  Extreme: '#b91c1c',
};

const styles = StyleSheet.create({
  page: { paddingTop: 36, paddingBottom: 56, paddingHorizontal: 36, fontSize: 9, color: COLORS.body },
  header: { borderBottomWidth: 3, borderBottomColor: COLORS.brand, paddingBottom: 10, marginBottom: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { fontSize: 7, letterSpacing: 1.2, color: COLORS.muted, textTransform: 'uppercase' },
  title: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: COLORS.ink, marginTop: 3 },
  company: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: COLORS.ink, textAlign: 'right' },
  companyMeta: { fontSize: 8, color: COLORS.muted, textAlign: 'right' },
  metaRow: { flexDirection: 'row', marginTop: 10, gap: 18 },
  metaItem: { flex: 1 },
  metaLabel: { fontSize: 7, color: COLORS.muted, textTransform: 'uppercase' },
  metaValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: COLORS.ink, marginTop: 1 },
  sectionTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.ink,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 14,
    marginBottom: 5,
  },
  paragraph: { lineHeight: 1.5 },
  bullet: { flexDirection: 'row', marginBottom: 2.5 },
  bulletDot: { width: 9, color: COLORS.muted },
  bulletText: { flex: 1, lineHeight: 1.45 },
  activity: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 3, marginBottom: 8 },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  stepNumber: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.ink,
    color: '#ffffff',
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'center',
    paddingTop: 3,
    marginRight: 6,
  },
  stepTitle: { flex: 1, fontSize: 10, fontFamily: 'Helvetica-Bold', color: COLORS.ink },
  riskChip: { fontSize: 7, fontFamily: 'Helvetica-Bold', marginLeft: 5 },
  activityBody: { flexDirection: 'row', padding: 8, gap: 14 },
  column: { flex: 1 },
  columnLabel: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.muted,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  activityFooter: {
    borderTopWidth: 1,
    borderTopColor: '#e4e7eb',
    paddingVertical: 4,
    paddingHorizontal: 8,
    fontSize: 7.5,
    color: COLORS.muted,
  },
  reviewBox: {
    backgroundColor: COLORS.warnBg,
    borderWidth: 1,
    borderColor: '#fce588',
    borderRadius: 3,
    padding: 9,
    marginTop: 12,
  },
  signOff: { borderTopWidth: 2, borderTopColor: COLORS.ink, marginTop: 18, paddingTop: 10 },
  signRow: { flexDirection: 'row', gap: 18, marginTop: 12 },
  signField: { flex: 1, borderBottomWidth: 1, borderBottomColor: COLORS.muted, height: 26 },
  disclaimer: { fontSize: 7, color: COLORS.muted, lineHeight: 1.45, marginTop: 12 },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 36,
    right: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 6,
    fontSize: 7,
    color: COLORS.muted,
  },
});

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item) => (
        <View key={item} style={styles.bullet} wrap={false}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </>
  );
}

function ListSection({ title, items }: { title: string; items: string[] }) {
  if (!items || items.length === 0) return null;
  return (
    <View wrap={false}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Bullets items={items} />
    </View>
  );
}

export function DocumentPdf({
  document,
  profile,
}: {
  document: SafetyDocument;
  profile: Profile | null;
}) {
  const content = document.content;
  const prepared = new Date(document.created_at).toLocaleDateString('en-AU');

  return (
    <Document
      title={document.title}
      author={profile?.company_name ?? 'SiteSafe AI'}
      subject="Site safety documentation"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header} fixed>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>
                {document.type === 'swms' ? 'Safe Work Method Statement' : 'Site Safety Document'}
              </Text>
              <Text style={styles.title}>{document.title}</Text>
            </View>
            {profile?.company_name && (
              <View>
                <Text style={styles.company}>{profile.company_name}</Text>
                {profile.abn && <Text style={styles.companyMeta}>ABN {profile.abn}</Text>}
                {profile.phone && <Text style={styles.companyMeta}>{profile.phone}</Text>}
              </View>
            )}
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Site</Text>
              <Text style={styles.metaValue}>{document.site_address || 'Not specified'}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Principal contractor</Text>
              <Text style={styles.metaValue}>
                {document.principal_contractor || 'Not specified'}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Prepared</Text>
              <Text style={styles.metaValue}>
                {prepared} (v{document.version})
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Jurisdiction</Text>
              <Text style={styles.metaValue}>{document.state || 'Not specified'}</Text>
            </View>
          </View>
        </View>

        {content?.summary && (
          <View>
            <Text style={styles.sectionTitle}>Scope of work</Text>
            <Text style={styles.paragraph}>{content.summary}</Text>
          </View>
        )}

        {document.high_risk_work.length > 0 && (
          <View wrap={false}>
            <Text style={styles.sectionTitle}>High risk construction work</Text>
            <Bullets items={document.high_risk_work} />
          </View>
        )}

        <Text style={styles.sectionTitle}>Work steps, hazards and control measures</Text>
        {content?.activities.map((activity, index) => (
          <View key={activity.step} style={styles.activity} wrap={false}>
            <View style={styles.activityHeader}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepTitle}>{activity.step}</Text>
              <Text style={[styles.riskChip, { color: RISK_COLORS[activity.initialRisk] }]}>
                {activity.initialRisk}
              </Text>
              <Text style={[styles.riskChip, { color: COLORS.muted }]}>&rarr;</Text>
              <Text style={[styles.riskChip, { color: RISK_COLORS[activity.residualRisk] }]}>
                {activity.residualRisk}
              </Text>
            </View>

            <View style={styles.activityBody}>
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Hazards</Text>
                <Bullets items={activity.hazards} />
              </View>
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Control measures</Text>
                <Bullets items={activity.controls} />
              </View>
            </View>

            <Text style={styles.activityFooter}>
              Responsible: {activity.responsible} · Hierarchy: {activity.hierarchy.join(', ')}
            </Text>
          </View>
        ))}

        <ListSection title="Personal protective equipment" items={content?.ppe ?? []} />
        <ListSection title="Plant and equipment" items={content?.plantAndEquipment ?? []} />
        <ListSection
          title="Permits, licences and competencies"
          items={content?.permitsAndLicences ?? []}
        />
        <ListSection
          title="Training and competency"
          items={content?.trainingAndCompetency ?? []}
        />
        <ListSection title="Emergency procedures" items={content?.emergencyProcedures ?? []} />
        <ListSection title="Applicable legislation and standards" items={content?.legislation ?? []} />

        {content && content.reviewNotes.length > 0 && (
          <View style={styles.reviewBox} wrap={false}>
            <Text
              style={[
                styles.sectionTitle,
                { marginTop: 0, marginBottom: 4, color: COLORS.warnText },
              ]}
            >
              Confirm before signing
            </Text>
            <Bullets items={content.reviewNotes} />
          </View>
        )}

        <View style={styles.signOff} wrap={false}>
          <Text style={[styles.sectionTitle, { marginTop: 0 }]}>Review and approval</Text>

          {document.reviewed_at ? (
            <Text style={styles.paragraph}>
              Reviewed and approved by {document.reviewed_by_name} on{' '}
              {new Date(document.reviewed_at).toLocaleDateString('en-AU')}.
            </Text>
          ) : (
            <>
              <View style={styles.signRow}>
                {['Reviewed by (name)', 'Signature', 'Date'].map((label) => (
                  <View key={label} style={styles.metaItem}>
                    <Text style={styles.metaLabel}>{label}</Text>
                    <View style={styles.signField} />
                  </View>
                ))}
              </View>
              <View style={styles.signRow}>
                {['Workers consulted (names)', 'Signature', 'Date'].map((label) => (
                  <View key={label} style={styles.metaItem}>
                    <Text style={styles.metaLabel}>{label}</Text>
                    <View style={styles.signField} />
                  </View>
                ))}
              </View>
            </>
          )}

          <Text style={styles.disclaimer}>
            This document was drafted with AI assistance and must be reviewed, adjusted and approved
            by a competent person before use. It must be prepared in consultation with the workers
            who will carry out the work, as required under applicable work health and safety
            legislation. It does not constitute legal or safety advice, and it does not discharge
            any duty held by the person conducting the business or undertaking.
          </Text>
        </View>

        <View style={styles.footer} fixed>
          <Text>
            {profile?.company_name ?? 'SiteSafe AI'} — {document.title}
          </Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
