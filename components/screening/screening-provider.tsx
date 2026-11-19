"use client";

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { childProfiles as initialChildren } from "@/lib/mock-data/children";
import { screeningReviews as initialReviews } from "@/lib/mock-data/screening-reviews";
import { screeningRecords as initialScreenings } from "@/lib/mock-data/screenings";
import { canViewScreening } from "@/lib/utils/screening";
import type { DemoUser } from "@/types/user";
import type {
  ChildProfile,
  NewScreeningReview,
  NewChildProfile,
  NewScreeningRecord,
  ScreeningRecord,
  ScreeningRecordUpdate,
  ScreeningReview,
} from "@/types/screening";

type ScreeningContextValue = {
  getChildren: () => ChildProfile[];
  getScreenings: () => ScreeningRecord[];
  getScreeningById: (id: string) => ScreeningRecord | undefined;
  getChildById: (id: string) => ChildProfile | undefined;
  getLastDeletedScreeningId: () => string | null;
  addChild: (child: NewChildProfile) => ChildProfile;
  addScreening: (screening: NewScreeningRecord) => ScreeningRecord;
  updateScreening: (
    id: string,
    updates: ScreeningRecordUpdate,
  ) => ScreeningRecord;
  deleteScreening: (id: string) => void;
  getScreeningsByStudent: (studentId: string) => ScreeningRecord[];
  getScreeningsByChild: (childId: string) => ScreeningRecord[];
  getReviewsByScreening: (screeningId: string) => ScreeningReview[];
  saveReview: (
    review: NewScreeningReview,
    reviewer: DemoUser,
  ) => ScreeningReview;
};

const ScreeningContext = createContext<ScreeningContextValue | null>(null);

function getLocalDate(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isValidDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return (
    !Number.isNaN(date.getTime()) &&
    getLocalDate(date) === value
  );
}

function validateChild(child: NewChildProfile, children: ChildProfile[]) {
  if (!child.name.trim() || !child.code.trim()) {
    throw new Error("Nama/inisial dan kode anak wajib diisi.");
  }
  if (!isValidDate(child.birthDate) || child.birthDate > getLocalDate(new Date())) {
    throw new Error("Tanggal lahir anak tidak valid.");
  }
  if (children.some(({ code }) => code.toLowerCase() === child.code.toLowerCase())) {
    throw new Error("Kode anak sudah digunakan. Silakan coba lagi.");
  }
}

function validateScreening(
  screening: NewScreeningRecord,
  children: ChildProfile[],
) {
  const child = children.find(({ id }) => id === screening.childId);
  if (!child) {
    throw new Error(`Profil anak "${screening.childId}" tidak ditemukan.`);
  }

  if (!isValidDate(screening.examinationDate)) {
    throw new Error("Tanggal pemeriksaan tidak valid.");
  }
  if (screening.examinationDate < child.birthDate) {
    throw new Error("Tanggal pemeriksaan tidak boleh sebelum tanggal lahir.");
  }
  if (screening.examinationDate > getLocalDate(new Date())) {
    throw new Error("Tanggal pemeriksaan tidak boleh melewati hari ini.");
  }

  if (!Number.isFinite(screening.weight) || screening.weight <= 0) {
    throw new Error("Berat badan harus berupa angka positif dalam satuan kg.");
  }

  if (!Number.isFinite(screening.height) || screening.height <= 0) {
    throw new Error("Tinggi/panjang badan harus berupa angka positif dalam satuan cm.");
  }
}

export function ScreeningProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [childProfiles, setChildProfiles] =
    useState<ChildProfile[]>(initialChildren);
  const childProfilesRef = useRef(childProfiles);
  const [screenings, setScreenings] =
    useState<ScreeningRecord[]>(initialScreenings);
  const [reviews, setReviews] = useState<ScreeningReview[]>(initialReviews);
  const reviewsRef = useRef(reviews);
  const [lastDeletedScreeningId, setLastDeletedScreeningId] = useState<
    string | null
  >(null);

  const value = useMemo<ScreeningContextValue>(
    () => ({
      getChildren: () => childProfiles,
      getScreenings: () => screenings,
      getScreeningById: (id) =>
        screenings.find((screening) => screening.id === id),
      getChildById: (id) => childProfiles.find((child) => child.id === id),
      getLastDeletedScreeningId: () => lastDeletedScreeningId,
      addChild: (newChild) => {
        validateChild(newChild, childProfilesRef.current);
        const child: ChildProfile = {
          ...newChild,
          id: `anak-${crypto.randomUUID()}`,
        };
        const nextChildren = [child, ...childProfilesRef.current];
        childProfilesRef.current = nextChildren;
        setChildProfiles(nextChildren);
        return child;
      },
      getScreeningsByStudent: (studentId) =>
        screenings.filter((screening) => screening.studentId === studentId),
      getScreeningsByChild: (childId) =>
        screenings.filter((screening) => screening.childId === childId),
      getReviewsByScreening: (screeningId) =>
        reviews
          .filter((review) => review.screeningId === screeningId)
          .sort((first, second) =>
            second.updatedAt.localeCompare(first.updatedAt),
          ),
      saveReview: (newReview, reviewer) => {
        if (
          !user ||
          user.role !== "dosen" ||
          reviewer.role !== "dosen" ||
          user.email !== reviewer.email
        ) {
          throw new Error("Hanya dosen yang dapat memberikan review akademik.");
        }
        const screening = screenings.find(
          ({ id }) => id === newReview.screeningId,
        );
        if (!screening) {
          throw new Error("Pemeriksaan untuk review tidak ditemukan.");
        }
        if (!canViewScreening(screening, user)) {
          throw new Error("Pemeriksaan ini berada di luar scope bimbingan Anda.");
        }
        if (!newReview.feedback.trim()) {
          throw new Error("Catatan evaluasi wajib diisi.");
        }

        const now = new Date().toISOString();
        const existing = reviewsRef.current.find(
          (review) =>
            review.screeningId === newReview.screeningId &&
            review.lecturerId === reviewer.email,
        );
        const review: ScreeningReview = {
          ...newReview,
          id: existing?.id ?? `review-${crypto.randomUUID()}`,
          lecturerId: reviewer.email,
          lecturerName: reviewer.name,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        const nextReviews = existing
          ? reviewsRef.current.map((item) =>
              item.id === existing.id ? review : item,
            )
          : [review, ...reviewsRef.current];
        reviewsRef.current = nextReviews;
        setReviews(nextReviews);
        setScreenings((current) =>
          current.map((screening) =>
            screening.id === newReview.screeningId
              ? { ...screening, reviewStatus: newReview.status, updatedAt: now }
              : screening,
          ),
        );
        return review;
      },
      addScreening: (newScreening) => {
        validateScreening(newScreening, childProfilesRef.current);
        const now = new Date().toISOString();
        const screening: ScreeningRecord = {
          ...newScreening,
          id: `skrining-${crypto.randomUUID()}`,
          createdAt: now,
          updatedAt: now,
        };
        setScreenings((current) => [screening, ...current]);
        return screening;
      },
      updateScreening: (id, updates) => {
        const existing = screenings.find((screening) => screening.id === id);
        if (!existing) {
          throw new Error(`Pemeriksaan "${id}" tidak ditemukan.`);
        }
        if (
          !user ||
          (user.role !== "admin" && user.role !== "dosen") ||
          !canViewScreening(existing, user)
        ) {
          throw new Error(
            "Anda tidak memiliki akses untuk mengubah pemeriksaan ini.",
          );
        }

        const updatedScreening: ScreeningRecord = {
          ...existing,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        validateScreening(updatedScreening, childProfilesRef.current);
        setScreenings((current) =>
          current.map((screening) =>
            screening.id === id ? updatedScreening : screening,
          ),
        );
        return updatedScreening;
      },
      deleteScreening: (id) => {
        const screening = screenings.find(({ id: screeningId }) => screeningId === id);
        if (!screening) {
          throw new Error(`Pemeriksaan "${id}" tidak ditemukan.`);
        }
        if (
          !user ||
          (user.role !== "admin" && user.role !== "dosen") ||
          !canViewScreening(screening, user)
        ) {
          throw new Error(
            "Anda tidak memiliki akses untuk menghapus pemeriksaan ini.",
          );
        }
        setScreenings((current) =>
          current.filter((screening) => screening.id !== id),
        );
        setLastDeletedScreeningId(id);
      },
    }),
    [childProfiles, lastDeletedScreeningId, reviews, screenings, user],
  );

  return (
    <ScreeningContext.Provider value={value}>
      {children}
    </ScreeningContext.Provider>
  );
}

export function useScreening() {
  const context = useContext(ScreeningContext);
  if (!context) {
    throw new Error(
      "useScreening harus digunakan di dalam ScreeningProvider.",
    );
  }

  return context;
}
