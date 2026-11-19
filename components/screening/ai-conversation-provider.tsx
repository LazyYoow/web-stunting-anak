"use client";

import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useScreening } from "@/components/screening/screening-provider";
import { canViewScreening } from "@/lib/utils/screening";
import type {
  AIConversation,
  AIConversationOwnerRole,
  AIConversationSession,
} from "@/types/ai-conversation";
import type { AIMessage } from "@/types/ai-message";
import type { UserRole } from "@/types/user";

export type AIConversationViewer = {
  id: string;
  role: UserRole;
};

type CreateConversationInput = {
  screeningId: string;
  childId: string;
  ownerId: string;
  ownerRole: AIConversationOwnerRole;
  contextSummary: string;
};

type AddMessageInput = {
  conversationId: string;
  screeningId: string;
  viewer: AIConversationViewer;
  role: AIMessage["role"];
  content: string;
};

type AIConversationContextValue = {
  getConversationsForScreening: (
    screeningId: string,
    viewer: AIConversationViewer,
  ) => AIConversation[];
  getConversationSession: (
    conversationId: string,
    screeningId: string,
    viewer: AIConversationViewer,
  ) => AIConversationSession | undefined;
  createConversation: (input: CreateConversationInput) => AIConversation;
  addMessage: (input: AddMessageInput) => AIMessage;
};

const AIConversationContext =
  createContext<AIConversationContextValue | null>(null);

function canViewSession(
  session: AIConversationSession,
  screeningId: string,
  viewer: AIConversationViewer,
) {
  if (session.conversation.screeningId !== screeningId) {
    return false;
  }

  if (
    session.conversation.ownerId === viewer.id &&
    session.conversation.ownerRole === viewer.role
  ) {
    return true;
  }

  return (
    viewer.role === "admin" ||
    viewer.role === "dosen" &&
    session.conversation.ownerRole === "mahasiswa"
  );
}

function createConversationTitle(content: string) {
  const title = content.trim().replace(/\s+/g, " ");
  return title.length > 52 ? `${title.slice(0, 49).trimEnd()}...` : title;
}

export function AIConversationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();
  const { getScreeningById } = useScreening();
  const [sessions, setSessions] = useState<AIConversationSession[]>([]);
  const sessionsRef = useRef(sessions);
  const canAccessScreening = useCallback(
    (screeningId: string, viewer: AIConversationViewer) => {
      const screening = getScreeningById(screeningId);
      return Boolean(
        user &&
          user.email === viewer.id &&
          user.role === viewer.role &&
          screening &&
          canViewScreening(screening, user),
      );
    },
    [getScreeningById, user],
  );
  const value = useMemo<AIConversationContextValue>(
    () => ({
      getConversationsForScreening: (screeningId, viewer) => {
        if (!canAccessScreening(screeningId, viewer)) return [];

        return sessions
          .filter((session) => canViewSession(session, screeningId, viewer))
          .map(({ conversation }) => conversation)
          .sort((first, second) =>
            second.updatedAt.localeCompare(first.updatedAt),
          );
      },
      getConversationSession: (conversationId, screeningId, viewer) => {
        if (!canAccessScreening(screeningId, viewer)) return undefined;

        return sessions.find(
          (session) =>
            session.conversation.id === conversationId &&
            canViewSession(session, screeningId, viewer),
        );
      },
      createConversation: ({
        screeningId,
        childId,
        ownerId,
        ownerRole,
        contextSummary,
      }) => {
        if (
          !user ||
          user.role !== "mahasiswa" ||
          ownerRole !== "mahasiswa" ||
          user.email !== ownerId ||
          user.role !== ownerRole
        ) {
          throw new Error("Hanya mahasiswa pemilik pemeriksaan yang dapat membuat percakapan.");
        }
        if (
          !screeningId ||
          !childId ||
          !ownerId ||
          !contextSummary.trim()
        ) {
          throw new Error("Konteks pemeriksaan untuk percakapan belum lengkap.");
        }
        const screening = getScreeningById(screeningId);
        if (
          !screening ||
          screening.childId !== childId ||
          !canViewScreening(screening, user)
        ) {
          throw new Error("Pemeriksaan tidak dapat diakses untuk membuat percakapan.");
        }

        const now = new Date().toISOString();
        const id = `ai-conversation-${crypto.randomUUID()}`;
        const session: AIConversationSession = {
          conversation: {
            id,
            screeningId,
            ownerId,
            ownerRole,
            title: "Percakapan baru",
            createdAt: now,
            updatedAt: now,
          },
          context: {
            conversationId: id,
            screeningId,
            childId,
            summary: contextSummary,
            lastUpdatedAt: now,
          },
          messages: [],
        };
        const nextSessions = [session, ...sessionsRef.current];
        sessionsRef.current = nextSessions;
        setSessions(nextSessions);
        return session.conversation;
      },
      addMessage: ({
        conversationId,
        screeningId,
        viewer,
        role,
        content,
      }) => {
        if (!user || user.email !== viewer.id || user.role !== viewer.role) {
          throw new Error("Sesi pengguna tidak memiliki akses ke percakapan ini.");
        }
        if (!canAccessScreening(screeningId, viewer)) {
          throw new Error("Pemeriksaan ini berada di luar scope akses Anda.");
        }
        const normalizedContent = content.trim();
        if (!normalizedContent) {
          throw new Error("Pesan tidak boleh kosong.");
        }

        const currentSession = sessionsRef.current.find(
          (session) =>
            session.conversation.id === conversationId &&
            canViewSession(session, screeningId, viewer),
        );
        if (
          !currentSession ||
          currentSession.conversation.ownerId !== viewer.id ||
          currentSession.conversation.ownerRole !== viewer.role
        ) {
          throw new Error("Percakapan tidak dapat diakses untuk mengirim pesan.");
        }

        const message: AIMessage = {
          id: `ai-message-${crypto.randomUUID()}`,
          conversationId,
          role,
          content: normalizedContent,
          createdAt: new Date().toISOString(),
        };
        const now = message.createdAt;
        const isFirstUserMessage =
          role === "user" &&
          !currentSession.messages.some(
            (existingMessage) => existingMessage.role === "user",
          );
        const updatedSession: AIConversationSession = {
          ...currentSession,
          conversation: {
            ...currentSession.conversation,
            title: isFirstUserMessage
              ? createConversationTitle(normalizedContent)
              : currentSession.conversation.title,
            updatedAt: now,
          },
          context: {
            ...currentSession.context,
            lastUpdatedAt: now,
          },
          messages: [...currentSession.messages, message],
        };
        const nextSessions = sessionsRef.current.map((session) =>
          session.conversation.id === conversationId
            ? updatedSession
            : session,
        );
        sessionsRef.current = nextSessions;
        setSessions(nextSessions);
        return message;
      },
    }),
    [canAccessScreening, getScreeningById, sessions, user],
  );

  return (
    <AIConversationContext.Provider value={value}>
      {children}
    </AIConversationContext.Provider>
  );
}

export function useAIConversations() {
  const context = useContext(AIConversationContext);
  if (!context) {
    throw new Error(
      "useAIConversations harus digunakan di dalam AIConversationProvider.",
    );
  }

  return context;
}
