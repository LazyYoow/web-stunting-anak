"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useScreening } from "@/components/screening/screening-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getScreeningStatusTone,
  isScreeningReviewStatus,
  screeningReviewStatusLabels,
} from "@/lib/utils/screening";
import type { ScreeningReviewStatus } from "@/types/screening";

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReviewTextarea({
  label,
  onChange,
  required = false,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  required?: boolean;
  value: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <textarea
        className="min-h-24 w-full rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder="Tuliskan catatan secara spesifik dan edukatif..."
        required={required}
        value={value}
      />
    </label>
  );
}

export function ScreeningReviewPanel({
  screeningId,
}: {
  screeningId: string;
}) {
  const { user } = useAuth();
  const { getReviewsByScreening, saveReview } = useScreening();
  const reviews = getReviewsByScreening(screeningId);
  const ownReview = reviews.find(
    (review) => review.lecturerId === user?.email,
  );
  const [feedback, setFeedback] = useState(ownReview?.feedback ?? "");
  const [riskFactorFeedback, setRiskFactorFeedback] = useState(
    ownReview?.riskFactorFeedback ?? "",
  );
  const [recommendation, setRecommendation] = useState(
    ownReview?.recommendation ?? "",
  );
  const [followUpQuestions, setFollowUpQuestions] = useState(
    ownReview?.followUpQuestions ?? "",
  );
  const [status, setStatus] = useState<ScreeningReviewStatus>(
    ownReview?.status ?? "reviewed",
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (user?.role !== "dosen") {
      setError("Hanya dosen yang dapat memberikan review akademik.");
      return;
    }

    try {
      saveReview(
        {
          screeningId,
          feedback,
          riskFactorFeedback,
          recommendation,
          followUpQuestions,
          status,
        },
        user,
      );
      setSuccess("Review akademik berhasil disimpan.");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Review tidak dapat disimpan. Silakan coba kembali.",
      );
    }
  }

  return (
    <Card aria-label="Review akademik" className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
          <ClipboardCheck aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Review Akademik Dosen
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Feedback ini tersimpan terpisah dari pesan mahasiswa dan AI.
          </p>
        </div>
      </div>

      {user?.role === "dosen" ? (
        <form className="space-y-4 border-t border-border pt-4" onSubmit={handleSubmit}>
          <ReviewTextarea
            label="Catatan evaluasi analisis mahasiswa (wajib)"
            onChange={setFeedback}
            required
            value={feedback}
          />
          <ReviewTextarea
            label="Feedback interpretasi faktor"
            onChange={setRiskFactorFeedback}
            value={riskFactorFeedback}
          />
          <ReviewTextarea
            label="Feedback rekomendasi"
            onChange={setRecommendation}
            value={recommendation}
          />
          <ReviewTextarea
            label="Saran pertanyaan lanjutan"
            onChange={setFollowUpQuestions}
            value={followUpQuestions}
          />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-foreground">
              Status review
            </span>
            <select
              className="min-h-11 w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 sm:max-w-sm"
              onChange={(event) => {
                const nextStatus = event.currentTarget.value;
                if (isScreeningReviewStatus(nextStatus)) setStatus(nextStatus);
              }}
              value={status}
            >
              <option value="pending">Pending Review</option>
              <option value="reviewed">Reviewed</option>
              <option value="revision_requested">Revision Requested</option>
            </select>
          </label>
          {error ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="flex items-center gap-2 text-sm font-medium text-teal-800" role="status">
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {success}
            </p>
          ) : null}
          <Button type="submit">
            {ownReview ? "Perbarui Review" : "Simpan Review"}
          </Button>
        </form>
      ) : null}

      <div className="space-y-3 border-t border-border pt-4">
        <h3 className="font-heading text-sm font-bold text-foreground">
          Feedback yang tersedia
        </h3>
        {reviews.length ? (
          reviews.map((review) => (
            <article
              className="space-y-3 rounded-xl border border-border p-4"
              key={review.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {review.lecturerName}
                  </p>
                  <time
                    className="mt-1 block text-xs text-muted-foreground"
                    dateTime={review.updatedAt}
                  >
                    Diperbarui {formatDateTime(review.updatedAt)}
                  </time>
                </div>
                <Badge tone={getScreeningStatusTone(review.status)}>
                  {screeningReviewStatusLabels[review.status]}
                </Badge>
              </div>
              <ReviewValue label="Evaluasi" value={review.feedback} />
              <ReviewValue
                label="Interpretasi faktor"
                value={review.riskFactorFeedback}
              />
              <ReviewValue
                label="Rekomendasi"
                value={review.recommendation}
              />
              <ReviewValue
                label="Pertanyaan lanjutan"
                value={review.followUpQuestions}
              />
            </article>
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            Belum ada feedback dosen untuk pemeriksaan ini.
          </p>
        )}
      </div>
    </Card>
  );
}

function ReviewValue({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;

  return (
    <div>
      <p className="text-xs font-semibold text-neutral">{label}</p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
        {value}
      </p>
    </div>
  );
}
