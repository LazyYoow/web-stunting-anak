"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  FolderOpen,
  Plus,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { MaterialFormModal } from "@/components/learning/material-form-modal";
import {
  useMaterials,
  type MaterialFormValues,
} from "@/components/learning/materials-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { useAuth } from "@/components/auth/auth-provider";
import type { LearningMaterial } from "@/lib/mock-data/materials";

const pageSize = 6;
const documentTypes = ["PDF", "Artikel"] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function formatCount(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function MaterialLibrary() {
  const { materials, addMaterial, updateMaterial, deleteMaterial } =
    useMaterials();
  const { user } = useAuth();
  const canManageMaterials = user?.role === "admin" || user?.role === "dosen";
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua kategori");
  const [typeFilter, setTypeFilter] = useState("Semua tipe");
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] =
    useState<LearningMaterial | null>(null);
  const [deletingMaterial, setDeletingMaterial] =
    useState<LearningMaterial | null>(null);

  const categories = useMemo(
    () => [...new Set(materials.map((material) => material.category))].sort(),
    [materials],
  );
  const filteredMaterials = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");

    return materials.filter((material) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          material.title,
          material.description,
          material.author,
          material.category,
        ].some((value) =>
          value.toLocaleLowerCase("id-ID").includes(normalizedSearch),
        );
      const matchesCategory =
        categoryFilter === "Semua kategori" ||
        material.category === categoryFilter;
      const matchesType =
        typeFilter === "Semua tipe" || material.documentType === typeFilter;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [categoryFilter, materials, search, typeFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredMaterials.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedMaterials = filteredMaterials.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const availableDocuments = materials.filter(
    (material) => material.fileUrl,
  ).length;
  const availableCategories = new Set(
    materials.map((material) => material.category),
  ).size;

  function resetPage() {
    setPage(1);
  }

  function openCreateForm() {
    setEditingMaterial(null);
    setIsFormOpen(true);
  }

  function openEditForm(material: LearningMaterial) {
    setEditingMaterial(material);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingMaterial(null);
  }

  function saveMaterial(values: MaterialFormValues) {
    if (editingMaterial) {
      updateMaterial(editingMaterial.id, values);
    } else {
      addMaterial(values);
    }

    resetPage();
    closeForm();
  }

  function confirmDelete() {
    if (!deletingMaterial) {
      return;
    }

    deleteMaterial(deletingMaterial.id);
    setDeletingMaterial(null);
  }

  return (
    <div className="space-y-7">
      <PageHeader
        action={
          canManageMaterials ? (
            <Button onClick={openCreateForm} size="lg">
              <Plus aria-hidden="true" className="size-4" />
              Tambah materi
            </Button>
          ) : undefined
        }
        description="Jelajahi materi pembelajaran tentang tumbuh kembang anak dan pencegahan stunting."
        eyebrow="Pusat pembelajaran"
        title="Learning Material"
      />

      <section
        aria-label="Statistik materi"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <StatCard
          description="Seluruh materi dalam pustaka"
          icon={BookOpen}
          label="Total materi"
          tone="primary"
          value={formatCount(materials.length)}
        />
        <StatCard
          description="Dokumen yang bisa dibuka atau diunduh"
          icon={FileText}
          label="Dokumen tersedia"
          tone="secondary"
          value={formatCount(availableDocuments)}
        />
        <StatCard
          description="Topik pembelajaran yang tersedia"
          icon={FolderOpen}
          label="Kategori"
          tone="tertiary"
          value={formatCount(availableCategories)}
        />
      </section>

      <Card>
        <div className="mb-5 flex items-center gap-2">
          <SlidersHorizontal
            aria-hidden="true"
            className="size-4 text-primary"
          />
          <h2 className="font-heading text-base font-semibold text-foreground">
            Temukan materi
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(12rem,1fr)_minmax(10rem,0.8fr)]">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-[2.4rem] size-4 text-neutral"
            />
            <Input
              label="Cari materi"
              onChange={(event) => {
                setSearch(event.currentTarget.value);
                resetPage();
              }}
              placeholder="Judul, deskripsi, penulis..."
              value={search}
              className="pl-10"
            />
          </div>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Kategori
            <select
              className="min-h-11 w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
              onChange={(event) => {
                setCategoryFilter(event.currentTarget.value);
                resetPage();
              }}
              value={categoryFilter}
            >
              <option>Semua kategori</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Tipe dokumen
            <select
              className="min-h-11 w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
              onChange={(event) => {
                setTypeFilter(event.currentTarget.value);
                resetPage();
              }}
              value={typeFilter}
            >
              <option>Semua tipe</option>
              {documentTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-sm">
          <p aria-live="polite" className="text-muted-foreground">
            Menampilkan{" "}
            <span className="font-semibold text-foreground">
              {formatCount(filteredMaterials.length)}
            </span>{" "}
            materi
          </p>
          {search || categoryFilter !== "Semua kategori" || typeFilter !== "Semua tipe" ? (
            <Button
              className="min-h-8 px-2 text-xs"
              onClick={() => {
                setSearch("");
                setCategoryFilter("Semua kategori");
                setTypeFilter("Semua tipe");
                resetPage();
              }}
              size="sm"
              variant="ghost"
            >
              Hapus filter
            </Button>
          ) : null}
        </div>
      </Card>

      {pagedMaterials.length > 0 ? (
        <section
          aria-label="Daftar materi pembelajaran"
          className="grid gap-4 lg:grid-cols-2"
        >
          {pagedMaterials.map((material) => {
            const DocumentIcon =
              material.documentType === "PDF" ? FileText : BookOpen;

            return (
              <Card
                className="flex h-full flex-col transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card"
                key={material.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                      material.documentType === "PDF"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <DocumentIcon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Badge tone="primary">{material.category}</Badge>
                    <Badge
                      tone={
                        material.documentType === "PDF" ? "secondary" : "neutral"
                      }
                    >
                      {material.documentType}
                    </Badge>
                  </div>
                </div>

                <h2 className="mt-4 font-heading text-lg font-semibold leading-6 text-foreground">
                  <Link
                    className="rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    href={`/learning-material/${material.slug}`}
                  >
                    {material.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {material.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Users aria-hidden="true" className="size-3.5" />
                    {material.author}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays aria-hidden="true" className="size-3.5" />
                    {formatDate(material.publishedAt)}
                  </span>
                  {material.fileSize ? (
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowDown aria-hidden="true" className="size-3.5" />
                      {material.fileSize}
                    </span>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <Link
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg text-sm font-semibold text-primary transition-colors hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    href={`/learning-material/${material.slug}`}
                  >
                    Baca materi
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  {canManageMaterials ? (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => openEditForm(material)}
                        size="sm"
                        variant="outline"
                      >
                        Edit
                      </Button>
                      <Button
                        className="text-rose-700 hover:bg-rose-50"
                        onClick={() => setDeletingMaterial(material)}
                        size="sm"
                        variant="ghost"
                      >
                        Hapus
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </section>
      ) : (
        <Card className="px-6 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted-background text-neutral">
            <Search aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
            Materi tidak ditemukan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Coba ubah kata pencarian atau filter kategori dan tipe dokumen.
          </p>
          <Button
            className="mt-5"
            onClick={() => {
              setSearch("");
              setCategoryFilter("Semua kategori");
              setTypeFilter("Semua tipe");
              resetPage();
            }}
            variant="outline"
          >
            Hapus semua filter
          </Button>
        </Card>
      )}

      {filteredMaterials.length > pageSize ? (
        <nav
          aria-label="Navigasi halaman materi"
          className="flex flex-col items-center justify-between gap-3 border-t border-border pt-5 sm:flex-row"
        >
          <p className="text-sm text-muted-foreground">
            Halaman {currentPage} dari {pageCount}
          </p>
          <div className="flex items-center gap-1">
            <Button
              aria-label="Halaman sebelumnya"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              size="sm"
              variant="outline"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Sebelumnya
            </Button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (pageNumber) => (
                <Button
                  aria-current={currentPage === pageNumber ? "page" : undefined}
                  aria-label={`Halaman ${pageNumber}`}
                  className={
                    currentPage === pageNumber
                      ? "min-w-9 bg-primary text-primary-foreground hover:bg-primary/90"
                      : "min-w-9"
                  }
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  size="sm"
                  variant={currentPage === pageNumber ? "primary" : "ghost"}
                >
                  {pageNumber}
                </Button>
              ),
            )}
            <Button
              aria-label="Halaman berikutnya"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              size="sm"
              variant="outline"
            >
              Berikutnya
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </nav>
      ) : null}

      {canManageMaterials ? (
        <>
          {isFormOpen ? (
            <MaterialFormModal
              initialMaterial={editingMaterial ?? undefined}
              key={editingMaterial?.id ?? "new-material"}
              onClose={closeForm}
              onSave={saveMaterial}
              open={isFormOpen}
              suggestedAuthor={user?.name ?? ""}
            />
          ) : null}
          <Modal
            description="Materi yang dihapus tidak dapat dipulihkan pada sesi ini."
            onClose={() => setDeletingMaterial(null)}
            open={Boolean(deletingMaterial)}
            title="Hapus materi?"
          >
            {deletingMaterial ? (
              <div>
                <p className="text-sm leading-6 text-muted-foreground">
                  Anda akan menghapus{" "}
                  <span className="font-semibold text-foreground">
                    {deletingMaterial.title}
                  </span>
                  .
                </p>
                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                  <Button
                    onClick={() => setDeletingMaterial(null)}
                    variant="outline"
                  >
                    Batal
                  </Button>
                  <Button
                    className="bg-rose-700 hover:bg-rose-800"
                    onClick={confirmDelete}
                  >
                    Hapus materi
                  </Button>
                </div>
              </div>
            ) : null}
          </Modal>
        </>
      ) : null}
    </div>
  );
}
