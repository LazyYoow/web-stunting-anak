"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  FileText,
  Pencil,
  Ruler,
  Scale,
  Sparkles,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useScreening } from "@/components/screening/screening-provider";
import { useAIConversations } from "@/components/screening/ai-conversation-provider";
import { AIAnalysisSummary } from "@/components/screening/ai-analysis-summary";
import { ScreeningGrowthChart } from "@/components/screening/screening-growth-chart";
import { ScreeningNotFound } from "@/components/screening/screening-not-found";
import { ScreeningReviewPanel } from "@/components/screening/screening-review";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import {
  canViewScreening,
  formatAgeAtExamination,
  getScreeningStatusTone,
  screeningReviewStatusLabels,
} from "@/lib/utils/screening";
import { buildAIAnalysisSummary } from "@/lib/mock-data/ai-analysis";
import type {
  ScreeningRecord,
  ScreeningReviewStatus,
} from "@/types/screening";

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatMeasurement(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(value);
}

function StatusBadge({ status }: { status: ScreeningReviewStatus }) {
  return (
    <Badge tone={getScreeningStatusTone(status)}>
      {screeningReviewStatusLabels[status]}
    </Badge>
  );
}

function DetailValue({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

function ConditionValue({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border p-4">
      <h3 className="text-sm font-semibold text-foreground">{label}</h3>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
        {value.trim() || "Belum diisi"}
      </p>
    </div>
  );
}

export function ScreeningDetail({ screeningId }: { screeningId: string }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const {
    deleteScreening,
    getChildById,
    getScreeningById,
    getScreeningsByChild,
  } = useScreening();
  const {
    getConversationSession,
    getConversationsForScreening,
  } = useAIConversations();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const screening = getScreeningById(screeningId);
  const child = screening ? getChildById(screening.childId) : undefined;
  const isManager = user?.role === "admin" || user?.role === "dosen";
  const canView = Boolean(screening && canViewScreening(screening, user));

  if (isLoading) {
    return (
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Memeriksa sesi pengguna...
      </p>
    );
  }

  if (!screening || !child || !canView) {
    return <ScreeningNotFound />;
  }

  const availableHistory = getScreeningsByChild(screening.childId).filter(
    (record) => canViewScreening(record, user),
  );
  const history = [...availableHistory].sort((first, second) =>
    second.examinationDate.localeCompare(first.examinationDate),
  );
  const canUseAI = canView;
  const conversationViewer = user
    ? { id: user.email, role: user.role }
    : null;
  const conversations =
    conversationViewer && screening
      ? getConversationsForScreening(screening.id, conversationViewer)
          .map((conversation) =>
            getConversationSession(
              conversation.id,
              screening.id,
              conversationViewer,
            ),
          )
          .filter((session) => session !== undefined)
      : [];
  const analysisSummary = buildAIAnalysisSummary({
    screening,
    child,
    ageAtExamination: formatAgeAtExamination(
      child.birthDate,
      screening.examinationDate,
    ),
    history,
    conversations,
  });
  const methodLabel =
    screening.measurementMethod === "lying" ? "Terlentang" : "Berdiri";

  function handleDelete() {
    if (!screening) return;
    setDeleteError("");
    try {
      deleteScreening(screening.id);
      router.push(
        `/stunting-screening?deleted=${encodeURIComponent(screening.id)}`,
      );
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Pemeriksaan tidak dapat dihapus. Silakan coba kembali.",
      );
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        action={
          <Button
            onClick={() => router.push("/stunting-screening")}
            variant="outline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Kembali ke overview
          </Button>
        }
        description={`${child.code} · ${child.name} · diperiksa ${formatDate(screening.examinationDate)}`}
        eyebrow="Stunting Screening"
        title="Detail Pemeriksaan"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{child.code}</Badge>
          <StatusBadge status={screening.reviewStatus} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() =>
              router.push(
                `/stunting-screening/${encodeURIComponent(screening.id)}/report`,
              )
            }
            variant="outline"
          >
            <FileText aria-hidden="true" className="size-4" />
            Lihat Laporan
          </Button>
          {canUseAI ? (
            <Button
              onClick={() =>
                router.push(
                  `/stunting-screening/${encodeURIComponent(screening.id)}/ai`,
                )
              }
            >
              <Sparkles aria-hidden="true" className="size-4" />
              Analisis dengan AI
            </Button>
          ) : null}
          {isManager ? (
            <>
              <Button
                onClick={() =>
                  router.push(
                    `/stunting-screening/${encodeURIComponent(screening.id)}/edit`,
                  )
                }
                variant="outline"
              >
                <Pencil aria-hidden="true" className="size-4" />
                Edit Pemeriksaan
              </Button>
              <Button
                className="border border-rose-200 text-rose-700 hover:bg-rose-50"
                onClick={() => {
                  setDeleteError("");
                  setIsDeleteOpen(true);
                }}
                variant="outline"
              >
                <Trash2 aria-hidden="true" className="size-4" />
                Hapus
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <p className="rounded-xl border border-secondary/20 bg-secondary/5 px-4 py-3 text-sm leading-6 text-muted-foreground">
        Data ini digunakan untuk pembelajaran dan pemantauan pencatatan.
        Informasi pengukuran bukan diagnosis medis dan tidak memuat klasifikasi
        klinis.
      </p>

      <section
        aria-label="Identitas anak"
        className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]"
      >
        <Card className="space-y-5">
          <SectionTitle icon={UserRound} title="Identitas Anak" />
          <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <DetailValue label="Nama/inisial" value={child.name} />
            <DetailValue label="Kode anonim" value={child.code} />
            <DetailValue
              label="Tanggal lahir"
              value={formatDate(child.birthDate)}
            />
            <DetailValue
              label="Jenis kelamin"
              value={child.gender === "male" ? "Laki-laki" : "Perempuan"}
            />
            <DetailValue
              label="Usia saat pemeriksaan"
              value={formatAgeAtExamination(
                child.birthDate,
                screening.examinationDate,
              )}
            />
          </dl>
        </Card>

        <Card className="space-y-5">
          <SectionTitle icon={ClipboardList} title="Informasi Pemeriksaan" />
          <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <DetailValue
              label="Mahasiswa pemeriksa"
              value={screening.studentName}
            />
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Status review dosen
              </dt>
              <dd className="mt-2">
                <StatusBadge status={screening.reviewStatus} />
              </dd>
            </div>
            <DetailValue
              label="Tanggal dibuat"
              value={formatDateTime(screening.createdAt)}
            />
            <DetailValue
              label="Terakhir diperbarui"
              value={formatDateTime(screening.updatedAt)}
            />
          </dl>
        </Card>
      </section>

      <section aria-label="Data antropometri" className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Data Antropometri
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Nilai dicantumkan sesuai catatan pemeriksaan, tanpa interpretasi
            klinis.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            description="Hasil pengukuran tercatat"
            icon={Scale}
            label="Berat badan"
            tone="primary"
            value={`${formatMeasurement(screening.weight)} kg`}
          />
          <StatCard
            description={`Metode: ${methodLabel.toLocaleLowerCase("id-ID")}`}
            icon={Ruler}
            label="Tinggi/panjang badan"
            tone="secondary"
            value={`${formatMeasurement(screening.height)} cm`}
          />
        </div>
        <Card className="grid gap-4 sm:grid-cols-2">
          <DetailValue
            label="Tanggal pemeriksaan"
            value={formatDate(screening.examinationDate)}
          />
          <DetailValue label="Metode pengukuran" value={methodLabel} />
        </Card>
      </section>

      <section aria-label="Informasi kondisi anak" className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Informasi Kondisi Anak
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Catatan berdasarkan informasi yang dimasukkan mahasiswa.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <ConditionValue
            label="Riwayat ASI"
            value={screening.breastfeedingHistory}
          />
          <ConditionValue label="Pola makan" value={screening.dietaryPattern} />
          <ConditionValue
            label="Riwayat penyakit"
            value={screening.diseaseHistory}
          />
          <ConditionValue
            label="Kondisi sanitasi"
            value={screening.sanitationCondition}
          />
          <ConditionValue
            label="Kondisi sosial ekonomi"
            value={screening.socioeconomicCondition}
          />
          <ConditionValue
            label="Catatan kondisi anak"
            value={screening.observationNotes}
          />
        </div>
      </section>

      <AIAnalysisSummary summary={analysisSummary} />

      <ScreeningReviewPanel key={screening.id} screeningId={screening.id} />

      <section aria-label="Grafik perkembangan" className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Riwayat Pengukuran
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Grafik menggunakan catatan aktual yang dapat diakses untuk anak ini.
          </p>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <ScreeningGrowthChart metric="weight" records={history} />
          <ScreeningGrowthChart metric="height" records={history} />
        </div>
      </section>

      <section aria-label="Riwayat pemeriksaan anak" className="space-y-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Riwayat Pemeriksaan Anak
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Menampilkan {history.length} pemeriksaan untuk kode anak {child.code}
            , dari yang terbaru.
          </p>
        </div>
        <Card className="space-y-4">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="px-3 py-3 font-semibold">Tanggal</th>
                  <th className="px-3 py-3 font-semibold">Usia</th>
                  <th className="px-3 py-3 font-semibold">Berat</th>
                  <th className="px-3 py-3 font-semibold">Tinggi/Panjang</th>
                  <th className="px-3 py-3 font-semibold">Mahasiswa</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.map((record) => (
                  <HistoryRow
                    key={record.id}
                    childBirthDate={child.birthDate}
                    onOpen={() => openScreening(router, record)}
                    record={record}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 md:hidden">
            {history.map((record) => (
              <article
                className="rounded-xl border border-border p-4"
                key={record.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">
                    {formatDate(record.examinationDate)}
                  </p>
                  <StatusBadge status={record.reviewStatus} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  <DetailValue
                    label="Usia"
                    value={formatAgeAtExamination(
                      child.birthDate,
                      record.examinationDate,
                    )}
                  />
                  <DetailValue
                    label="Berat"
                    value={`${formatMeasurement(record.weight)} kg`}
                  />
                  <DetailValue
                    label="Tinggi/panjang"
                    value={`${formatMeasurement(record.height)} cm`}
                  />
                  <DetailValue
                    label="Mahasiswa"
                    value={record.studentName}
                  />
                </dl>
                <Button
                  className="mt-4 w-full"
                  onClick={() => openScreening(router, record)}
                  variant="outline"
                >
                  Lihat Detail
                </Button>
              </article>
            ))}
          </div>
        </Card>
      </section>

      <Card className="flex items-start gap-3">
        <CalendarDays
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-neutral"
        />
        <p className="text-sm leading-6 text-muted-foreground">
          Riwayat ini merupakan catatan pembelajaran, bukan diagnosis medis.
          Perubahan nilai pengukuran tidak ditafsirkan sebagai status klinis.
        </p>
      </Card>

      <Modal
        description={`Pemeriksaan ${child.code} pada ${formatDate(screening.examinationDate)} akan dihapus dari data sementara.`}
        onClose={() => setIsDeleteOpen(false)}
        open={isDeleteOpen}
        title="Hapus pemeriksaan?"
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Tindakan ini tidak dapat dibatalkan selama sesi ini. Profil anak
            tidak dihapus.
          </p>
          {deleteError ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {deleteError}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              onClick={() => setIsDeleteOpen(false)}
              variant="outline"
            >
              Batal
            </Button>
            <Button
              className="bg-rose-700 text-white hover:bg-rose-800"
              onClick={handleDelete}
            >
              Hapus Pemeriksaan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: LucideIcon;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h2 className="font-heading text-base font-bold text-foreground">
        {title}
      </h2>
    </div>
  );
}

function HistoryRow({
  childBirthDate,
  onOpen,
  record,
}: {
  childBirthDate: string;
  onOpen: () => void;
  record: ScreeningRecord;
}) {
  return (
    <tr>
      <td className="px-3 py-4">{formatDate(record.examinationDate)}</td>
      <td className="px-3 py-4">
        {formatAgeAtExamination(childBirthDate, record.examinationDate)}
      </td>
      <td className="px-3 py-4">{formatMeasurement(record.weight)} kg</td>
      <td className="px-3 py-4">{formatMeasurement(record.height)} cm</td>
      <td className="px-3 py-4">{record.studentName}</td>
      <td className="px-3 py-4">
        <StatusBadge status={record.reviewStatus} />
      </td>
      <td className="px-3 py-4">
        <Button onClick={onOpen} size="sm" variant="outline">
          Detail
        </Button>
      </td>
    </tr>
  );
}

function openScreening(
  router: ReturnType<typeof useRouter>,
  record: ScreeningRecord,
) {
  router.push(`/stunting-screening/${encodeURIComponent(record.id)}`);
}
