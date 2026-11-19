# PROJECT CONTEXT
## Website Pembelajaran dan Skrining Stunting Anak

### 1. Project Identity

Project Name: StuntEdu

Project Type: Fullstack Web Application (Current Phase: Database Foundation)

Project Purpose:
Platform pembelajaran digital untuk mahasiswa dan dosen STIKes Surya Global Yogyakarta yang mengintegrasikan pembelajaran stunting, studi kasus, skrining awal pertumbuhan anak, diskusi akademik, pemberdayaan keluarga, dan evaluasi pembelajaran.

Project Stakeholders:
- Pak Supri – Wakil Ketua STIKes Surya Global Yogyakarta
- Alvin
- Nino

### 2. Current Development Scope

Frontend Phase 1–6E menggunakan mock data dan React State. PHASE 7A menyiapkan
fondasi MySQL dan Drizzle ORM. PHASE 7B.1 menambahkan pemetaan identitas UUID
stabil. PHASE 7B.2 menyelaraskan schema dan tipe data sambil mempertahankan
mock data serta React Provider.

Database belum menjadi sumber data halaman. Jangan membuat API, CRUD,
autentikasi produksi, atau layanan eksternal sebelum fase berikutnya.

### 3. Technology Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Lucide React
- Local TypeScript mock data
- Drizzle ORM and mysql2 for the MySQL schema, migrations, and UUID mapping

Ikuti versi dependency yang sudah ada dalam project. Jangan mengganti versi framework tanpa alasan.

### 4. User Roles

ADMIN:
- Mengelola pengguna.
- Mengelola konten.
- Memantau statistik aplikasi.
- Mengelola konfigurasi.

DOSEN:
- Mengelola materi pembelajaran.
- Mengelola studi kasus.
- Memantau aktivitas skrining mahasiswa.
- Mengelola diskusi.
- Membuat evaluasi.
- Melihat hasil mahasiswa.

MAHASISWA:
- Mengakses materi pembelajaran.
- Mempelajari studi kasus.
- Menginput data skrining anak.
- Membuat analisis hasil survei.
- Mengikuti diskusi.
- Mengerjakan evaluasi.
- Melihat progress pembelajaran.

### 5. Application Modules

1. Authentication & Role Management
2. Learning Material
3. Case Based Learning
4. Stunting Screening
5. Critical Reflection & Discussion
6. Family Empowerment
7. Learning Assessment

### 6. Design Reference – Google Stitch

Reference URL:
https://stitch.google.com/projects/15006377460387113127

The Stitch design is a visual reference, NOT an exact template.

Design Concept:
Clinical Clarity & Academic Precision.

Official Color Palette:

Primary:
#0D9488 – Teal

Secondary:
#2563EB – Blue

Tertiary:
#10B981 – Green

Neutral:
#64748B – Slate

Additional Colors:
- Background: #F8FAFC
- Card: #FFFFFF
- Main Text: #0F172A
- Secondary Text: #64748B
- Border: #E2E8F0
- Muted Background: #F1F5F9

Typography:
- Heading: Plus Jakarta Sans
- Body: Montserrat
- Label: Montserrat

Design Characteristics:
- Modern academic healthcare dashboard.
- Clean and minimal.
- White and light neutral backgrounds.
- Rounded cards.
- Subtle shadows.
- Consistent spacing.
- Clear typography hierarchy.
- Responsive desktop, tablet, and mobile layouts.

Do not copy the Stitch landing page exactly.
Adapt every page according to its functionality while maintaining a consistent visual identity.

### 7. Frontend Architecture

Recommended folders:

app/
components/
  ui/
  layout/
  dashboard/
  learning/
  screening/
  assessment/
lib/
  mock-data/
  utils/
types/
public/
  images/
  documents/

IMPORTANT:
Keep app/ in the project root.
Do not create src/.

This is a recommended structure, not permission to restructure the existing project without analysis.

### 8. Dummy Data Rules

All frontend data must use fictional Indonesian sample data.

Create centralized dummy data for:
- Users
- Learning materials
- Case studies
- Children
- Screenings
- Discussion rooms
- Messages
- Assessments
- Assessment results

Do not place large dummy data arrays directly inside page components.

### 9. Component Rules

Build reusable components such as:
- Sidebar
- Header
- Button
- Card
- Input
- Badge
- StatCard
- DataTable
- PageHeader
- Modal
- EmptyState
- LoadingState

Use Server Components by default.
Use Client Components when interactions require them.

### 10. Interaction Requirements

Frontend must have functional interactions:
- Navigation.
- Search.
- Filtering.
- Pagination.
- Form validation.
- Modal interactions.
- Simulated login.
- Role-based menu display.
- Quiz interactions.
- Dummy chat interactions.

Do not create buttons that appear functional but have no action.

### 11. Screening Safety

Stunting screening is an educational and preliminary assessment feature.

- Do not treat BMI alone as a definitive stunting assessment.
- Use appropriate validated WHO growth standards for clinical implementation.
- Do not invent medical thresholds.
- Clearly label unvalidated calculations as demonstration-only.
- Display a disclaimer that screening is not a medical diagnosis.

### 12. Code Quality

- Use TypeScript.
- Avoid unnecessary use of any.
- Use reusable components.
- Keep components focused.
- Separate UI and mock data.
- Maintain consistent naming conventions.
- Avoid unnecessary dependencies.
- Preserve existing project configuration.

### 13. Development Workflow

For every task:

1. Read this PROJECT_CONTEXT.md.
2. Inspect existing files.
3. Explain files to be created or modified.
4. Implement only the requested task.
5. Reuse existing components.
6. Test the frontend.
7. Check TypeScript errors.
8. Report files created and modified.

Do not implement all modules at once.

Ask before making major architectural changes.

### 14. Current Development Phase

PHASE 7B.2 – SCHEMA & DATA MODEL ALIGNMENT

The current scope aligns Drizzle schema and database types with stable UUID
identity mappings while keeping mock data and React Context active. Schema
migrations may be generated but must not be applied to MySQL. Repository and
service layers, API integration, and CRUD belong to a later phase.