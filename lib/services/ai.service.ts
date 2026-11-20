import "server-only";

import type {
  AIRepository,
  ChildRepository,
  LecturerStudentAssignmentRepository,
  PageRequest,
  ScreeningRepository,
  UserRepository,
} from "@/lib/repositories/contracts";
import type { DatabaseAIConversation, DatabaseChild } from "@/types/database";
import type { AIConversationOwnerRole } from "@/types/ai-conversation";
import { AccessControl } from "./access-control";
import {
  ConflictError,
  ForbiddenError,
  mapDatabaseConflict,
  NotFoundError,
} from "./errors";
import { normalizePage, requireText, requireUuid } from "./validation";

export class AIService {
  private readonly access: AccessControl;

  constructor(
    private readonly ai: AIRepository,
    private readonly screenings: ScreeningRepository,
    private readonly children: ChildRepository,
    users: UserRepository,
    assignments: LecturerStudentAssignmentRepository,
  ) {
    this.access = new AccessControl(users, assignments, screenings);
  }

  async listMyConversations(actorId: string, page?: Partial<PageRequest>) {
    const actor = await this.access.requireActor(actorId);
    return this.ai.listConversationsByOwner(actor.id, normalizePage(page));
  }

  async listByScreening(
    actorId: string,
    screeningId: string,
    page?: Partial<PageRequest>,
  ) {
    const actor = await this.access.requireActor(actorId);
    await this.access.requireScreeningAccess(actor, screeningId);
    return this.ai.listConversationsByScreening(
      requireUuid(screeningId, "screeningId"),
      normalizePage(page),
    );
  }

  async getConversation(actorId: string, conversationId: string) {
    const actor = await this.access.requireActor(actorId);
    const conversation = await this.findConversation(conversationId);
    await this.assertConversationReadAccess(actor, conversation);
    return conversation;
  }

  async listMessages(
    actorId: string,
    conversationId: string,
    page?: Partial<PageRequest>,
  ) {
    const actor = await this.access.requireActor(actorId);
    const conversation = await this.findConversation(conversationId);
    await this.assertConversationReadAccess(actor, conversation);
    return this.ai.listMessages(conversation.id, normalizePage(page));
  }

  async startConversation(
    actorId: string,
    screeningId: string,
    input: { title?: string },
  ) {
    const actor = await this.access.requireActor(actorId);
    if (actor.role !== "mahasiswa" && actor.role !== "dosen") {
      throw new ForbiddenError(
        "Hanya mahasiswa atau dosen yang dapat membuat percakapan skrining.",
      );
    }

    const { screening } = await this.access.requireScreeningAccess(
      actor,
      screeningId,
    );
    const child = await this.children.findById(screening.childId);
    if (!child) {
      throw new NotFoundError("Anak pada skrining tidak ditemukan.");
    }

    const title =
      input.title === undefined
        ? "Percakapan skrining"
        : requireText(input.title, "title", 191);
    const ownerRole: AIConversationOwnerRole = actor.role;
    const contextSummary = buildContextSummary(screening, child);

    try {
      return await this.ai.createConversation({
        screeningId: screening.id,
        ownerId: actor.id,
        ownerRole,
        title,
        contextSummary,
      });
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async addUserMessage(
    actorId: string,
    conversationId: string,
    content: string,
  ) {
    const actor = await this.access.requireActor(actorId);
    const conversation = await this.findConversation(conversationId);
    await this.access.requireScreeningAccess(actor, conversation.screeningId);
    if (
      actor.id !== conversation.ownerId ||
      actor.role !== conversation.ownerRole
    ) {
      throw new ForbiddenError("Hanya pemilik percakapan yang dapat mengirim pesan.");
    }

    const normalizedContent = requireText(content, "content", 20000);
    try {
      return await this.ai.createMessage({
        conversationId: conversation.id,
        role: "user",
        content: normalizedContent,
      });
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  async deleteConversation(
    actorId: string,
    conversationId: string,
    options: { confirmMessageDeletion: boolean },
  ) {
    const actor = await this.access.requireActor(actorId);
    if (options.confirmMessageDeletion !== true) {
      throw new ConflictError(
        "Penghapusan percakapan juga menghapus seluruh pesannya; konfirmasi eksplisit diperlukan.",
      );
    }

    const conversation = await this.findConversation(conversationId);
    await this.access.requireScreeningAccess(actor, conversation.screeningId);
    if (actor.role !== "admin" && actor.id !== conversation.ownerId) {
      throw new ForbiddenError();
    }

    try {
      if (!(await this.ai.deleteConversation(conversation.id))) {
        throw new NotFoundError("Percakapan tidak ditemukan.");
      }
    } catch (error) {
      mapDatabaseConflict(error);
    }
  }

  private async findConversation(conversationId: string) {
    const id = requireUuid(conversationId, "conversationId");
    const conversation = await this.ai.findConversationById(id);
    if (!conversation) {
      throw new NotFoundError("Percakapan tidak ditemukan.");
    }

    return conversation;
  }

  private async assertConversationReadAccess(
    actor: Awaited<ReturnType<AccessControl["requireActor"]>>,
    conversation: DatabaseAIConversation,
  ) {
    await this.access.requireScreeningAccess(actor, conversation.screeningId);
    if (actor.role === "mahasiswa" && actor.id !== conversation.ownerId) {
      throw new ForbiddenError();
    }
  }
}

function buildContextSummary(
  screening: {
    examinationDate: string;
    weight: number;
    height: number;
    measurementMethod: string;
  },
  child: Pick<DatabaseChild, "childCode">,
): string {
  return [
    `Kode anak: ${child.childCode}`,
    `Tanggal pemeriksaan: ${screening.examinationDate}`,
    `Berat: ${screening.weight} kg`,
    `Tinggi: ${screening.height} cm`,
    `Metode pengukuran: ${screening.measurementMethod}`,
  ].join("; ");
}
