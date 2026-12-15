import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface BaseEmailProps {
  previewText: string;
  heading: string;
  bodyParagraphs: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}

export function TddInstitutionalEmail({
  previewText,
  heading,
  bodyParagraphs,
  ctaLabel,
  ctaUrl,
  footerNote = "Thuggee and Dacoity Department (TDD) — Insight Unveiled. Independent Research & Strategic Analysis.",
}: BaseEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={{ backgroundColor: "#F4F0E7", fontFamily: "Inter, Arial, sans-serif", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#FFFFFF", border: "1px solid #E2DDD2", maxWidth: "600px", margin: "0 auto" }}>
          <Section style={{ backgroundColor: "#101A2C", padding: "28px 32px", borderBottom: "3px solid #B69A62" }}>
            <Text style={{ color: "#B69A62", fontSize: "11px", letterSpacing: "2.5px", margin: "0 0 6px 0", textTransform: "uppercase" }}>
              TDD · INSIGHT UNVEILED.
            </Text>
            <Heading style={{ color: "#FFFFFF", fontFamily: "Georgia, serif", fontSize: "20px", fontWeight: 700, margin: 0 }}>
              Thuggee and Dacoity Department
            </Heading>
          </Section>

          <Section style={{ padding: "32px" }}>
            <Heading style={{ color: "#101A2C", fontFamily: "Georgia, serif", fontSize: "22px", margin: "0 0 16px 0" }}>
              {heading}
            </Heading>
            {bodyParagraphs.map((paragraph, idx) => (
              <Text key={idx} style={{ color: "#17191D", fontSize: "15px", lineHeight: "1.65", margin: "0 0 14px 0" }}>
                {paragraph}
              </Text>
            ))}
            {ctaLabel && ctaUrl && (
              <Section style={{ margin: "24px 0" }}>
                <Button
                  href={ctaUrl}
                  style={{
                    backgroundColor: "#101A2C",
                    color: "#FFFFFF",
                    fontSize: "14px",
                    fontWeight: 600,
                    padding: "12px 22px",
                    textDecoration: "none",
                    border: "1px solid #B69A62",
                  }}
                >
                  {ctaLabel}
                </Button>
              </Section>
            )}
            <Hr style={{ borderColor: "#E6E1D6", margin: "24px 0" }} />
            <Text style={{ color: "#747D89", fontSize: "12px", lineHeight: "1.5", margin: 0 }}>
              {footerNote}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
