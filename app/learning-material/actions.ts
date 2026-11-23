"use server";

type LearningMaterialMutationResult = {
  ok: false;
  code: "TRUSTED_SESSION_REQUIRED";
  message: string;
};

function rejectUntrustedMutation(): LearningMaterialMutationResult {
  return {
    ok: false,
    code: "TRUSTED_SESSION_REQUIRED",
    message:
      "Operasi materi melalui MySQL belum tersedia karena sesi server tepercaya belum dikonfigurasi.",
  };
}

export async function createLearningMaterialAction(
  input: FormData,
): Promise<LearningMaterialMutationResult> {
  void input;
  return rejectUntrustedMutation();
}

export async function updateLearningMaterialAction(
  input: FormData,
): Promise<LearningMaterialMutationResult> {
  void input;
  return rejectUntrustedMutation();
}

export async function deleteLearningMaterialAction(
  input: FormData,
): Promise<LearningMaterialMutationResult> {
  void input;
  return rejectUntrustedMutation();
}
