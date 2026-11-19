import type { UserRole } from "@/types/user";
import type { AIMessage } from "@/types/ai-message";

export type AIConversationOwnerRole = Extract<UserRole, "mahasiswa" | "dosen">;

export interface AIConversation {
  id: string;
  screeningId: string;
  ownerId: string;
  ownerRole: AIConversationOwnerRole;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIConversationContext {
  conversationId: string;
  screeningId: string;
  childId: string;
  summary: string;
  lastUpdatedAt: string;
}

export interface AIConversationSession {
  conversation: AIConversation;
  context: AIConversationContext;
  messages: AIMessage[];
}
