"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BookOpenCheck,
  CalendarDays,
  Clock3,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Pencil,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { CaseStudyAnalysisForm } from "@/components/case-studies/case-study-analysis-form";
import { CaseStudyFormModal } from "@/components/case-studies/case-study-form-modal";
import {
  useCaseStudies,
  type CaseStudyFormValues,
} from "@/components/case-studies/case-studies-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import type {
  CaseStudy,
  CaseStudySource,
} from "@/types/case-study";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CaseStudyDetail({
  serverStudy,
  slug,
  source,
}: {
  serverStudy?: CaseStudy;
  slug: string;
  source: CaseStudySource;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const {
    caseStudies,
    deletedCaseStudyIds,
    updateCaseStudy,
    deleteCaseStudy,
  } = useCaseStudies();
  const study =
    caseStudies.find((item) => item.slug === slug) ??
    (serverStudy && !deletedCaseStudyIds.includes(serverStudy.id)
      ? serverStudy
      : undefined);
  const canManage = user?.role === "admin" || user?.role === "dosen";
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  if (!study) {
    return (
      <Card className="border-dashed py-12 text-center shadow-none">
        <h1 className="font-heading text-xl font-bold text-foreground">
          Studi kasus tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Studi kasus mungkin sudah dihapus atau tautannya tidak valid.
        </p>
        <Link
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          href="/case-studies"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali ke daftar studi kasus
        </Link>
      </Card>
    );
  }

  const currentStudy = study;

  function saveStudy(values: CaseStudyFormValues) {
    updateCaseStudy(currentStudy.id, values, currentStudy);
    setIsEditOpen(false);
  }

  function confirmDelete() {
    deleteCaseStudy(currentStudy.id);
    setIsDeleteOpen(false);
    router.push("/case-studies");
  }

  return (
    <div className="space-y-7">
      <Link
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-teal-800"
        href="/case-studies"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Kembali ke Case Based Learning
      </Link>

      <PageHeader
        action={
          canManage ? (
            <div className="flex gap-2">
              <Button onClick={() => setIsEditOpen(true)} variant="outline">
                <Pencil aria-hidden="true" className="size-4" />
                Edit
              </Button>
              <Button
                className="text-rose-700 hover:bg-rose-50"
                onClick={() => setIsDeleteOpen(true)}
                variant="ghost"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Hapus
              </Button>
            </div>
          ) : undefined
        }
        description={study.description}
        eyebrow="Case Based Learning"
        title={study.title}
      />
      <p className="-mt-5 text-xs text-muted-foreground">
        Sumber data: {source === "database" ? "MySQL (published)" : "mock lokal"}.
        Pengelolaan dan analisis tetap tersimpan sementara di browser.
      </p>

      <Card className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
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
        <Meta
          icon={GraduationCap}
          label={study.author || "Penulis belum dicantumkan"}
        />
        <Meta icon={CalendarDays} label={formatDate(study.publishedAt)} />
        <Meta icon={Clock3} label={`${study.estimatedDuration} menit`} />
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <div className="space-y-5">
          <ContentCard icon={BookOpenCheck} title="Latar belakang">
            <p>{study.background}</p>
          </ContentCard>
          <ContentCard icon={ListChecks} title="Deskripsi kondisi kasus">
            <p>{study.caseDescription}</p>
          </ContentCard>
          <div className="grid gap-5 md:grid-cols-2">
            <ContentCard icon={ListChecks} title="Data pendukung">
              <BulletList items={study.supportingData} />
            </ContentCard>
            <ContentCard icon={ShieldAlert} title="Faktor risiko yang perlu dikaji">
              <BulletList items={study.riskFactors} />
            </ContentCard>
          </div>
        </div>

        <div className="space-y-5">
          <Card className="bg-primary/5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lightbulb aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Catatan pembelajaran
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Seluruh skenario bersifat fiktif dan untuk pembelajaran. Kasus
                  ini bukan diagnosis atau pengganti konsultasi tenaga kesehatan.
                </p>
              </div>
            </div>
          </Card>
          <ContentCard icon={Lightbulb} title="Pembahasan">
            <p>{study.discussion}</p>
          </ContentCard>
          <ContentCard icon={ListChecks} title="Rekomendasi solusi">
            <BulletList items={study.recommendations} />
          </ContentCard>
          <ContentCard icon={BookOpenCheck} title="Referensi">
            {study.references.length ? (
              <BulletList items={study.references} />
            ) : (
              <p>Referensi belum dicantumkan.</p>
            )}
          </ContentCard>
        </div>
      </div>

      {user?.role === "mahasiswa" ? (
        <Card>
          <div className="mb-5">
            <p className="text-sm font-semibold text-primary">Ruang belajar</p>
            <h2 className="mt-1 font-heading text-xl font-bold text-foreground">
              Pertanyaan analisis dan refleksi
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Jawaban disimpan sementara di sesi ini dan tidak dikirim ke server.
              {source === "database"
                ? " Data analisis MySQL belum dibaca atau ditulis karena sesi server tepercaya belum tersedia."
                : ""}
            </p>
          </div>
          <CaseStudyAnalysisForm
            key={`${study.id}-${user.id}`}
            source={source}
            study={study}
          />
        </Card>
      ) : null}

      <CaseStudyFormModal
        initialCaseStudy={study}
        onClose={() => setIsEditOpen(false)}
        onSave={saveStudy}
        open={isEditOpen}
        suggestedAuthor={user?.name ?? ""}
      />
      <Modal
        description="Perubahan tersimpan sementara di browser selama sesi ini."
        onClose={() => setIsDeleteOpen(false)}
        open={isDeleteOpen}
        title="Hapus studi kasus?"
      >
        <p className="text-sm leading-6 text-muted-foreground">
          “{study.title}” akan dihapus dari daftar. Jawaban lokal untuk kasus ini
          juga akan dihapus.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button onClick={() => setIsDeleteOpen(false)} variant="outline">
            Batal
          </Button>
          <Button
            className="bg-rose-700 text-white hover:bg-rose-800"
            onClick={confirmDelete}
          >
            Hapus studi kasus
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function Meta({
  icon: Icon,
  label,
}: {
  icon: LucideIcon;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <Icon aria-hidden="true" className="size-4 text-primary" />
      {label}
    </span>
  );
}

function ContentCard({
  children,
  icon: Icon,
  title,
}: {
  children: ReactNode;
  icon: LucideIcon;
  title: string;
}) {
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <Icon aria-hidden="true" className="size-5 text-primary" />
        <h2 className="font-heading text-base font-bold text-foreground">
          {title}
        </h2>
      </div>
      <div className="text-sm leading-7 text-muted-foreground">{children}</div>
    </Card>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li className="flex items-start gap-2" key={item}>
          <span
            aria-hidden="true"
            className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
