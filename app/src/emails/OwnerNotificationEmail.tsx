import {
  Body,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Row,
  Section,
  Text,
} from "@react-email/components";
import { container, divider, footer, logo, main, priceText } from "./styles";

export type OwnerEmailRow = { label: string; value: string };

/** Everything is pre-rendered in the owner's language by the API route. */
export type OwnerEmailContent = {
  heading: string;
  warning?: string;
  sections: Array<{ title: string; rows: OwnerEmailRow[] }>;
  priceTitle: string;
  priceRows: OwnerEmailRow[];
  totalLabel: string;
  total: string;
  messageTitle: string;
  message: string;
};

type OwnerNotificationEmailProps = {
  content: OwnerEmailContent;
  siteUrl: string;
};

function Rows({ rows }: Readonly<{ rows: OwnerEmailRow[] }>) {
  return (
    <Section style={detailsSection}>
      {rows.map((row) => (
        <Row key={row.label}>
          <Column style={labelCol}>{row.label}</Column>
          <Column style={valueCol}>{row.value}</Column>
        </Row>
      ))}
    </Section>
  );
}

export default function OwnerNotificationEmail({
  content,
  siteUrl,
}: Readonly<OwnerNotificationEmailProps>) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Img
              src={`${siteUrl}/favicon.png`}
              width="48"
              height="48"
              alt="Villa Monte Calvia"
              style={logo}
            />
          </Section>

          <Text style={heading}>{content.heading}</Text>
          {content.warning && <Text style={warning}>{content.warning}</Text>}

          {content.sections.map((section) => (
            <Section key={section.title}>
              <Hr style={divider} />
              <Text style={sectionHeader}>{section.title}</Text>
              <Rows rows={section.rows} />
            </Section>
          ))}

          <Hr style={divider} />
          <Text style={sectionHeader}>{content.priceTitle}</Text>
          <Rows rows={content.priceRows} />
          <Text style={priceText}>
            {content.totalLabel}: {content.total}
          </Text>

          <Hr style={divider} />
          <Text style={sectionHeader}>{content.messageTitle}</Text>
          <Text style={messageText}>{content.message}</Text>

          <Hr style={divider} />
          <Text style={footer}>
            Villa Monte Calvia &middot; Alghero, Sardinia
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const logoSection: React.CSSProperties = {
  textAlign: "center" as const,
  marginBottom: "24px",
};

const heading: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  color: "#2C2825",
  marginBottom: "8px",
};

const warning: React.CSSProperties = {
  fontSize: "14px",
  color: "#8A4B00",
  backgroundColor: "#FFF4E0",
  padding: "10px 14px",
  borderRadius: "8px",
};

const sectionHeader: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "#8A8478",
  textTransform: "uppercase" as const,
  letterSpacing: "0.08em",
  marginBottom: "12px",
};

const detailsSection: React.CSSProperties = {
  marginBottom: "4px",
};

const labelCol: React.CSSProperties = {
  fontSize: "13px",
  color: "#8A8478",
  width: "140px",
  paddingBottom: "6px",
  verticalAlign: "top" as const,
};

const valueCol: React.CSSProperties = {
  fontSize: "14px",
  color: "#2C2825",
  paddingBottom: "6px",
  verticalAlign: "top" as const,
};

const messageText: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "1.6",
  color: "#6B6560",
  whiteSpace: "pre-wrap" as const,
  backgroundColor: "#ffffff",
  padding: "16px",
  borderRadius: "8px",
  border: "1px solid #E8E2D6",
};
