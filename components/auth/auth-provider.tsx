"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { authenticateDemoUser, isDemoLoginEnabled } from "@/lib/mock-data/demo-auth";
import { normalizeDemoUser } from "@/lib/mock-data/users";
import type { DemoUser } from "@/types/user";

const AUTH_STORAGE_KEY = "stuntedu:demo-user";

type AuthSnapshot = {
  isLoading: boolean;
  user: DemoUser | null;
};

type AuthContextValue = {
  isLoading: AuthSnapshot["isLoading"];
  login: (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => DemoUser | null;
  logout: () => void;
  user: DemoUser | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const serverSnapshot: AuthSnapshot = { isLoading: true, user: null };
const subscribers = new Set<() => void>();
let clientSnapshot: AuthSnapshot | null = null;

function readStoredUser(storage: Storage): DemoUser | null {
  const storedValue = storage.getItem(AUTH_STORAGE_KEY);
  if (!storedValue) {
    return null;
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    console.error("Sesi demo rusak dan tidak dapat digunakan.", error);
    return null;
  }

  const user = normalizeDemoUser(parsedValue);
  if (!user) {
    console.error("Identitas sesi demo tidak valid.");
    return null;
  }

  return user;
}

function readClientSnapshot(): AuthSnapshot {
  if (!isDemoLoginEnabled()) {
    return { isLoading: false, user: null };
  }

  return {
    isLoading: false,
    user:
      readStoredUser(sessionStorage) ??
      readStoredUser(localStorage),
  };
}

function getSnapshot() {
  if (typeof window === "undefined") {
    return serverSnapshot;
  }

  if (!clientSnapshot) {
    clientSnapshot = readClientSnapshot();
  }

  return clientSnapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

function notifySubscribers() {
  subscribers.forEach((subscriber) => subscriber());
}

function handleStorageChange(event: StorageEvent) {
  if (event.key === AUTH_STORAGE_KEY || event.key === null) {
    clientSnapshot = readClientSnapshot();
    notifySubscribers();
  }
}

function subscribe(subscriber: () => void) {
  subscribers.add(subscriber);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    subscribers.delete(subscriber);
    window.removeEventListener("storage", handleStorageChange);
  };
}

function publishUser(user: DemoUser | null) {
  clientSnapshot = { isLoading: false, user };
  notifySubscribers();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  function login(
    email: string,
    password: string,
    rememberMe: boolean,
  ): DemoUser | null {
    if (!isDemoLoginEnabled()) {
      return null;
    }

    const authenticatedUser = authenticateDemoUser(email, password);
    if (!authenticatedUser) {
      return null;
    }

    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authenticatedUser));
    publishUser(authenticatedUser);

    return authenticatedUser;
  }

  function logout() {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    publishUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ isLoading: snapshot.isLoading, login, logout, user: snapshot.user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
