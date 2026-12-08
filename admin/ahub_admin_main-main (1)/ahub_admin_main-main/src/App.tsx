import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { BoardTab } from '@/components/admin/board/BoardTab';
import { TeamTab } from '@/components/admin/team/TeamTab';
import { MentorTab } from '@/components/admin/mentors/MentorTab';
import { StartupPortfolioTab } from '@/components/admin/startups/StartupPortfolioTab';
import { InfrastructureTab } from '@/components/admin/infrastructure/InfrastructureTab';
import { StartupEventsTab } from '@/components/admin/startup-events/StartupEventsTab';
import { CaseStudyTab } from '@/components/admin/case-studies/CaseStudyTab';
import { PressTab } from '@/components/admin/press/PressTab';
import { VisionMissionTab } from '@/components/admin/vision-rd/VisionMissionTab';
import { RoadmapMilestoneTab } from '@/components/admin/vision-rd/RoadmapMilestoneTab';
import { PartnerTab } from '@/components/admin/partners/PartnerTab';
import { ImpactTab } from '@/components/admin/impact/ImpactTab';
import { JoinUsTab } from '@/components/admin/join-us/JoinUsTab';
import { InternshipRegistrationTab } from '@/components/admin/internship-registration/InternshipRegistrationTab';
import { StartupFundingTab } from '@/components/admin/startup-funding/StartupFundingTab';
import { RewardsTab } from '@/components/admin/rewards/RewardsTab';
import { ReportsTab } from '@/components/admin/reports/ReportsTab';
import { PortfolioCompaniesTab } from '@/components/admin/home/PortfolioCompaniesTab';
import { IncubatorsTab } from '@/components/admin/home/IncubatorsTab';
import { LatestEventsTab } from '@/components/admin/home/LatestEventsTab';
import { TestimonialsTab } from '@/components/admin/home/TestimonialsTab';
import { AssociatedWithTab } from '@/components/admin/home/AssociatedWithTab';
import { MeshNetworkTab } from '@/components/admin/home/MeshNetworkTab';
import { DistinguishedVisitorsTab } from '@/components/admin/home/DistinguishedVisitorsTab';
import { FindUsOnTab } from '@/components/admin/home/FindUsOnTab';
import { LoginPage } from '@/components/admin/LoginPage';
import { PageVisibilityTab } from '@/components/admin/page-visibility/PageVisibilityTab';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { LayoutDashboard, ClipboardList, Users, GraduationCap, BookOpen, Newspaper, Briefcase, Eye, Milestone, Building2, Handshake, UserPlus, FileText, BarChart3, LogOut, Banknote, Trophy, ClipboardCheck, Calendar, Home, Rocket, MessageSquareQuote, Globe, UserCog, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { clearTokens } from '@/services/api';
import { queryClient } from '@/lib/queryClient';

function AdminLayout() {
  const navigate = useNavigate();

  // Reactive token check - reads from localStorage on every render
  const rawToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const token = rawToken && rawToken !== 'undefined' && rawToken !== 'null' && rawToken.trim() !== '' ? rawToken : null;

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    // Clear auth tokens
    clearTokens();
    // Clear ALL cached query data so next login starts fresh
    queryClient.clear();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Content Management System</h1>
            <p className="text-xs text-slate-500">Manage public website content directly.</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            title="Logout"
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function AdminDashboardHome() {
  const cards = [
    { to: '/admin/page-visibility', icon: EyeOff, title: 'Page Visibility', desc: 'Show or hide pages on the public website with toggle switches' },
    { to: '/admin/board', icon: ClipboardList, title: 'Board', desc: 'Manage board members, photos, bios, and LinkedIn links' },
    { to: '/admin/team', icon: Users, title: 'Team Page', desc: 'Edit team members, group photo, and page text' },
    { to: '/admin/mentors', icon: GraduationCap, title: 'Mentors', desc: 'Manage mentors, photos, titles, and LinkedIn profiles' },
    { to: '/admin/case-studies', icon: BookOpen, title: 'Case Studies', desc: 'Manage impact stories and startup journey highlights' },
    { to: '/admin/press', icon: Newspaper, title: 'Press', desc: 'Manage press coverage, media features, and publications' },
    { to: '/admin/vision-mission', icon: Eye, title: 'Vision & Mission', desc: 'Edit vision, mission, heading, description, and images' },
    { to: '/admin/roadmap', icon: Milestone, title: 'Roadmap', desc: 'Manage roadmap image and milestones' },
    { to: '/admin/startups', icon: Briefcase, title: 'Startup Portfolio (Ticker)', desc: 'Manage startup portfolio logo ticker visibility and order' },
    { to: '/admin/home/portfolio-companies', icon: Home, title: 'Portfolio Companies (Home)', desc: 'Manage portfolio company cards shown on the home page' },
    { to: '/admin/home/incubators', icon: Rocket, title: 'Incubators (Home)', desc: 'Manage incubator cards shown on the home page' },
    { to: '/admin/home/latest-events', icon: Calendar, title: 'Latest Events', desc: 'Manage the events carousel shown on the home page' },
    { to: '/admin/home/testimonials', icon: MessageSquareQuote, title: 'Testimonials', desc: 'Manage the testimonials carousel shown on the home page' },
    { to: '/admin/home/partners-mesh-network', icon: Handshake, title: 'Mesh Network', desc: 'Manage partner logos and mesh network cards shown on the home page' },
    { to: '/admin/home/distinguished-visitors', icon: UserCog, title: 'Distinguished Visitors', desc: 'Manage the visitors marquee shown on the home page' },
    { to: '/admin/home/find-us-on', icon: Globe, title: 'Find Us On', desc: 'Manage social media cards shown on the home page' },
    { to: '/admin/infrastructure', icon: Building2, title: 'Infrastructure', desc: 'Manage infrastructure images, gallery, and facilities' },
    { to: '/admin/partners', icon: Handshake, title: 'Partners', desc: 'Manage partner logos, descriptions, and showcase order' },
    { to: '/admin/impact', icon: BarChart3, title: 'Impact', desc: 'Manage impact metrics and achievement numbers' },
    { to: '/admin/join-us', icon: UserPlus, title: 'Join Us', desc: 'Manage Join Us forms, fields, and review submissions' },
    { to: '/admin/pitch-to-us', icon: FileText, title: 'Pitch to Us', desc: 'Manage Pitch to Us forms, fields, and review submissions' },
    { to: '/admin/startup-registration', icon: ClipboardList, title: 'Startup Registration', desc: 'Manage Startup Registration forms, fields, and submissions' },
    { to: '/admin/event-registration', icon: Calendar, title: 'Event Registration', desc: 'Manage Event Registration forms, fields, and submissions' },
    { to: '/admin/internship-registration', icon: ClipboardCheck, title: 'Internship Registration', desc: 'Manage Internship Registration forms, fields, and submissions' },
    { to: '/admin/startup-funding', icon: Banknote, title: 'Startup Funding', desc: 'Manage headers, associate programs, and funded startups' },
    { to: '/admin/rewards', icon: Trophy, title: 'Rewards', desc: 'Manage rewards certificate slides, labels, descriptions, and images' },
    { to: '/admin/reports', icon: FileText, title: 'Reports', desc: 'Manage Startup Reports and AHUB Reports booklets' },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-[#e75710]">
          <LayoutDashboard size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500">Select a section from the sidebar to manage content.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 text-[#e75710]">
              <Icon size={24} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardHome />} />
          <Route path="board" element={<BoardTab />} />
          <Route path="team" element={<TeamTab />} />
          <Route path="mentors" element={<MentorTab />} />
          <Route path="case-studies" element={<CaseStudyTab />} />
          <Route path="press" element={<PressTab />} />
          <Route path="vision-mission" element={<VisionMissionTab />} />
          <Route path="roadmap" element={<RoadmapMilestoneTab />} />
          <Route path="startups" element={<StartupPortfolioTab />} />
          <Route path="home/portfolio-companies" element={<PortfolioCompaniesTab />} />
          <Route path="home/incubators" element={<IncubatorsTab />} />
          <Route path="home/latest-events" element={<LatestEventsTab />} />
          <Route path="home/testimonials" element={<TestimonialsTab />} />
          <Route path="home/associated-with" element={<AssociatedWithTab />} />
          <Route path="home/mesh-network" element={<MeshNetworkTab />} />
          <Route path="home/distinguished-visitors" element={<DistinguishedVisitorsTab />} />
          <Route path="home/find-us-on" element={<FindUsOnTab />} />
          <Route path="infrastructure" element={<InfrastructureTab />} />
          <Route path="startup-events" element={<StartupEventsTab />} />
          <Route path="partners" element={<PartnerTab />} />
          <Route path="impact" element={<ImpactTab />} />
          <Route path="join-us" element={<JoinUsTab />} />
          <Route path="pitch-to-us" element={<JoinUsTab />} />
          <Route path="startup-registration" element={<JoinUsTab />} />
          <Route path="event-registration" element={<JoinUsTab />} />
          <Route path="internship-registration" element={<InternshipRegistrationTab />} />
          <Route path="startup-funding" element={<StartupFundingTab />} />
          <Route path="rewards" element={<RewardsTab />} />
          <Route path="reports" element={<ReportsTab />} />
          <Route path="page-visibility" element={<PageVisibilityTab />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
