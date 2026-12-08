<div align="center">
  <img src="src/assets/AHub-Logo-1.png" alt="a-hub (Andhra University Incubation Council) Official Logo" width="160" />

  <h1>a-hub — Andhra University Incubation Council Digital Ecosystem</h1>

  <p>
    <strong>Full-stack institutional website redesign, dynamic CMS platform, and startup ecosystem portal for Andhra University Incubation Council (a-hub).</strong>
  </p>

  <p>
    <a href="https://ahub.in" target="_blank">Live Website (ahub.in)</a> •
    <a href="#2-project-overview">Overview</a> •
    <a href="#3-from-a-traditional-website-to-a-modern-digital-ecosystem">Redesign Journey</a> •
    <a href="#8-admin-dashboard">Admin Dashboard</a> •
    <a href="#9-backend-architecture">Backend & API</a> •
    <a href="#14-installation-and-setup">Setup</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/TanStack_Start-1.167-FF4154?style=for-the-badge&logo=reactquery&logoColor=white" alt="TanStack Start" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/FastAPI-0.137-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/MySQL-AWS_RDS-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL AWS RDS" />
    <img src="https://img.shields.io/badge/CloudFront-CDN-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white" alt="AWS CloudFront" />
  </p>
</div>

---

## 1. Project Banner & Introduction

**a-hub (Andhra University Incubation Council)** is an institutional technology business incubator located at AU North Campus, Maddilapalem, Visakhapatnam. This repository houses the complete digital transformation of a-hub's online presence:

1. **Public Institutional Portal (`src/`)**: A modern, motion-driven web application built with **React 19**, **TanStack Start / Router**, **Tailwind CSS v4**, **GSAP**, **Lenis**, and **Framer Motion**.
2. **Administrative CMS Dashboard (`admin/`)**: A dedicated **React 19 + Vite** single-page application enabling non-technical staff to manage startups, events, mentors, board members, dynamic forms, media assets, and live page visibility without editing source code.
3. **RESTful Backend API (`backend/`)**: A **FastAPI + SQLAlchemy + Alembic** service backed by **MySQL (AWS RDS)** with JWT authentication, automated email notifications, Google Sheets synchronization, and media serving.

> **Note on Visual Assets:** Screenshot capture was skipped for this documentation pass. All architectural, routing, schema, and UI descriptions below are derived directly from the repository source code.

---

## 2. Project Overview

The platform serves as the unified digital front door for Andhra University's innovation and entrepreneurship ecosystem. It connects six primary stakeholder groups through dedicated workflows:

| Stakeholder | Core Capabilities in the Platform |
| :--- | :--- |
| **Students** | Browse startup internship openings, filter remote/hybrid roles, track application roadmaps, and submit internship applications with resume uploads. |
| **Startups & Founders** | Apply for incubation (`/startups/startup-registration`), pitch to the investment/selection committee (`/programs/pitch-to-us`), explore funding programs, and gain visibility in the Startup Portfolio. |
| **Mentors & Advisors** | Showcase domain expertise across the Advisory Council and Mentor directory with LinkedIn profile integration. |
| **Investors & Partners** | Discover high-potential incubated ventures, review impact metrics and annual reports, and initiate institutional partnerships. |
| **Event Attendees** | Explore the interactive Events Calendar, view flagship startup event galleries, and register for workshops, hackathons, and Startup Saturdays. |
| **a-hub Administrators** | Manage all public content, reorder cards via drag-and-drop, build custom registration forms, export submissions to CSV/Excel, and toggle page visibility in real time. |

---

## 3. From a Traditional Website to a Modern Digital Ecosystem

### Identified Challenges in Traditional Institutional Websites
Traditional university incubation websites often rely on static HTML/CMS templates where updating a startup logo, publishing an event, or launching a new registration form requires developer intervention. Common structural limitations addressed by this redesign include:
- **Fragmented Information Architecture**: Incubation programs, student internships, governance bodies, and event calendars were difficult to discover without a unified taxonomy.
- **Static Content Bottlenecks**: Hardcoded pages prevented staff from updating portfolios, metrics, or visibility flags independently.
- **Limited Operational Integration**: Event and program registrations lacked automated confirmation emails, structured database storage, and spreadsheet exports.
- **Inconsistent Visual Hierarchy & Mobile Experience**: Legacy layouts lacked modern responsive grids, smooth scroll choreography, and accessible interactive components.

### Redesign Objectives & Improvements
- **Six-Pillar Information Architecture**: Reorganized all 25+ routes under an intuitive, brand-aligned navigation system: **āpproach**, **āspire**, **āssociate**, **āchieve**, **ānnouncement**, and **ābout** (`src/components/layout/Navbar.tsx`).
- **Dynamic CMS-First Delivery**: Every major homepage section and internal page fetches live data from `/api/public/*` via TanStack Query (`src/services/usePublicContent.ts`) while retaining typed static fallbacks (`src/data/`) for resilience.
- **Administrative Autonomy**: Built a 25+ tab Admin Dashboard (`admin/`) with drag-and-drop ordering (`@dnd-kit`), a dynamic form builder, and a `PageVisibilityGuard` that lets admins enable or hide public routes on demand.
- **Modern Frontend & Media Pipeline**: Migrated media delivery to AWS CloudFront (`https://dtfhihp4ovn79.cloudfront.net`) with automatic URL resolution (`src/lib/media.ts`) and SSR-capable routing via TanStack Start + Nitro.

---

## 4. Before and After Comparison

| Dimension | Traditional Institutional Approach | Redesigned a-hub Digital Ecosystem |
| :--- | :--- | :--- |
| **Navigation & IA** | Flat, disconnected menu links | 6-pillar mega-menu (`āpproach`, `āspire`, `āssociate`, `āchieve`, `ānnouncement`, `ābout`) with custom icons & descriptions |
| **Content Updates** | Code edits & manual redeployments | Real-time CRUD & drag-and-drop reordering via the Admin CMS (`/admin`) |
| **Page Lifecycle** | Manual route removal in source code | Live toggle per route via `PageVisibilityTab` & `PageVisibilityGuard` |
| **Registrations & Forms** | External/static links without tracking | Dynamic JSON-schema form builder (`JoinUsTab`) + DB storage + SMTP emails + Google Sheets sync + CSV/XLSX export |
| **Media Delivery** | Unoptimized local assets | CloudFront CDN edge delivery with `VITE_USE_API_MEDIA` local/API switching |
| **Motion & Interactivity** | Static sections | GSAP `ScrollTrigger`, Lenis smooth scroll, Framer Motion, Embla Carousels, and 3D Parallax Tilt stat cards |

*(Legacy before-state screenshots are not stored in this repository; comparison reflects architectural capabilities verified in the codebase.)*

---

## 5. UI/UX Design Philosophy

The visual language balances **institutional credibility** with **contemporary startup energy**, defined in `src/styles.css` and `src/routes/__root.tsx`:

- **Warm Institutional Palette**: Built on OKLCH color tokens featuring a warm cream canvas (`--cream` / `#FFE5CC` to `#FFF7F2` gradients), high-contrast ink foreground (`--ink`), and a signature a-hub orange accent (`#e75710` / `--primary`).
- **Editorial Typography**:
  - **Display & Brand**: `Montserrat` (`--font-display`, `--font-brand`) for bold institutional headings and the `āhub` wordmark.
  - **Body & UI**: `Inter` (`--font-sans`) for clean, legible body copy, tables, and forms.
  - **Expressive Accents**: `Caveat` (`--font-script`) for handwritten highlights.
- **Choreographed Motion with Accessibility**:
  - `useLenis()` (`src/hooks/useLenis.ts`) synchronizes smooth scrolling with `ScrollTrigger.scrollerProxy`, automatically disabling when `prefers-reduced-motion: reduce` is active.
  - `initScrollAnimations()` (`src/lib/scroll.ts`) drives `[data-reveal]`, `[data-animate]`, and `[data-parallax]` elements.
  - `Hero.tsx` respects `prefers-reduced-motion` for its full-viewport (`100svh`) looping background video.
- **Composable Design System**: Built on **47 Radix UI / shadcn primitives** (`src/components/ui/`) paired with custom institutional components such as `SectionHeading` (`src/components/ui-ahub/SectionHeading.tsx`).

---

## 6. Website Features

### Homepage (`src/routes/index.tsx`)
The landing page orchestrates 12 sequential sections inside `<main id="main-content">`:
1. **Hero (`Hero.tsx`)**: Full-viewport (`100svh`) CloudFront video background, dynamic heading/subheading (`usePublicHero`), and CTA to `/ecosystem/infrastructure`.
2. **What We Do (`WhatWeDo.tsx`)**: 4 core pillars (*Business Advisory*, *Mentoring & Training*, *Resources & Market Access*, *Funding & Legal Support*) with cursor-tracking radial orange hover effects.
3. **a-hub Network (`AhubNetwork.tsx`)**: 4 animated impact counters (`100Cr+` Funding Raised, `250+` Startups, `400+` Mentors, `300+` Events) using `useCountUp`, `react-parallax-tilt`, and `framer-motion`.
4. **Portfolio Companies (`PortfolioCompanies.tsx`)**: Interactive showcase of 5 featured startups (*EduEmblem*, *Interview Buddy*, *DreamBot*, *Joora Drones*, *KodeFast*) with founder portraits, funding stage, and key metrics.
5. **Startups Ticker (`StartupsTicker.tsx`)**: Infinite CSS marquee of incubated startup logos.
6. **Incubators Showcase (`IncubatorsShowcase.tsx`)**: Interactive switcher for *āHub*, *AU Element āHub*, *Marine āHub*, and *NASSCOM āHub*.
7. **Latest Events (`LatestEvents.tsx`)**: Auto-playing Embla Carousel with progress bar displaying up to 7 recent events.
8. **Testimonials (`Testimonials.tsx`)**: `LazyMotion`-wrapped Embla Carousel featuring founder and partner quotes.
9. **Mesh Network (`MeshNetwork.tsx`)**: Dual-row opposing-direction partner network marquee.
10. **Associated With (`Partners.tsx`)**: Dual-row opposing-direction institutional partner marquee.
11. **Distinguished Visitors (`DistinguishedVisitors.tsx`)**: Marquee highlighting visiting dignitaries and industry leaders.
12. **Find Us On (`FindUsOn.tsx`)**: 3-column live social embeds for LinkedIn, X (Twitter), and Instagram.

### Implemented Internal Pages (`src/routes/`)

| Pillar | Route | Component | Implemented Functionality |
| :--- | :--- | :--- | :--- |
| **Approach** | `/about/vision-roadmap` | `VisionRoadmapPage` | Vision & Mission cards, strategic roadmap graphic, and yearly milestones (2021–2024). |
| **Approach** | `/approach/operational-model` | `OperationalModelPage` | Operational pillars and structured incubation workflow. |
| **Aspire** | `/startups/startup-portfolio` | `StartupPortfolioPage` | Searchable, filterable (category, funding stage, industry), sortable, paginated directory of 38+ startups + logo marquee. |
| **Aspire** | `/ecosystem/infrastructure` | `InfrastructurePage` | Facility highlights, Embla gallery strip, masonry photo gallery, and lab/workspace details. |
| **Aspire** | `/ecosystem/partners` | `PartnersPage` | Partner With Us CTA, partner logo marquee, and detailed partner cards. |
| **Aspire** | `/ecosystem/investors` | `InvestorsPage` | Invest With Us CTA, investor logo marquee, and featured investor carousel. |
| **Aspire** | `/events/startups-events` | `StartupsEventsPage` | Category filters, Embla featured events carousel, event detail modals, and speaker panels. |
| **Aspire** | `/incubators` | `IncubatorsShowcase` | Standalone incubator showcase page. |
| **Associate** | `/programs/join-us` | `JoinUsPage` | Dynamic config-driven application form backed by `/api/public/join-us/config` and `/submit`. |
| **Associate** | `/programs/pitch-to-us` | `PitchToUsPage` | Startup pitch & deck submission form with evaluation criteria and process steps. |
| **Associate** | `/startups/startup-funding` | `StartupFundingPage` | Associate programs, funding highlights, and searchable startup funding directory. |
| **Associate** | `/students/dashboard` | `StudentDashboardPage` | Student internship dashboard with search, Remote/Hybrid filters, save/apply toggles, and roadmap. |
| **Achieve** | `/achieve/impact` | `ImpactPage` | 9 ecosystem impact metric cards (active startups, graduated, funding, jobs, etc.). |
| **Achieve** | `/about/rewards` | `RewardsPage` | IIC 4.0/5.0 4-star ratings, NIRF Innovation Ranking 2023 carousel, and award lightbox. |
| **Achieve** | `/achieve/reports` | `ReportsPage` | Searchable/filterable AUIC Hub Reports & Startup Reports with PDF download links. |
| **Announcement** | `/events/case-studies` | `CaseStudiesPage` | Startup impact case studies (GNY.AI, GreenJams, InterviewBuddy) with metrics and links. |
| **Announcement** | `/about/press` | `PressPage` | Searchable, tag-filterable press & media coverage cards. |
| **Announcement** | `/events/calendar` | `EventsCalendarPage` | Interactive Shadcn `Calendar` date-picker paired with filtered `ecosystemEvents` and stats. |
| **Announcement** | `/events/event-registration` | `EventRegistrationPage` | Event registration form submitting to the backend API. |
| **Announcement** | `/startups/startup-registration` | `StartupRegistrationPage` | Startup onboarding form with incubation benefits overview. |
| **Announcement** | `/students/internship-registration` | `InternshipRegistrationPage` | Live startup internship listings with detail modals and resume/application submission. |
| **Announcement** | `/startups/blog` | `StartupBlogPage` | Topic browsing, startup journeys, article reader modal, and startup roadmap. |
| **About** | `/about/mentors`, `/ecosystem/mentors`, `/mentors` | `Mentors` | Advisory Council mentor grid with LinkedIn links. |
| **About** | `/about/board` | `Board` | Interactive 3D-offset card carousel of Board members. |
| **About** | `/about/team` | `Team` | Team group banner and individual team member cards. |
| **Dynamic** | `/$section/$slug` | `InternalPageShell` | Catch-all template renderer (`profiles`, `logos`, `timeline`, `gallery`, `form`, `portfolio`, `events`, `blog`, `jobs`, `dashboard`, `calendar`, `login`). |

---

## 7. Website Screenshot Gallery

> **Gallery Status:** Screenshot capture was skipped per project instructions. To populate this gallery later, capture `1920 × 1080` desktop views and `390 × 844` mobile views into `docs/screenshots/` and link them below:

| View | Target Route | Planned Asset Path |
| :--- | :--- | :--- |
| **Homepage Hero** | `/` | `docs/screenshots/home-hero.png` |
| **Homepage Full Overview** | `/` | `docs/screenshots/home-full.png` |
| **Startup Portfolio** | `/startups/startup-portfolio` | `docs/screenshots/startup-portfolio.png` |
| **Infrastructure** | `/ecosystem/infrastructure` | `docs/screenshots/ecosystem-infrastructure.png` |
| **Events Calendar** | `/events/calendar` | `docs/screenshots/events-calendar.png` |
| **Student Dashboard** | `/students/dashboard` | `docs/screenshots/student-dashboard.png` |
| **Admin Login & Dashboard** | `/admin/login`, `/admin` | `docs/screenshots/admin-dashboard.png` |
| **Mobile Responsive View** | `/` (`390 × 844`) | `docs/screenshots/mobile-home.png` |

---

## 8. Admin Dashboard

Located at `admin/ahub_admin_main-main (1)/ahub_admin_main-main`, the Admin Dashboard is a standalone **React 19 + TypeScript + Vite** SPA served under the `/admin/` base path (`port 5174` in development).

### Authentication & Session Management
- **JWT Login (`LoginPage.tsx`)**: Authenticates against `POST /api/v1/auth/login` with email and password, stores `access_token` and `refresh_token` in `localStorage`, purges stale React Query caches, and navigates to `/admin`.
- **Route Guarding (`AdminLayout` in `App.tsx`)**: Validates `access_token` on render and redirects unauthenticated users to `/admin/login`.
- **Automatic Token Refresh (`src/services/api.ts`)**: Axios response interceptor catches `401 Unauthorized`, queues concurrent failed requests, refreshes tokens via `POST /api/v1/auth/refresh`, and replays queued requests seamlessly.

### Navigation & Implemented Management Modules
`AdminSidebar.tsx` organizes **25+ CMS modules** into **Page Visibility** plus **7 collapsible groups**:

1. **Page Visibility (`PageVisibilityTab.tsx`)**: Real-time toggle switches (`PUT /api/v1/page-visibility/{pageKey}`) that control whether individual public routes render or return a 404 via `PageVisibilityGuard` on the public website.
2. **Home Page**:
   - `PortfolioCompaniesTab`: 5 featured portfolio company slots.
   - `IncubatorsTab`: 4 incubator showcase slots (*āHub*, *AU Element āHub*, *Marine āHub*, *NASSCOM āHub*).
   - `LatestEventsTab`: Homepage event carousel CRUD.
   - `TestimonialsTab`, `AssociatedWithTab`, `MeshNetworkTab`, `DistinguishedVisitorsTab`, `FindUsOnTab`: Homepage marquees, testimonials, and social embed cards.
3. **Approach**: `VisionMissionTab` (vision/mission copy & imagery) and `RoadmapMilestoneTab` (roadmap graphic + `@dnd-kit` milestone ordering).
4. **Aspire**: `StartupPortfolioTab` (drag-and-drop startup directory), `InfrastructureTab` (4 image sections: `hero`, `gallery`, `side`, `masonry`), `PartnerTab`, and `StartupEventsTab` (multi-image event galleries + hero collage).
5. **Associate**: `JoinUsTab` (dynamic form builder + submissions viewer/CSV/Excel exporter) and `StartupFundingTab`.
6. **Achieve**: `ImpactTab` (impact metrics), `RewardsTab` (certificate slides), and `ReportsTab` (AUIC Hub & Startup PDF booklets).
7. **Announcement**: `CaseStudyTab`, `PressTab` + `PressPageForm`, `JoinUsTab` (configured for `startup_registration` and `event_registration`), and `InternshipRegistrationTab` (internship listings CRUD + applicant submissions).
8. **About**: `MentorTab`, `BoardTab`, and `TeamTab` + `TeamPageForm` — all supporting image uploads via `ImageUploadField` and drag-and-drop reordering via `@dnd-kit`.

---

## 9. Backend Architecture

Located at `backend/ahub_backend_main-main (1)/ahub_backend_main-main`, the backend is a **FastAPI** application (`main.py`) engineered for high-concurrency async I/O and relational data integrity:

- **Framework & ASGI Server**: FastAPI `0.137.2` served by **Gunicorn `22.0.0`** with **Uvicorn `0.49.0`** workers.
- **Database & Migrations**: **SQLAlchemy `2.0.51`** with **PyMySQL `1.1.1`** connection pooling (`pool_pre_ping=True`, `pool_recycle=3600`, `pool_size=15`, `max_overflow=20`) and **21 Alembic migration scripts** managing **26 relational tables** (`admins`, `board_members`, `case_studies`, `events`, `incubator_cards`, `infrastructure_items`, `impact_metrics`, `internship_listings`, `join_us_form_config`, `join_us_submissions`, `mentors`, `milestones`, `page_sections`, `page_visibility`, `partners`, `press_items`, `press_page`, `roadmaps`, `startups`, `startup_events`, `team_members`, `team_page`, `vision_mission`, `portfolio_companies`, `mesh_network`, `associated_with`, `visitors`, `find_us_on`).
- **Security & Auth**:
  - Password hashing via **bcrypt `5.0.0`** (`app/core/security.py`).
  - Access and refresh JWTs via **python-jose `3.5.0`** (`app/core/jwt_handler.py`).
  - `get_current_admin` (`app/dependencies/auth.py`) verifies Bearer tokens and enforces `AdminStatus.ACTIVE`.
  - Strict CORS rules in `main.py` permitting `localhost`, `*.a-hub.co`, `a-hub.co`, `*.cloudfront.net`, and `*.amplifyapp.com`.
- **Integrations & Media**:
  - **Email Service (`app/services/email_service.py`)**: Sends admin alerts and HTML applicant confirmations with inline logo CID via `smtplib.SMTP` + STARTTLS (with non-blocking log fallback if SMTP is unconfigured).
  - **Google Sheets Service (`app/services/google_sheets_service.py`)**: Appends `join_us` and `incubation` submissions to Google Sheets via `google-api-python-client`.
  - **Media Storage**: Admin upload endpoints store UUID-named files under `uploads/<entity>/` and serve them via FastAPI `StaticFiles` mounted at `/api/public/media`.
- **Automated Test Suite (`tests/`)**: **14 pytest modules** using an isolated in-memory SQLite database with per-test transaction rollbacks (`tests/conftest.py`).

---

## 10. System Architecture Diagrams

### Full-Stack System Architecture

```mermaid
flowchart TB
    User["Public Visitors & Students"]
    AdminUser["a-hub Administrators"]

    subgraph Edge["CDN & Reverse Proxy"]
        CF["AWS CloudFront CDN\n(Media, Video, Assets)"]
        Nginx["Nginx Reverse Proxy\n(Port 80/443, Gzip, Security Headers)"]
    end

    subgraph Clients["Frontend Applications"]
        PublicApp["Public Website\nReact 19 + TanStack Start + Nitro\n(Port 8080)"]
        AdminApp["Admin CMS Dashboard\nReact 19 + Vite SPA\n(/admin/, Port 5174)"]
    end

    subgraph Backend["FastAPI Backend Service (Port 8000)"]
        API["FastAPI + Gunicorn/Uvicorn\n23 Routers & Pydantic v2"]
        Auth["JWT & Bcrypt Middleware\n(get_current_admin)"]
        Uploads["StaticFiles Media\n(/api/public/media)"]
    end

    subgraph Data["Data & External Services"]
        RDS[("MySQL (AWS RDS)\n26 Tables + SSL")]
        SMTP["SMTP Server\n(Confirmation & Alert Emails)"]
        GSheets["Google Sheets API\n(Form Sync)"]
    end

    User --> PublicApp
    AdminUser --> AdminApp
    PublicApp -->|Static Media| CF
    PublicApp -->|GET /api/public/* & POST /submit| Nginx
    AdminApp -->|JWT Auth & CRUD /api/admin/*| Nginx
    Nginx --> API
    API --> Auth
    API --> Uploads
    API --> RDS
    API --> SMTP
    API --> GSheets
```

### Dynamic CMS Content & Page Visibility Data Flow

```mermaid
sequenceDiagram
    actor Admin as a-hub Administrator
    participant AdminUI as Admin Dashboard (/admin)
    participant API as FastAPI Backend
    participant DB as MySQL (AWS RDS)
    participant Guard as PageVisibilityGuard / TanStack Query
    participant PublicUI as Public Website

    Admin->>AdminUI: Edit Startup / Event or Toggle Page Visibility
    AdminUI->>API: PUT /api/admin/startups/{id} or PUT /api/v1/page-visibility/{key} (Bearer JWT)
    API->>API: Verify JWT & AdminStatus.ACTIVE
    API->>DB: Update record in MySQL
    DB-->>API: Commit success
    API-->>AdminUI: 200 OK (Invalidate React Query Cache)

    Note over Guard,PublicUI: Public Visitor Navigates to Route
    PublicUI->>Guard: Request /api/public/page-visibility & /api/public/*
    Guard->>API: GET /api/public/page-visibility & content endpoints
    API->>DB: Query updated rows
    DB-->>API: Return current visibility & content
    API-->>Guard: JSON payload
    alt is_visible === true
        Guard-->>PublicUI: Render updated page with live CMS content
    else is_visible === false
        Guard-->>PublicUI: Render 404 NotFoundView
    end
```

---

## 11. Technology Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Public Frontend** | React `19.2`, TypeScript `5.8`, TanStack Start `1.167`, TanStack Router `1.168`, TanStack Query `5.83`, Nitro, Vite `7.3`, Axios `1.18`, Zod `3.24` |
| **Admin Dashboard** | React `19.2`, TypeScript `~6.0`, React Router DOM `7.18`, TanStack Query `5.101`, Vite `8.1`, `@dnd-kit/core` & `@dnd-kit/sortable`, Axios `1.18` |
| **UI Components & Styling** | Tailwind CSS `v4`, Radix UI (`47` primitives), Lucide React, Recharts, React Hook Form, Sonner, Cmdk, Vaul, React Day Picker |
| **Animation & Motion** | GSAP `3.15` (`ScrollTrigger`, `Draggable`, `InertiaPlugin`), Framer Motion `12.39`, Lenis `1.3`, Embla Carousel `8.6`, React Parallax Tilt |
| **Backend API** | Python `3.11`, FastAPI `0.137`, Starlette `1.3`, Pydantic `2.13`, Uvicorn `0.49`, Gunicorn `22.0`, OpenPyXL `3.1`, Google API Python Client |
| **Database & Migrations** | MySQL (AWS RDS with SSL `global-bundle.pem`), SQLAlchemy `2.0.51`, PyMySQL `1.1.1`, Alembic `1.18.4` |
| **Authentication & Security** | `python-jose` (HS256 Access & Refresh JWTs), `bcrypt` `5.0`, `HTTPBearer`, FastAPI `CORSMiddleware` |
| **Dev Tools & Quality** | ESLint `9.32`, Prettier `3.7`, OxLint `1.69`, Pytest (14 test suites with SQLite `StaticPool` fixtures) |
| **Deployment & CDN** | AWS EC2 (Systemd + Nginx + Docker / Docker Compose), AWS RDS MySQL, AWS CloudFront CDN, Vercel (`vercel.json`), Cloudflare Workers (`wrangler.jsonc`) |

---

## 12. Project Directory Structure

```text
ahub_frontend_main/
├── src/                                  # Public institutional website (TanStack Start + React 19)
│   ├── assets/                           # Local brand logos, team/mentor/startup images & videos
│   ├── components/
│   │   ├── layout/                       # Navbar, Footer, InternalPageShell, PageVisibilityGuard
│   │   ├── sections/                     # 25+ page & homepage section components
│   │   ├── ui/                           # 47 Radix UI / shadcn primitives
│   │   └── ui-ahub/                      # Custom institutional components (SectionHeading)
│   ├── data/                             # Typed static fallback datasets for all public pages
│   ├── hooks/                            # useLenis, useCountUp, usePageVisibility
│   ├── lib/                              # gsap, scroll, media URL resolver, utils, error handling
│   ├── routes/                           # File-based TanStack Router pages (about, achieve, approach, ecosystem, events, programs, startups, students)
│   ├── services/                         # Axios client, publicContentEndpoints, mappers, React Query hooks
│   ├── router.tsx                        # TanStack Router + QueryClient initialization
│   └── styles.css                        # Tailwind v4 & OKLCH design tokens
├── admin/
│   └── ahub_admin_main-main (1)/
│       └── ahub_admin_main-main/         # Standalone Admin CMS SPA (/admin/, Vite port 5174)
│           ├── src/components/admin/     # LoginPage, AdminSidebar, PageVisibilityTab, 18+ CMS modules
│           ├── src/hooks/useCMS.ts       # React Query CRUD & upload hooks
│           ├── src/services/api.ts       # Axios + JWT refresh interceptor
│           └── vite.config.ts            # base: '/admin/', port 5174
├── backend/
│   └── ahub_backend_main-main (1)/
│       └── ahub_backend_main-main/       # FastAPI REST API & Database Layer (port 8000)
│           ├── alembic/                  # 21 Alembic database migration scripts
│           ├── app/
│           │   ├── core/                 # Settings, JWT handler, bcrypt security
│           │   ├── database/             # SQLAlchemy engine, pooling & session dependency
│           │   ├── dependencies/         # get_current_admin Bearer token guard
│           │   ├── models/               # 25 SQLAlchemy model modules (26 tables)
│           │   ├── routers/              # 23 FastAPI routers (/api/public/*, /api/admin/*, /api/v1/*)
│           │   ├── schemas/              # Pydantic v2 validation schemas
│           │   └── services/             # Auth, SMTP email, Google Sheets & entity services
│           ├── scripts/                  # Admin creation & seeding utilities
│           ├── tests/                    # 14 Pytest suites
│           ├── Dockerfile                # Python 3.11 + Gunicorn + RDS SSL bundle
│           ├── docker-compose.yml        # Container orchestration + healthcheck
│           ├── nginx.conf                # Reverse proxy, gzip & security headers
│           └── main.py                   # FastAPI entrypoint, CORS & StaticFiles mount
├── public/                               # Static public assets
├── .env.example                          # Public frontend environment template
├── package.json                          # Frontend dependencies & Vite scripts
├── vercel.json                           # Vercel deployment configuration
├── vite.config.ts                        # TanStack Start, Nitro, Tailwind v4 & /admin proxy
└── wrangler.jsonc                        # Cloudflare Workers configuration
```

---

## 13. API Documentation

*(All `/api/admin/*` and mutating `/api/v1/*` endpoints require `Authorization: Bearer <access_token>` via `get_current_admin` unless noted.)*

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Authenticate active admin and issue access + refresh JWTs | Public |
| `POST` | `/api/v1/auth/refresh` | Validate refresh token and issue new token pair | Public |
| `GET` | `/health` | Backend service health check | Public |

### Public Content Endpoints (`/api/public/*` & `/api/v1/*`)
| Method | Endpoint | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/public/page-visibility` | Retrieve visibility flags for all 22+ public routes | Public |
| `GET` | `/api/public/hero` | Homepage hero heading, subheading, and media | Public |
| `GET` | `/api/public/portfolio-companies` | Featured homepage portfolio companies | Public |
| `GET` | `/api/public/startups-ticker` | Startup logos for the homepage ticker | Public |
| `GET` | `/api/public/incubators` | Showcase data for the 4 a-hub incubators | Public |
| `GET` | `/api/public/events` | Homepage latest events list | Public |
| `GET` | `/api/public/startup-events-list` | Full startup events catalog & galleries | Public |
| `GET` | `/api/public/startup-events-collage` | Hero collage imagery for Startup Events page | Public |
| `GET` | `/api/public/board`, `/mentors`, `/team` | Leadership, Advisory Council, and Team profiles | Public |
| `GET` | `/api/public/partner-items`, `/partners` | Partner directory and ticker logos | Public |
| `GET` | `/api/public/infrastructure` | Infrastructure gallery & lab highlights | Public |
| `GET` | `/api/public/vision-mission`, `/roadmap`, `/milestones` | Vision, Mission, Roadmap image, and yearly milestones | Public |
| `GET` | `/api/public/impact`, `/case-studies`, `/press` | Impact metrics, case studies, and press coverage | Public |
| `GET` | `/api/public/internship-listings` | Non-archived student internship openings | Public |
| `GET` | `/api/public/join-us/config` | Dynamic form schema by `form_type` | Public |
| `POST` | `/api/public/join-us/submit` | Validate & store submission, trigger SMTP email & Google Sheets | Public |

### Admin CMS Endpoints (`/api/admin/*` & `/api/v1/*`)
| Method | Endpoint Group | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `PUT` | `/api/v1/page-visibility/{page_key}` | Toggle public route visibility (`is_visible`) | Admin JWT |
| `GET/POST/PUT/DELETE` | `/api/admin/startups` (+ `/reorder`, `/upload-image`) | Manage startup portfolio & drag-and-drop order | Admin JWT |
| `GET/POST/PUT/DELETE` | `/api/admin/startup-events` (+ `/collage`, `/reorder`, `/upload-image`) | Manage startup events & galleries | Admin JWT |
| `GET/POST/PUT/DELETE` | `/api/admin/board`, `/mentors`, `/team`, `/case-studies`, `/partner-items`, `/infrastructure`, `/milestones`, `/press`, `/impact-metrics`, `/internship-listings` | Full CRUD, image uploads, and ordering for institutional entities | Admin JWT |
| `GET/PUT/DELETE` | `/api/admin/join-us/config`, `/submissions`, `/export/csv`, `/export/excel` | Configure dynamic forms and inspect/export submissions | Admin JWT |
| `PUT` | `/api/admin/sections/{page}/{section_key}` | Update dynamic JSON page sections (Reports, Rewards, Funding) | Admin JWT |
| `POST/PUT/DELETE` | `/api/v1/events`, `/api/v1/incubators`, `/api/v1/companies`, `/api/v1/hero` | Manage v1 homepage & core entities | Admin JWT |

---

## 14. Installation and Setup

### Prerequisites
- **Node.js** `>= 20` and `npm`
- **Python** `3.11+` and `pip`
- **MySQL** `8.0+` (or SQLite for local isolated testing)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ahub_frontend_main
```

### 2. Backend Setup (`backend/`)
```bash
cd "backend/ahub_backend_main-main (1)/ahub_backend_main-main"
python -m venv venv

# Windows PowerShell
.\venv\Scripts\Activate.ps1
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the backend directory (see `.env.production.example` for all options):
```env
DATABASE_URL=mysql+pymysql://db_user:db_password@localhost:3306/ahub_db
SECRET_KEY=replace-with-a-strong-random-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=http://localhost:8080,http://localhost:5174

# Optional Integrations
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=notifications@example.com
SMTP_PASSWORD=your-smtp-password
GOOGLE_SHEETS_CREDENTIALS_JSON=
JOIN_US_SHEET_ID=
INCUBATION_SHEET_ID=
```

Run database migrations, create an admin account, and start the API server:
```bash
alembic upgrade head
python scripts/create_admin.py
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Public Frontend Setup (Root)
Return to the repository root, install dependencies, and configure `.env`:
```bash
cd ../../..
npm install
cp .env.example .env
```

Example `.env` for local development:
```env
VITE_API_URL=http://localhost:8000
VITE_USE_API_MEDIA=true
```

Start the frontend development server (`http://localhost:8080`):
```bash
npm run dev
```

### 4. Admin Dashboard Setup (`admin/`)
```bash
cd "admin/ahub_admin_main-main (1)/ahub_admin_main-main"
npm install
npm run dev
```
The Admin Dashboard will be available at `http://localhost:5174/admin/login`.

### 5. Production Build & Tests
```bash
# Build public frontend (outputs to .output/public)
npm run build

# Build admin dashboard
cd "admin/ahub_admin_main-main (1)/ahub_admin_main-main"
npm run build

# Run backend pytest suite (uses isolated in-memory SQLite)
cd "backend/ahub_backend_main-main (1)/ahub_backend_main-main"
pytest
```

---

## 15. My Contribution

As a **Web Development & Management Intern** at **a-hub (Andhra University Incubation Council)**, I contributed to the design, engineering, and operationalization of this institutional platform alongside the broader a-hub team and leadership:

- **UI/UX Redesign & Information Architecture**: Helped translate a-hub's institutional programs into the 6-pillar navigation structure (`āpproach`, `āspire`, `āssociate`, `āchieve`, `ānnouncement`, `ābout`) and warm-cream/orange design system.
- **Frontend Engineering**: Implemented and maintained responsive React + TypeScript pages, reusable UI sections, interactive directories (Startup Portfolio, Events Calendar, Student Dashboard, Reports), and GSAP/Lenis/Framer Motion interactions.
- **Admin Dashboard & CMS Integration**: Built and integrated administrative management modules with React Query, `@dnd-kit` drag-and-drop reordering, image upload workflows, dynamic form builders, and live `PageVisibilityGuard` controls.
- **Backend & Database Integration**: Connected frontend and admin workflows to FastAPI REST endpoints, SQLAlchemy/MySQL models, Alembic migrations, and CloudFront/API media resolution.
- **Content & Platform Maintenance**: Managed institutional content updates, startup/mentor/event records, and ongoing website maintenance.

*(This platform is the result of collaborative institutional leadership, design feedback, and engineering teamwork at Andhra University Incubation Council.)*

---

## 16. Deployment

- **Public Frontend**: Configured for **Vercel** (`vercel.json` building to `.output/public`), **Cloudflare Workers** (`wrangler.jsonc` with `nodejs_compat`), or **Nitro** Node/edge hosting.
- **Admin Dashboard**: Built as a static SPA with `base: '/admin/'` and routed behind Nginx or dedicated static hosting.
- **Backend API**: Production-ready for **AWS EC2** via **Docker / Docker Compose** (`Dockerfile`, `docker-compose.yml`) or **Systemd + Gunicorn (`4` Uvicorn workers) + Nginx** (`ahub-backend.service`, `nginx.conf`), connecting over SSL (`global-bundle.pem`) to **AWS RDS MySQL**, with static media offloaded to **AWS CloudFront**.

---

## 17. Acknowledgements

- **Andhra University Incubation Council (a-hub)** — Institutional leadership, board members, and operations team for guidance and vision.
- **Incubated Startups, Mentors, Investors, and Student Interns** — For shaping the real-world workflows and ecosystem stories showcased across the platform.
- **Open-Source Ecosystem** — Built with React, TanStack Start/Router/Query, Tailwind CSS, Radix UI, GSAP, Lenis, Framer Motion, FastAPI, SQLAlchemy, and Alembic.
