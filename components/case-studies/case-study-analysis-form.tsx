"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useCaseStudies } from "@/components/case-studies/case-studies-provider";
import { Button } from "@/components/ui/button";
import type { CaseStudy } from "@/lib/mock-data/case-studies";
import type { CaseStudySource } from "@/types/case-study";

export function CaseStudyAnalysisForm({
  source,
  study,
}: {
  source: CaseStudySource;
  study: CaseStudy;
}) {
  const { user } = useAuth();
  const { getAnalysis, saveAnalysis } = useCaseStudies();
  const savedAnalysis =
    user?.role === "mahasiswa" ? getAnalysis(study.id, user.id) : undefined;
  const [answers, setAnswers] = useState<Record<string, string>>(
    savedAnalysis?.answers ?? {},
  );
  const [reflection, setReflection] = useState(
    savedAnalysis?.reflection ?? "",
  );
  const [feedback, setFeedback] = useState<{
    message: string;
    tone: "error" | "success";
  } | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const unanswered = study.analysisQuestions.some(
      (_, index) => !answers[String(index)]?.trim(),
    );

    if (unanswered || !reflection.trim()) {
      setFeedback({
        message:
          "Isi semua jawaban analisis dan catatan refleksi sebelum menyimpan.",
        tone: "error",
      });
      return;
    }

    if (!user || user.role !== "mahasiswa") {
      setFeedback({
        message: "Sesi mahasiswa tidak tersedia untuk menyimpan analisis.",
        tone: "error",
      });
      return;
    }

    saveAnalysis(study, user, answers, reflection.trim());
    setFeedback({
      message:
        source === "database"
          ? "Jawaban dan refleksi tersimpan sementara di browser, tidak ke MySQL."
          : "Jawaban dan refleksi berhasil disimpan sementara di sesi ini.",
      tone: "success",
    });
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {study.analysisQuestions.map((question, index) => (
        <label
          className="grid gap-2 text-sm font-medium text-foreground"
          key={`${study.id}-question-${index}`}
        >
          <span>
            <span className="mr-2 text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            {question}
          </span>
          <textarea
            className="min-h-24 w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-sm font-normal text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            onChange={(event) => {
              const value = event.currentTarget.value;
              setAnswers((current) => ({
                ...current,
                [String(index)]: value,
              }));
              setFeedback(null);
            }}
            placeholder="Tulis analisis Anda..."
            required
            value={answers[String(index)] ?? ""}
          />
        </label>
      ))}
      <label className="grid gap-2 text-sm font-medium text-foreground">
        Catatan refleksi pribadi
        <textarea
          className="min-h-28 w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-sm font-normal text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
          onChange={(event) => {
            setReflection(event.currentTarget.value);
            setFeedback(null);
          }}
          placeholder="Apa hal penting yang Anda pelajari dari kasus ini?"
          required
          value={reflection}
        />
      </label>
      {savedAnalysis ? (
        <p className="text-xs text-muted-foreground">
          Jawaban terakhir disimpan {new Date(savedAnalysis.updatedAt).toLocaleString("id-ID")}.
        </p>
      ) : null}
      {feedback ? (
        <p
          className={`text-sm ${feedback.tone === "success" ? "text-teal-800" : "text-rose-700"}`}
          role="status"
        >
          {feedback.message}
        </p>
      ) : null}
      <Button type="submit">
        {savedAnalysis ? "Perbarui Jawaban" : "Simpan Jawaban"}
      </Button>
    </form>
  );
}
