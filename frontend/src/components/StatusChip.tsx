import { Chip } from "@mui/material";

const STATUS_COLORS: Record<string, "default" | "success" | "warning" | "error" | "info" | "primary" | "secondary"> = {
  DRAFT: "default",
  SUBMITTED: "info",
  AI_PARSED: "info",
  HR_REVIEW: "warning",
  REJECTED: "error",
  JOINING_PENDING: "warning",
  NWID_PENDING: "warning",
  NWID_CREATED: "info",
  ASK_GENE_RAISED: "warning",
  EMAIL_PROVISIONED: "info",
  NDA_PENDING: "warning",
  NDA_SIGNED: "info",
  ACK_PENDING: "warning",
  READY: "primary",
  ACTIVE: "success",
  EXTENSION_REQUESTED: "warning",
  DISCONTINUED: "error",
  COMPLETED: "success",
  CERT_REQUESTED: "warning",
  CERT_ISSUED: "success",
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  AI_PARSED: "AI Parsed",
  HR_REVIEW: "HR Review",
  REJECTED: "Rejected",
  JOINING_PENDING: "Joining Pending",
  NWID_PENDING: "NWID Pending",
  NWID_CREATED: "NWID Created",
  ASK_GENE_RAISED: "Ask Gene Raised",
  EMAIL_PROVISIONED: "Email Provisioned",
  NDA_PENDING: "NDA Pending",
  NDA_SIGNED: "NDA Signed",
  ACK_PENDING: "Acknowledgements",
  READY: "Ready",
  ACTIVE: "Active",
  EXTENSION_REQUESTED: "Extension Req",
  DISCONTINUED: "Discontinued",
  COMPLETED: "Completed",
  CERT_REQUESTED: "Cert Requested",
  CERT_ISSUED: "Cert Issued",
};

export function StatusChip({ status }: { status?: string }) {
  if (!status) return null;
  return (
    <Chip
      size="small"
      label={STATUS_LABEL[status] || status}
      color={STATUS_COLORS[status] || "default"}
      variant={status === "DRAFT" ? "outlined" : "filled"}
      sx={{
        fontWeight: 700,
        letterSpacing: 0.2,
        height: 24,
        "& .MuiChip-label": { px: 1.2 },
      }}
    />
  );
}
