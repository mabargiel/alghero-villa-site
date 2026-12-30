import { Hr, Link, Text } from "@react-email/components";
import { CONTACT_EMAIL, PHONES, WHATSAPP_URL } from "@/lib/contactInfo";
import EmailLayout from "./EmailLayout";
import { divider, heading } from "./styles";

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
    <EmailLayout siteUrl={siteUrl} logoSize={64}>
      <Text style={heading}>{text.greeting}</Text>
      <Text style={bodyText}>{text.request}</Text>
      <Text style={bodyText}>{text.notConfirmed}</Text>

      <Hr style={divider} />

      <Text style={bodyText}>{text.signature}</Text>
      <Text style={contactText}>
        <Link href={WHATSAPP_URL} style={link}>
          {PHONES[0].display} (WhatsApp)
        </Link>
      </Text>
      <Text style={contactText}>
        <Link href={`mailto:${CONTACT_EMAIL}`} style={link}>
          {CONTACT_EMAIL}
        </Link>
      </Text>
    </EmailLayout>
  );
}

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
