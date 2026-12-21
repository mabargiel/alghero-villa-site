import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Section,
  Text,
} from "@react-email/components";
import { container, divider, footer, logo, main } from "./styles";

/** All strings arrive already translated and filled in for the guest's language. */
export type ConfirmationEmailText = {
  greeting: string;
  request: string;
  notConfirmed: string;
  signature: string;
};

type ConfirmationEmailProps = {
  text: ConfirmationEmailText;
  siteUrl: string;
};

export default function ConfirmationEmail({
  text,
  siteUrl,
}: Readonly<ConfirmationEmailProps>) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Img
              src={`${siteUrl}/favicon.png`}
              width="64"
              height="64"
              alt="Villa Monte Calvia"
              style={logo}
            />
          </Section>

          <Text style={greeting}>{text.greeting}</Text>
          <Text style={bodyText}>{text.request}</Text>
          <Text style={bodyText}>{text.notConfirmed}</Text>

          <Hr style={divider} />

          <Text style={bodyText}>{text.signature}</Text>
          <Text style={contactText}>
            <Link href="https://wa.me/393207171841" style={link}>
              +39 320 717 1841 (WhatsApp)
            </Link>
          </Text>
          <Text style={contactText}>
            <Link href="mailto:contact@montecalvia.com" style={link}>
              contact@montecalvia.com
            </Link>
          </Text>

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
  marginBottom: "32px",
};

const greeting: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  color: "#2C2825",
  marginBottom: "16px",
};

const bodyText: React.CSSProperties = {
  fontSize: "15px",
  lineHeight: "1.6",
  color: "#4A4540",
  marginBottom: "12px",
};

const contactText: React.CSSProperties = {
  fontSize: "14px",
  color: "#6B6560",
  margin: "4px 0",
};

const link: React.CSSProperties = {
  color: "#2D5A4A",
  textDecoration: "none",
};
