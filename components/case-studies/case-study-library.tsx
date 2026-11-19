"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CaseStudyFormModal } from "@/components/case-studies/case-study-form-modal";
import {
  useCaseStudies,
  type CaseStudyFormValues,
} from "@/components/case-studies/case-studies-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  caseStudyCategories as defaultCategories,
  type CaseStudy,
} from "@/lib/mock-data/case-studies";

const PAGE_SIZE = 6;

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CaseStudyLibrary() {
  const { user } = useAuth();
  const { caseStudies, addCaseStudy, updateCaseStudy, deleteCaseStudy } =
    useCaseStudies();
  const canManage = user?.role === "admin" || user?.role === "dosen";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<CaseStudy | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CaseStudy | null>(null);
  const [notice, setNotice] = useState("");
  const categories = useMemo(
    () => [...new Set([...defaultCategories, ...caseStudies.map((item) => item.category)])].sort(),
    [caseStudies],
  );

  const filteredStudies = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return caseStudies.filter((study) => {
      const matchesSearch =
        !query ||
        [study.title, study.description, study.category, study.author]
          .join(" ")
          .toLocaleLowerCase("id-ID")
          .includes(query);
      return (
        matchesSearch &&
        (!category || study.category === category) &&
        (!difficulty || study.difficulty === difficulty)
      );
    });
  }, [caseStudies, category, difficulty, search]);
  const pageCount = Math.max(1, Math.ceil(filteredStudies.length / PAGE_SIZE));
  const visibleStudies = filteredStudies.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const totalCategories = new Set(caseStudies.map(({ category }) => category)).size;

  function changeFilters(
    change: () => void,
  ) {
    change();
    setPage(1);
  }

  function saveStudy(values: CaseStudyFormValues) {
    if (editing) {
      updateCaseStudy(editing.id, values);
      setNotice("Studi kasus berhasil diperbarui untuk sesi ini.");
    } else {
      addCaseStudy(values);
      setNotice("Studi kasus berhasil ditambahkan untuk sesi ini.");
      setPage(1);
    }
    setEditing(null);
    setIsFormOpen(false);
  }

  function openCreateForm() {
    setEditing(null);
    setIsFormOpen(true);
    setNotice("");
  }

  function openEditForm(study: CaseStudy) {
    setEditing(study);
    setIsFormOpen(true);
    setNotice("");
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    deleteCaseStudy(pendingDelete.id);
    setPendingDelete(null);
    setPage(1);
    setNotice("Studi kasus berhasil dihapus untuk sesi ini.");
  }

  return (
    <div className="space-y-7">
      <PageHeader
        action={
          canManage ? (
            <Button onClick={openCreateForm}>
              <Plus aria-hidden="true" className="size-4" />
              Tambah studi kasus
            </Button>
          ) : undefined
        }
        description="Pelajari situasi fiktif, latih penalaran, dan susun rekomendasi berbasis konteks."
        eyebrow="Pembelajaran interaktif"
        title="Case Based Learning"
      />

      <section
        aria-label="Ringkasan studi kasus"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <StatCard
          description="Tersedia untuk dipelajari"
          icon={BookOpen}
          label="Total studi kasus"
          value={caseStudies.length}
        />
        <StatCard
          description="Topik yang dapat dijelajahi"
          icon={SlidersHorizontal}
          label="Kategori"
          tone="secondary"
          value={totalCategories}
        />
        <StatCard
          description="Untuk mahasiswa dan pengajar"
          icon={UsersRound}
          label="Akses pembelajaran"
          tone="tertiary"
          value="Terbuka"
        />
      </section>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Search aria-hidden="true" className="size-5 text-primary" />
          <h2 className="font-heading text-base font-semibold text-foreground">
            Temukan studi kasus
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_200px]">
          <Input
            aria-label="Cari studi kasus"
            onChange={(event) => {
              const value = event.currentTarget.value;
              changeFilters(() => setSearch(value));
            }}
            placeholder="Cari judul, deskripsi, kategori, atau dosen..."
            value={search}
          />
          <label className="sr-only" htmlFor="case-study-category">
            Filter kategori
          </label>
          <select
            className="min-h-11 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            id="case-study-category"
            onChange={(event) => {
              const value = event.currentTarget.value;
              changeFilters(() => setCategory(value));
            }}
            value={category}
          >
            <option value="">Semua kategori</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="case-study-difficulty">
            Filter tingkat kesulitan
          </label>
          <select
            className="min-h-11 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            id="case-study-difficulty"
            onChange={(event) => {
              const value = event.currentTarget.value;
              changeFilters(() => setDifficulty(value));
            }}
            value={difficulty}
          >
            <option value="">Semua tingkat</option>
            <option value="Pemula">Pemula</option>
            <option value="Menengah">Menengah</option>
            <option value="Lanjutan">Lanjutan</option>
          </select>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Menampilkan {filteredStudies.length} dari {caseStudies.length} studi kasus
        </p>
      </Card>

      {notice ? (
        <p
          className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800"
          role="status"
        >
          {notice}
        </p>
      ) : null}

      {visibleStudies.length ? (
        <section
          aria-label="Daftar studi kasus"
          className="grid gap-4 lg:grid-cols-2"
        >
          {visibleStudies.map((study) => (
            <Card
              className="flex h-full flex-col transition-shadow hover:shadow-lg"
              key={study.id}
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">{study.category}</Badge>
                <Badge
                  tone={
                    study.difficulty === "Pemula"
                      ? "success"
                      : study.difficulty === "Menengah"
                        ? "secondary"
                        : "neutral"
                  }
                >
                  {study.difficulty}
                </Badge>
              </div>
              <h2 className="mt-4 font-heading text-lg font-bold text-foreground">
                <Link
                  className="transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  href={`/case-studies/${study.slug}`}
                >
                  {study.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                {study.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span>{study.author}</span>
                <span>{formatDate(study.publishedAt)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock3 aria-hidden="true" className="size-3.5" />
                  {study.estimatedDuration} menit
                </span>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <Link
                  className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-primary hover:text-teal-800"
                  href={`/case-studies/${study.slug}`}
                >
                  Lihat studi kasus
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                {canManage ? (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => openEditForm(study)}
                      size="sm"
                      variant="outline"
                    >
                      Edit
                    </Button>
                    <Button
                      aria-label={`Hapus ${study.title}`}
                      onClick={() => setPendingDelete(study)}
                      size="sm"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="size-4 text-rose-700" />
                    </Button>
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
        </section>
      ) : (
        <Card className="border-dashed py-12 text-center shadow-none">
          <Search aria-hidden="true" className="mx-auto size-8 text-neutral" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
            Studi kasus tidak ditemukan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ubah kata kunci atau filter untuk melihat hasil lainnya.
          </p>
          <Button
            className="mt-4"
            onClick={() => {
              setSearch("");
              setCategory("");
              setDifficulty("");
              setPage(1);
            }}
            variant="outline"
          >
            Hapus filter
          </Button>
        </Card>
      )}

      {filteredStudies.length > PAGE_SIZE ? (
        <nav
          aria-label="Pagination studi kasus"
          className="flex items-center justify-center gap-3"
        >
          <Button
            aria-label="Halaman sebelumnya"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            variant="outline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Sebelumnya
          </Button>
          <span className="text-sm text-muted-foreground">
            Halaman {page} dari {pageCount}
          </span>
          <Button
            disabled={page === pageCount}
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            variant="outline"
          >
            Berikutnya
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </nav>
      ) : null}

      <CaseStudyFormModal
        initialCaseStudy={editing ?? undefined}
        onClose={() => {
          setIsFormOpen(false);
          setEditing(null);
        }}
        onSave={saveStudy}
        open={isFormOpen}
        suggestedAuthor={user?.name ?? ""}
      />

      <Modal
        description="Perubahan tersimpan sementara di browser selama sesi ini."
        onClose={() => setPendingDelete(null)}
        open={Boolean(pendingDelete)}
        title="Hapus studi kasus?"
      >
        {pendingDelete ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">
              “{pendingDelete.title}” akan dihapus dari daftar selama sesi ini.
              Jawaban lokal untuk kasus tersebut juga akan dihapus.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button onClick={() => setPendingDelete(null)} variant="outline">
                Batal
              </Button>
              <Button
                className="bg-rose-700 text-white hover:bg-rose-800"
                onClick={confirmDelete}
              >
                Hapus studi kasus
              </Button>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
