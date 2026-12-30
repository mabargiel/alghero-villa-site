import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Section,
  Text,
} from "@react-email/components";
import { container, divider, footer, logo, main } from "./styles";

type EmailLayoutProps = Readonly<{
  siteUrl: string;
  logoSize: number;
  children: ReactNode;
}>;

/** Page frame shared by every email: logo on top, address line at the bottom. */
export default function EmailLayout({
  siteUrl,
  logoSize,
  children,
}: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Img
              src={`${siteUrl}/favicon.png`}
              width={String(logoSize)}
              height={String(logoSize)}
              alt="Villa Monte Calvia"
              style={logo}
            />
          </Section>
          {children}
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
  marginBottom: "28px",
};
