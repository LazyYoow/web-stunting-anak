"use server";

type CaseStudyMutationResult = {
  ok: false;
  code: "TRUSTED_SESSION_REQUIRED";
  message: string;
};

function rejectUntrustedMutation(): CaseStudyMutationResult {
  return {
    ok: false,
    code: "TRUSTED_SESSION_REQUIRED",
    message:
      "Operasi studi kasus dan analisis melalui MySQL belum tersedia karena sesi server tepercaya belum dikonfigurasi.",
  };
}

export async function createCaseStudyAction(
  input: FormData,
): Promise<CaseStudyMutationResult> {
  void input;
  return rejectUntrustedMutation();
}

export async function updateCaseStudyAction(
  input: FormData,
): Promise<CaseStudyMutationResult> {
  void input;
  return rejectUntrustedMutation();
}

export async function deleteCaseStudyAction(
  input: FormData,
): Promise<CaseStudyMutationResult> {
  void input;
  return rejectUntrustedMutation();
}

export async function saveStudentCaseAnalysisAction(
  input: FormData,
): Promise<CaseStudyMutationResult> {
  void input;
  return rejectUntrustedMutation();
}
