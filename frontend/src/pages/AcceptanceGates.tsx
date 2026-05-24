import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography, Button, Stack, Stepper, Step, StepLabel, Paper, Alert, TextField, Checkbox, FormControlLabel } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { HEX_BLUE } from "../theme";

const STEPS = ["NDA (Hex 2755)", "Code of Conduct (Hex 5733-A)", "Acceptable Usage (Hex 2764)", "Privacy Notice (Hex 5552-A)"];

const NDA_TEXT = `AGREEMENT FOR ASSIGNMENT OF INVENTIONS, COVENANT AGAINST DISCLOSURE AND AGREEMENT NOT TO COMPETE

Property Rights: During and after my engagement with Hexaware, I will not disclose or misuse any knowledge or information of an unpublished, confidential, proprietary, or trade secret nature generated or otherwise acquired by me from Hexaware or its customers. All concepts, designs, inventions, or improvements which I may conceive, make, invent, or suggest during my engagement by Hexaware shall become the absolute property of Hexaware.

Obligations: During and after my engagement with Hexaware, I will keep all such knowledge and information confidential.

Disclosure: I agree to disclose promptly to my immediate supervisor all such concepts, designs, inventions, improvements, and any developments made during my tenure with Hexaware.

Return of Documents: At the conclusion of my engagement with Hexaware, I will immediately return all materials containing Hexaware's or its customers' confidential information.

Covenant Against Disclosure: To accept and retain such data and information in complete confidence and, at all times during or after the termination of my engagement, not to disclose or reveal such data or information to others and refrain from using such data for purposes other than those authorized by Hexaware.

Agreement Not to Compete: For a period of two (2) years after my termination of engagement with Hexaware, I will not contact, communicate, or have any business dealings with, either directly or indirectly, any customer of Hexaware as defined in this agreement.

Governing Law: This Agreement will be governed by and construed under the laws of India.

By clicking ACCEPT below I, the undersigned, agree to abide by the above terms and conditions of this agreement and acknowledge that non-compliance shall amount to severe disciplinary and legal proceedings against me.`;

const COC_TEXT = `Global Code of Conduct - Contractors (Hex 5733-A)
Annexure 1 — Statement of Compliance

I acknowledge and certify that I have received and reviewed Hexaware's Code of Conduct. I agree to comply with the standards referenced in the Code and all related policies and procedures referred to herein.

I will comply with the conflict-of-interest policy and disclose real, potential or perceived conflict of interest situations. I will comply with all relevant Anti-Bribery, Anti-Corruption, Anti-Trust, Anti-Competition, Anti-Money Laundering and Sanction laws applicable to the respective geographies.

I will not offer, pay, promise, solicit, provide, accept, or authorize, directly or indirectly, any illegal bribe, kickback, or other improper or illegal payment to any person including any Public Official.

I will report any potential or actual violation of which I become aware promptly in accordance with Hexaware's Whistle Blower Policy. I understand that any violation of the Code or any ethics or compliance policy or procedure is grounds for disciplinary action, up to and including termination of engagement.`;

const AUP_TEXT = `Acceptable Usage and User Security Responsibilities (Hex 2764)
Section 21 — Contractor Declaration

I have understood the specific Acceptable Usage Policies and User Security responsibilities of my role and agree to abide by them.

I acknowledge that:
- I shall comply with password policy (12+ chars, rotated every 45 days, no sharing).
- I shall use Hexaware IT systems only for legitimate business purposes.
- I shall NOT use generative AI platforms with client engagements or Hexaware IP without written approval from the CxO levels.
- I shall protect Hexaware and customer information assets in strict confidence.
- I shall report any breach of security or violation of this policy to IT Helpdesk and Infosec Governance.
- I shall comply with monitoring of email, internet and other communications as needed by Hexaware.

Misuse of IT and communication systems may be dealt with under the Disciplinary Procedure and may amount to gross misconduct leading to summary dismissal.`;

const PRIVACY_TEXT = `Privacy Notice for Self-Employed Contractors and Consultants (Non-EU) — Hex 5552-A

I acknowledge that Hexaware Technologies Limited has informed me about the personal data it holds relating to me, how it will be used, and for what purposes during and after my working relationship.

I understand that Hexaware will collect, store, and use my personal information (incl. contact details, ID documents, recruitment records, engagement history, performance information, and "special categories" of more sensitive personal data) lawfully, fairly and transparently and only for the purposes notified to me.

I understand my rights to access, correction, erasure, restriction, and withdrawal of consent under applicable data protection law, and that I may exercise these by contacting privacy@hexaware.com.

I consent to Hexaware processing my personal information for the purposes outlined in this notice including in connection with my engagement, payment, performance review, security investigations and legal compliance, and to its sharing with third-party service providers, group entities, and regulators as required.`;

export function AcceptanceGates() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ob, setOb] = useState<any>(null);
  const [signatureName, setSignatureName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [missingOb, setMissingOb] = useState(false);

  useEffect(() => {
    api.get(`/onboarding/${id}`).then((r) => {
      if (!r.data) {
        setMissingOb(true);
        setLoading(false);
        return;
      }
      setOb(r.data);
      if (!r.data.nda_accepted_at) setStep(0);
      else if (!r.data.coc_accepted_at) setStep(1);
      else if (!r.data.aup_accepted_at) setStep(2);
      else if (!r.data.privacy_accepted_at) setStep(3);
      else setStep(3);
      setLoading(false);
    }).catch(() => {
      setMissingOb(true);
      setLoading(false);
    });
  }, [id]);

  async function acceptNda() {
    setError("");
    if (!signatureName.trim()) return setError("Signature name required");
    if (!agreed) return setError("Please tick the acceptance checkbox");
    try {
      await api.post(`/onboarding/${id}/nda/accept`, { signature_name: signatureName });
      const r = await api.get(`/onboarding/${id}`);
      setOb(r.data); setStep(1); setAgreed(false);
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }
  async function ack(key: "coc" | "aup" | "privacy") {
    setError("");
    if (!agreed) return setError("Please tick the acceptance checkbox");
    try {
      await api.post(`/onboarding/${id}/acknowledge`, { [key]: true });
      const r = await api.get(`/onboarding/${id}`);
      setOb(r.data);
      setAgreed(false);
      if (key === "coc") setStep(2);
      else if (key === "aup") setStep(3);
      else navigate(`/referrals/${id}`);
    } catch (e: any) { setError(e?.response?.data?.error || e.message); }
  }

  if (loading) return <Typography>Loading…</Typography>;

  if (missingOb || !ob) {
    return (
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Acceptance Gates</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Four mandatory acknowledgements before the internship can begin.
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          This referral does not have a Joining Form / Onboarding record yet. The four
          acceptance gates (NDA, Code of Conduct, Acceptable Usage, Privacy Notice) are
          completed by the candidate (or HR on their behalf) after HR has approved the
          referral and locked the Joining Form. Once that step is done, this page will
          let you click-accept each policy.
        </Alert>
        <Button variant="outlined" onClick={() => navigate(`/referrals/${id}`)}>Back to Referral</Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>Acceptance Gates</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Four mandatory acknowledgements before the internship can begin.
      </Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Stepper activeStep={step} alternativeLabel>
            {STEPS.map((s, i) => {
              const done = (i === 0 && ob.nda_accepted_at) || (i === 1 && ob.coc_accepted_at) || (i === 2 && ob.aup_accepted_at) || (i === 3 && ob.privacy_accepted_at);
              return <Step key={s} completed={!!done}><StepLabel>{s}</StepLabel></Step>;
            })}
          </Stepper>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent>
          {step === 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1, color: HEX_BLUE }}>Non-Disclosure Agreement (Hex 2755)</Typography>
              <Paper variant="outlined" sx={{ p: 2, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", bgcolor: "#FAFAFC", mb: 2 }}>{NDA_TEXT}</Paper>
              <TextField fullWidth required label="Type your full name as e-signature" value={signatureName} onChange={(e) => setSignatureName(e.target.value)} sx={{ mb: 2 }} />
              <FormControlLabel control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />} label="I have read and agree to the terms of the Non-Disclosure Agreement above." />
              <Stack direction="row" justifyContent="flex-end" mt={2}>
                <Button variant="contained" disabled={!agreed || !signatureName.trim()} onClick={acceptNda}>Accept & Sign NDA</Button>
              </Stack>
            </Box>
          )}
          {step === 1 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1, color: HEX_BLUE }}>Global Code of Conduct (Hex 5733-A)</Typography>
              <Paper variant="outlined" sx={{ p: 2, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", bgcolor: "#FAFAFC", mb: 2 }}>{COC_TEXT}</Paper>
              <FormControlLabel control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />} label="I acknowledge the Code of Conduct and the Annexure 1 Statement of Compliance." />
              <Stack direction="row" justifyContent="flex-end" mt={2}>
                <Button variant="contained" disabled={!agreed} onClick={() => ack("coc")}>Acknowledge</Button>
              </Stack>
            </Box>
          )}
          {step === 2 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1, color: HEX_BLUE }}>Acceptable Usage Policy (Hex 2764)</Typography>
              <Paper variant="outlined" sx={{ p: 2, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", bgcolor: "#FAFAFC", mb: 2 }}>{AUP_TEXT}</Paper>
              <FormControlLabel control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />} label="I have understood the Acceptable Usage and User Security Responsibilities and agree to abide by them." />
              <Stack direction="row" justifyContent="flex-end" mt={2}>
                <Button variant="contained" disabled={!agreed} onClick={() => ack("aup")}>Acknowledge</Button>
              </Stack>
            </Box>
          )}
          {step === 3 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1, color: HEX_BLUE }}>Privacy Notice (Hex 5552-A)</Typography>
              <Paper variant="outlined" sx={{ p: 2, maxHeight: 360, overflow: "auto", whiteSpace: "pre-wrap", bgcolor: "#FAFAFC", mb: 2 }}>{PRIVACY_TEXT}</Paper>
              <FormControlLabel control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />} label="I have read and consent to the Privacy Notice and processing of my personal information as described." />
              <Stack direction="row" justifyContent="flex-end" mt={2}>
                <Button variant="contained" disabled={!agreed} onClick={() => ack("privacy")}>Consent & Complete</Button>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
