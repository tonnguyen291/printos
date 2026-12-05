import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { OrderPipelineStatus } from "@prisma/client";

export type PreflightIssue = {
  severity: "error" | "warning" | "info";
  code: string;
  message: string;
  autoFixAvailable?: boolean;
};

@Injectable()
export class AiService {
  constructor(private readonly prisma: PrismaService) {}

  analyzeFile(filename: string, mimeType: string): {
    passed: boolean;
    issues: PreflightIssue[];
    autoFixAvailable: string[];
    score: number;
  } {
    const issues: PreflightIssue[] = [];
    const autoFix: string[] = [];

    // Simulated rule-based preflight — replace with vision API calls
    if (filename.toLowerCase().includes("rgb") || mimeType === "image/jpeg") {
      issues.push({
        severity: "warning",
        code: "COLOR_SPACE",
        message: "RGB color space detected — recommend CMYK conversion for coated stock.",
        autoFixAvailable: true,
      });
      autoFix.push("color_correction");
    }

    if (filename.toLowerCase().includes("low") || filename.toLowerCase().includes("web")) {
      issues.push({
        severity: "error",
        code: "DPI_LOW",
        message: "Image resolution appears below 300 DPI — will print soft on litho stock.",
        autoFixAvailable: true,
      });
      autoFix.push("upscale");
    }

    if (!filename.toLowerCase().includes("bleed")) {
      issues.push({
        severity: "warning",
        code: "NO_BLEED",
        message: "No bleed detected — add 3mm bleed to prevent white edges after cutting.",
        autoFixAvailable: false,
      });
    }

    if (filename.toLowerCase().includes("font")) {
      issues.push({
        severity: "info",
        code: "FONTS_EMBEDDED",
        message: "All fonts appear embedded. ✓",
        autoFixAvailable: false,
      });
    }

    const errorCount = issues.filter((i) => i.severity === "error").length;
    const warnCount = issues.filter((i) => i.severity === "warning").length;
    const score = Math.max(0, 100 - errorCount * 30 - warnCount * 10);

    return { passed: errorCount === 0, issues, autoFixAvailable: autoFix, score };
  }

  async insights(organizationId: string) {
    const [delayedOrders, lowStockItems, pendingApprovals] = await Promise.all([
      this.prisma.order.findMany({
        where: {
          organizationId,
          status: { in: [OrderPipelineStatus.PRODUCTION, OrderPipelineStatus.FINISHING] },
          updatedAt: { lt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        },
        select: { id: true, poNumber: true, status: true, updatedAt: true },
        take: 5,
      }),
      this.prisma.inventoryItem.findMany({
        where: { warehouse: { organizationId } },
        select: { sku: true, productName: true, quantity: true, reserved: true, reorderAt: true },
      }),
      this.prisma.approvalWorkflow.count({ where: { organizationId, status: "PENDING" } }),
    ]);

    const lowStock = lowStockItems.filter((i) => i.quantity - i.reserved <= i.reorderAt);

    return {
      predictions: [
        ...(delayedOrders.length > 0
          ? delayedOrders.map((o) => ({
              type: "DELAY_RISK",
              severity: "high",
              title: `Order ${o.poNumber ?? o.id.slice(0, 8)} delay risk`,
              message: `Stuck in ${o.status.replace(/_/g, " ")} for 2+ days. Consider escalating or rerouting to alternate facility.`,
              action: "Reassign operator",
            }))
          : []),
        ...(lowStock.length > 0
          ? lowStock.slice(0, 3).map((i) => ({
              type: "REORDER",
              severity: "medium",
              title: `Reorder ${i.productName || i.sku}`,
              message: `Stock at ${i.quantity - i.reserved} units — below reorder threshold of ${i.reorderAt}. Demand may spike in 5–7 days.`,
              action: "Create PO",
            }))
          : []),
        ...(pendingApprovals > 3
          ? [
              {
                type: "APPROVAL_BOTTLENECK",
                severity: "medium",
                title: "Approval queue backed up",
                message: `${pendingApprovals} workflows pending. Customer satisfaction risk if not cleared within 24h.`,
                action: "View approvals",
              },
            ]
          : []),
      ],
      copilotReady: true,
    };
  }

  csrAssist(orderSummary: string) {
    // Simulated CSR assistant — replace with LLM call
    return {
      summary: `Customer order involves ${orderSummary}. Status indicates active production.`,
      draftReply: `Thank you for reaching out. Your order is currently in production and on track for your estimated delivery window. We'll send a tracking notification once it ships. Please let us know if you need anything else!`,
      suggestedActions: [
        "Upgrade shipping to expedited",
        "Send proof for approval",
        "Escalate to production supervisor",
      ],
      missingInfo: [],
    };
  }
}
