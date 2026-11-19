"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import {
  learningMaterials as initialMaterials,
  type LearningMaterial,
} from "@/lib/mock-data/materials";

export type MaterialFormValues = {
  author: string;
  category: string;
  description: string;
  file: File | null;
  fullDescription: string;
  publishedAt: string;
  removeDocument: boolean;
  summary: string[];
  title: string;
};

type MaterialsContextValue = {
  addMaterial: (values: MaterialFormValues) => LearningMaterial;
  deleteMaterial: (id: string) => void;
  materials: LearningMaterial[];
  updateMaterial: (id: string, values: MaterialFormValues) => void;
};

const MaterialsContext = createContext<MaterialsContextValue | null>(null);

function formatFileSize(size: number) {
  return `${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(size / 1024)} KB`;
}

function createDocument(file: File) {
  return {
    documentType: "PDF" as const,
    fileName: file.name,
    fileSize: formatFileSize(file.size),
    fileUrl: URL.createObjectURL(file),
  };
}

export function MaterialsProvider({ children }: { children: ReactNode }) {
  const [materials, setMaterials] =
    useState<LearningMaterial[]>(initialMaterials);

  function addMaterial(values: MaterialFormValues) {
    const id = `materi-${crypto.randomUUID()}`;
    const material: LearningMaterial = {
      id,
      slug: id,
      title: values.title.trim(),
      description: values.description.trim(),
      fullDescription: values.fullDescription.trim(),
      category: values.category.trim(),
      author: values.author.trim(),
      publishedAt: values.publishedAt,
      readingDuration: 10,
      summary: values.summary.map((item) => item.trim()).filter(Boolean),
      documentType: values.file ? "PDF" : "Artikel",
      ...(values.file ? createDocument(values.file) : {}),
    };

    setMaterials((current) => [material, ...current]);
    return material;
  }

  function updateMaterial(id: string, values: MaterialFormValues) {
    setMaterials((current) =>
      current.map((material) => {
        if (material.id !== id) {
          return material;
        }

        const nextMaterial: LearningMaterial = {
          ...material,
          title: values.title.trim(),
          description: values.description.trim(),
          fullDescription: values.fullDescription.trim(),
          category: values.category.trim(),
          author: values.author.trim(),
          publishedAt: values.publishedAt,
          summary: values.summary.map((item) => item.trim()).filter(Boolean),
        };

        if (values.file) {
          if (material.fileUrl?.startsWith("blob:")) {
            URL.revokeObjectURL(material.fileUrl);
          }
          Object.assign(nextMaterial, createDocument(values.file));
        } else if (values.removeDocument) {
          if (material.fileUrl?.startsWith("blob:")) {
            URL.revokeObjectURL(material.fileUrl);
          }
          nextMaterial.documentType = "Artikel";
          delete nextMaterial.fileName;
          delete nextMaterial.fileSize;
          delete nextMaterial.fileUrl;
        }

        return nextMaterial;
      }),
    );
  }

  function deleteMaterial(id: string) {
    setMaterials((current) => {
      const material = current.find((item) => item.id === id);
      if (material?.fileUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(material.fileUrl);
      }
      return current.filter((item) => item.id !== id);
    });
  }

  return (
    <MaterialsContext.Provider
      value={{ addMaterial, deleteMaterial, materials, updateMaterial }}
    >
      {children}
    </MaterialsContext.Provider>
  );
}

export function useMaterials() {
  const context = useContext(MaterialsContext);
  if (!context) {
    throw new Error("useMaterials harus digunakan di dalam MaterialsProvider.");
  }

  return context;
}
