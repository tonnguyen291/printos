import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ApprovalsService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.approvalWorkflow.findMany({
      where: { organizationId },
      include: { steps: { include: { approver: { select: { name: true, email: true } } } }, order: { select: { poNumber: true } } },
      orderBy: { updatedAt: "desc" },
    });
  }

  pending(organizationId: string) {
    return this.prisma.approvalWorkflow.findMany({
      where: { organizationId, status: "PENDING" },
      include: { steps: { include: { approver: { select: { name: true, email: true } } } }, order: { select: { poNumber: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  async approve(organizationId: string, workflowId: string, userId: string, comment?: string) {
    const workflow = await this.prisma.approvalWorkflow.findFirst({
      where: { id: workflowId, organizationId },
      include: { steps: { orderBy: { stepIndex: "asc" } } },
    });
    if (!workflow) throw new NotFoundException("Approval workflow not found");

    const currentStep = workflow.steps[workflow.currentStep];
    if (!currentStep) throw new NotFoundException("No active step found");

    return this.prisma.$transaction(async (tx) => {
      await tx.approvalStep.update({
        where: { id: currentStep.id },
        data: { status: "APPROVED", action: "APPROVED", approverId: userId, comment, actedAt: new Date() },
      });

      const nextStep = workflow.currentStep + 1;
      const hasMore = nextStep < workflow.steps.length;

      await tx.approvalWorkflow.update({
        where: { id: workflowId },
        data: {
          currentStep: hasMore ? nextStep : workflow.currentStep,
          status: hasMore ? "PENDING" : "APPROVED",
        },
      });

      return { approved: !hasMore, nextStep: hasMore ? nextStep : null };
    });
  }

  async reject(organizationId: string, workflowId: string, userId: string, comment?: string) {
    const workflow = await this.prisma.approvalWorkflow.findFirst({ where: { id: workflowId, organizationId } });
    if (!workflow) throw new NotFoundException("Approval workflow not found");

    return this.prisma.$transaction(async (tx) => {
      const currentStep = await tx.approvalStep.findFirst({
        where: { workflowId, stepIndex: workflow.currentStep },
      });
      if (currentStep) {
        await tx.approvalStep.update({
          where: { id: currentStep.id },
          data: { status: "REJECTED", action: "REJECTED", approverId: userId, comment, actedAt: new Date() },
        });
      }
      await tx.approvalWorkflow.update({
        where: { id: workflowId },
        data: { status: "REJECTED" },
      });
    });
  }
}
