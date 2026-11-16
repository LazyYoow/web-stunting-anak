"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  caseStudyCategories,
  type CaseDifficulty,
  type CaseStudy,
} from "@/lib/mock-data/case-studies";
import type { CaseStudyFormValues } from "@/components/case-studies/case-studies-provider";

type CaseStudyFormModalProps = {
  initialCaseStudy?: CaseStudy;
  onClose: () => void;
  onSave: (values: CaseStudyFormValues) => void;
  open: boolean;
  suggestedAuthor: string;
};

function getToday() {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function isCaseDifficulty(value: string): value is CaseDifficulty {
  return value === "Pemula" || value === "Menengah" || value === "Lanjutan";
}

export function CaseStudyFormModal({
  initialCaseStudy,
  onClose,
  onSave,
  open,
  suggestedAuthor,
}: CaseStudyFormModalProps) {
  const [formError, setFormError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const supportingData = lines(formData.get("supportingData"));
    const riskFactors = lines(formData.get("riskFactors"));
    const analysisQuestions = lines(formData.get("analysisQuestions"));
    const recommendations = lines(formData.get("recommendations"));

    if (
      supportingData.length === 0 ||
      riskFactors.length === 0 ||
      analysisQuestions.length === 0 ||
      recommendations.length === 0
    ) {
      setFormError(
        "Data pendukung, faktor risiko, pertanyaan analisis, dan rekomendasi harus memiliki setidaknya satu poin.",
      );
      return;
    }

    const difficultyValue = String(formData.get("difficulty") ?? "");
    if (!isCaseDifficulty(difficultyValue)) {
      setFormError("Pilih tingkat kesulitan yang tersedia.");
      return;
    }

    setFormError("");
    onSave({
      title: String(formData.get("title") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "").trim(),
      difficulty: difficultyValue,
      author: String(formData.get("author") ?? "").trim(),
      publishedAt: String(formData.get("publishedAt") ?? ""),
      estimatedDuration: Number(formData.get("estimatedDuration")),
      background: String(formData.get("background") ?? "").trim(),
      caseDescription: String(formData.get("caseDescription") ?? "").trim(),
      supportingData,
      riskFactors,
      analysisQuestions,
      discussion: String(formData.get("discussion") ?? "").trim(),
      recommendations,
      references: lines(formData.get("references")),
    });
  }

  return (
    <Modal
      description="Perubahan studi kasus tersimpan sementara di browser selama sesi ini."
      onClose={onClose}
      open={open}
      title={initialCaseStudy ? "Edit studi kasus" : "Tambah studi kasus"}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          autoFocus
          defaultValue={initialCaseStudy?.title}
          label="Judul studi kasus"
          maxLength={120}
          name="title"
          placeholder="Contoh: Pendampingan keluarga di posyandu"
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            defaultValue={initialCaseStudy?.category}
            label="Kategori"
            list="case-study-categories"
            maxLength={60}
            name="category"
            placeholder="Pilih atau tulis kategori"
            required
          />
          <datalist id="case-study-categories">
            {caseStudyCategories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          <label className="grid gap-2 text-sm font-medium text-foreground">
            Tingkat kesulitan
            <select
              className="min-h-11 w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
              defaultValue={initialCaseStudy?.difficulty ?? "Pemula"}
              name="difficulty"
              required
            >
              <option value="Pemula">Pemula</option>
              <option value="Menengah">Menengah</option>
              <option value="Lanjutan">Lanjutan</option>
            </select>
          </label>
          <Input
            defaultValue={initialCaseStudy?.author ?? suggestedAuthor}
            label="Dosen pembuat"
            maxLength={100}
            name="author"
            required
          />
          <Input
            defaultValue={initialCaseStudy?.publishedAt ?? getToday()}
            label="Tanggal publikasi"
            name="publishedAt"
            required
            type="date"
          />
          <Input
            defaultValue={initialCaseStudy?.estimatedDuration ?? 20}
            label="Estimasi waktu (menit)"
            max={180}
            min={5}
            name="estimatedDuration"
            required
            type="number"
          />
        </div>
        <TextField
          defaultValue={initialCaseStudy?.description}
          label="Deskripsi singkat"
          maxLength={240}
          name="description"
          required
          rows={3}
        />
        <TextField
          defaultValue={initialCaseStudy?.background}
          label="Latar belakang"
          maxLength={1200}
          name="background"
          required
          rows={4}
        />
        <TextField
          defaultValue={initialCaseStudy?.caseDescription}
          label="Deskripsi kondisi kasus"
          maxLength={1600}
          name="caseDescription"
          required
          rows={4}
        />
        <TextField
          defaultValue={initialCaseStudy?.supportingData.join("\n")}
          hint="Satu poin data pendukung per baris."
          label="Data pendukung"
          name="supportingData"
          required
          rows={4}
        />
        <TextField
          defaultValue={initialCaseStudy?.riskFactors.join("\n")}
          hint="Satu faktor risiko per baris."
          label="Faktor risiko"
          name="riskFactors"
          required
          rows={3}
        />
        <TextField
          defaultValue={initialCaseStudy?.analysisQuestions.join("\n")}
          hint="Satu pertanyaan analisis per baris."
          label="Pertanyaan analisis"
          name="analysisQuestions"
          required
          rows={3}
        />
        <TextField
          defaultValue={initialCaseStudy?.discussion}
          label="Pembahasan"
          maxLength={1600}
          name="discussion"
          required
          rows={4}
        />
        <TextField
          defaultValue={initialCaseStudy?.recommendations.join("\n")}
          hint="Satu rekomendasi per baris."
          label="Rekomendasi solusi"
          name="recommendations"
          required
          rows={3}
        />
        <TextField
          defaultValue={initialCaseStudy?.references.join("\n")}
          hint="Opsional, satu referensi per baris."
          label="Referensi"
          name="references"
          rows={3}
        />
        {formError ? (
          <p className="text-sm text-rose-700" role="alert">
            {formError}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button onClick={onClose} type="button" variant="outline">
            Batal
          </Button>
          <Button type="submit">
            {initialCaseStudy ? "Simpan perubahan" : "Tambah studi kasus"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function TextField({
  defaultValue,
  hint,
  label,
  maxLength,
  name,
  required,
  rows = 4,
}: {
  defaultValue?: string;
  hint?: string;
  label: string;
  maxLength?: number;
  name: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      <textarea
        className="min-h-20 w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
        defaultValue={defaultValue}
        maxLength={maxLength}
        name={name}
        required={required}
        rows={rows}
      />
      {hint ? (
        <span className="text-xs font-normal text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}
