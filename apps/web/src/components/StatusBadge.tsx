"use client";

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  RECEIVED: { label: "Received", cls: "badge badge-received" },
  AI_VALIDATION: { label: "AI Validation", cls: "badge badge-ai_validation" },
  PROOFING: { label: "Proofing", cls: "badge badge-proofing" },
  AWAITING_APPROVAL: { label: "Awaiting Approval", cls: "badge badge-awaiting_approval" },
  PRODUCTION: { label: "Production", cls: "badge badge-production" },
  FINISHING: { label: "Finishing", cls: "badge badge-finishing" },
  PACKAGING: { label: "Packaging", cls: "badge badge-packaging" },
  SHIPMENT: { label: "Shipment", cls: "badge badge-shipment" },
  DELIVERED: { label: "Delivered", cls: "badge badge-delivered" },

  // Shipment statuses
  PRINTING: { label: "Printing", cls: "badge badge-production" },
  CARRIER_PICKUP: { label: "Carrier Pickup", cls: "badge badge-proofing" },
  IN_TRANSIT: { label: "In Transit", cls: "badge badge-shipment" },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", cls: "badge badge-awaiting_approval" },
  EXCEPTION: { label: "Exception", cls: "badge" + " bg-danger/10 text-danger" },

  // Approval statuses
  PENDING: { label: "Pending", cls: "badge badge-awaiting_approval" },
  APPROVED: { label: "Approved", cls: "badge badge-delivered" },
  REJECTED: { label: "Rejected", cls: "badge bg-danger/10 text-danger" },
  ESCALATED: { label: "Escalated", cls: "badge badge-ai_validation" },

  // Vendor statuses
  ACTIVE: { label: "Active", cls: "badge badge-delivered" },
  INACTIVE: { label: "Inactive", cls: "badge badge-received" },
  PENDING_REVIEW: { label: "Pending Review", cls: "badge badge-awaiting_approval" },

  // Product kinds
  PRINT_ON_DEMAND: { label: "Print On Demand", cls: "badge badge-production" },
  INVENTORY_PULL: { label: "Inventory Pull", cls: "badge badge-proofing" },
  CUSTOM_OUTSOURCING: { label: "Outsourcing", cls: "badge badge-ai_validation" },
  HYBRID: { label: "Hybrid", cls: "badge badge-awaiting_approval" },
};

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { label: status.replace(/_/g, " "), cls: "badge badge-received" };
  return <span className={`${config.cls} ${className}`}>{config.label}</span>;
}
