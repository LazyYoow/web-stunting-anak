"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { LearningMaterial } from "@/lib/mock-data/materials";
import type { MaterialFormValues } from "@/components/learning/materials-provider";

type MaterialFormModalProps = {
  initialMaterial?: LearningMaterial;
  onClose: () => void;
  onSave: (values: MaterialFormValues) => void;
  open: boolean;
  suggestedAuthor: string;
};

function getToday() {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export function MaterialFormModal({
  initialMaterial,
  onClose,
  onSave,
  open,
  suggestedAuthor,
}: MaterialFormModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [removeDocument, setRemoveDocument] = useState(false);
  const [fileError, setFileError] = useState("");
  const [summaryError, setSummaryError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const summary = String(formData.get("summary") ?? "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    if (summary.length === 0) {
      setSummaryError("Tambahkan setidaknya satu poin ringkasan.");
      return;
    }

    if (fileError) {
      return;
    }

    setSummaryError("");
    setFileError("");

    onSave({
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      fullDescription: String(formData.get("fullDescription") ?? ""),
      category: String(formData.get("category") ?? ""),
      author: String(formData.get("author") ?? ""),
      publishedAt: String(formData.get("publishedAt") ?? ""),
      summary,
      file,
      removeDocument,
    });
  }

  function handleFileChange(fileList: FileList | null) {
    const selectedFile = fileList?.[0] ?? null;
    setFileError("");

    if (
      selectedFile &&
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setFileError("Pilih dokumen dengan format PDF.");
      return;
    }

    if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      setFileError("Ukuran file maksimal 10 MB.");
      return;
    }

    setFile(selectedFile);
    if (selectedFile) {
      setRemoveDocument(false);
    }
  }

  return (
    <Modal
      description="Perubahan tersimpan sementara di browser selama sesi ini."
      onClose={onClose}
      open={open}
      title={initialMaterial ? "Edit materi" : "Tambah materi"}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          autoFocus
          defaultValue={initialMaterial?.title}
          label="Judul materi"
          maxLength={120}
          name="title"
          placeholder="Contoh: Pengantar tumbuh kembang anak"
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            defaultValue={initialMaterial?.category}
            hint="Pilih kategori yang ada atau tulis kategori baru."
            label="Kategori"
            list="learning-material-categories"
            maxLength={60}
            name="category"
            placeholder="Pilih atau tulis kategori"
            required
          />
          <datalist id="learning-material-categories">
            <option value="Dasar Stunting" />
            <option value="Faktor Penyebab" />
            <option value="Antropometri" />
            <option value="Gizi dan Nutrisi" />
            <option value="Pencegahan" />
            <option value="Penanganan" />
          </datalist>
          <Input
            defaultValue={initialMaterial?.author ?? suggestedAuthor}
            label="Penulis"
            maxLength={100}
            name="author"
            placeholder="Nama penulis"
            required
          />
          <Input
            defaultValue={initialMaterial?.publishedAt ?? getToday()}
            label="Tanggal publikasi"
            name="publishedAt"
            required
            type="date"
          />
        </div>
        <label className="grid gap-2 text-sm font-medium text-foreground">
          Deskripsi singkat
          <textarea
            className="min-h-20 w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            defaultValue={initialMaterial?.description}
            maxLength={240}
            name="description"
            placeholder="Ringkasan singkat yang tampil pada daftar materi"
            required
            rows={3}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-foreground">
          Deskripsi lengkap
          <textarea
            className="min-h-28 w-full resize-y rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
            defaultValue={initialMaterial?.fullDescription}
            maxLength={2000}
            name="fullDescription"
            placeholder="Jelaskan konteks dan tujuan materi"
            required
            rows={4}
          />
        </label>
        <label className="grid gap-2 text-sm font-medium text-foreground">
          Ringkasan isi
          <textarea
            aria-describedby={summaryError ? "material-summary-error" : undefined}
            aria-invalid={Boolean(summaryError)}
            className={`min-h-24 w-full resize-y rounded-xl border bg-card px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15 ${summaryError ? "border-rose-500" : "border-border"}`}
            defaultValue={initialMaterial?.summary.join("\n")}
            name="summary"
            placeholder={"Satu poin ringkasan per baris"}
            rows={3}
          />
          {summaryError ? (
            <span
              className="text-sm text-rose-700"
              id="material-summary-error"
              role="alert"
            >
              {summaryError}
            </span>
          ) : null}
        </label>
        <Input
          accept="application/pdf,.pdf"
          error={fileError}
          hint={
            file
              ? `${file.name} · ${(file.size / 1024).toFixed(0)} KB`
              : initialMaterial?.fileName && !removeDocument
                ? `Dokumen saat ini: ${initialMaterial.fileName}`
                : "PDF opsional, maksimal 10 MB."
          }
          label="Dokumen PDF"
          name="document"
          onChange={(event) => handleFileChange(event.currentTarget.files)}
          type="file"
        />
        {initialMaterial?.fileUrl && !file ? (
          <label className="flex items-start gap-2 text-sm text-muted-foreground">
            <input
              checked={removeDocument}
              className="mt-0.5 size-4 accent-primary"
              onChange={(event) => setRemoveDocument(event.currentTarget.checked)}
              type="checkbox"
            />
            Hapus dokumen PDF saat ini
          </label>
        ) : null}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button onClick={onClose} type="button" variant="outline">
            Batal
          </Button>
          <Button type="submit">
            {initialMaterial ? "Simpan perubahan" : "Tambah materi"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
