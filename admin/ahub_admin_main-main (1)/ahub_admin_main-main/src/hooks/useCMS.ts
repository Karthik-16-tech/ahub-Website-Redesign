import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';

// --- Hero ---
export const useHero = () => {
  return useQuery({
    queryKey: ['hero'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/hero');
      return data;
    },
  });
};

export const useUpdateHero = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.put('/api/v1/hero', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hero'] });
    },
  });
};

// --- Portfolio Companies ---
export const useCompanies = () => {
  return useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/companies');
      return data;
    },
  });
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/v1/companies', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
};

export const useUpdateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await api.put(`/api/v1/companies/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
};

export const useDeleteCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/companies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
};

// --- Incubators ---
export const useIncubators = () => {
  return useQuery({
    queryKey: ['incubators'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/incubators');
      return data;
    },
  });
};

export const useCreateIncubator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/v1/incubators', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incubators'] });
    },
  });
};

export const useUpdateIncubator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await api.put(`/api/v1/incubators/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incubators'] });
    },
  });
};

export const useDeleteIncubator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/incubators/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incubators'] });
    },
  });
};

// --- Events ---
export const useEvents = () => {
  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/events');
      return data;
    },
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await api.post('/api/v1/events', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: Record<string, unknown> }) => {
      const { data } = await api.put(`/api/v1/events/${id}`, formData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

// --- Awards ---
export const useAwards = () => {
  return useQuery({
    queryKey: ['awards'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/awards');
      return data;
    },
  });
};

export const useCreateAward = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/v1/awards', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['awards'] });
    },
  });
};

export const useUpdateAward = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await api.put(`/api/v1/awards/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['awards'] });
    },
  });
};

export const useDeleteAward = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/awards/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['awards'] });
    },
  });
};

// --- Statistics ---
export const useStatistics = () => {
  return useQuery({
    queryKey: ['statistics'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/statistics');
      return data;
    },
  });
};

export const useCreateStatistic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/v1/statistics', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
};

export const useUpdateStatistic = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await api.put(`/api/v1/statistics/${id}`, formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
};

// --- Social Links (localStorage fallback) ---
const SOCIAL_LINKS_KEY = 'ahub_admin_social_links';

const defaultSocialLinks = [
  {
    id: 1,
    name: "LinkedIn",
    username: "A-Hub LinkedIn",
    description: "Professional startup ecosystem updates and innovation insights.",
    href: "https://www.linkedin.com",
    iconName: "Linkedin",
    accent: "from-[#5b0e2d] via-[#8d1d46] to-[#f5d8e0]",
    glow: "bg-[#5b0e2d]/25",
    embed: "https://www.linkedin.com/embed/feed/update/urn:li:share:7478853567030640640",
  },
  {
    id: 2,
    name: "Twitter / X",
    username: "A-Hub Twitter",
    description: "Latest announcements, startup news, and ecosystem highlights.",
    href: "https://x.com",
    iconName: "Twitter",
    accent: "from-slate-900 via-slate-700 to-[#e8edf3]",
    glow: "bg-slate-900/25",
    tweetUrl: "https://twitter.com/ahub1199375/status/2061400902213456017",
  },
  {
    id: 3,
    name: "Instagram",
    username: "A-Hub Instagram",
    description: "Behind the scenes, events, founders, and campus innovation moments.",
    href: "https://www.instagram.com",
    iconName: "Instagram",
    accent: "from-[#5b0e2d] via-[#b53d67] to-[#fdf2f5]",
    glow: "bg-pink-500/20",
    instagramEmbed: "https://www.instagram.com/p/DawhjJgMvvV/",
  },
];

function loadSocialLinks() {
  try {
    const raw = localStorage.getItem(SOCIAL_LINKS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return defaultSocialLinks;
}

function saveSocialLinks(items: any[]) {
  localStorage.setItem(SOCIAL_LINKS_KEY, JSON.stringify(items));
}

function formDataToObject(formData: any) {
  if (formData instanceof URLSearchParams || formData instanceof FormData) {
    return Object.fromEntries(formData.entries());
  }
  return formData;
}

export const useSocialLinks = () => {
  return useQuery({
    queryKey: ['socialLinks'],
    queryFn: async () => {
      try {
        const { data } = await api.get('/api/v1/social-links');
        if (data && data.length > 0) return data;
      } catch {}
      return loadSocialLinks();
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateSocialLink = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: any) => {
      const items = loadSocialLinks();
      const newId = items.length > 0 ? Math.max(...items.map((i: any) => i.id || 0)) + 1 : 1;
      const newItem = { ...formDataToObject(formData), id: newId };
      items.push(newItem);
      saveSocialLinks(items);
      return newItem;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLinks'] });
    },
  });
};

export const useUpdateSocialLink = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: any; formData: any }) => {
      const items = loadSocialLinks();
      const idx = items.findIndex((i: any) => i.id == id);
      if (idx !== -1) {
        items[idx] = { ...items[idx], ...formDataToObject(formData), id: Number(id) };
        saveSocialLinks(items);
        return items[idx];
      }
      return null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLinks'] });
    },
  });
};

export const useDeleteSocialLink = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: any) => {
      const items = loadSocialLinks();
      saveSocialLinks(items.filter((i: any) => i.id != id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialLinks'] });
    },
  });
};

// --- Media ---
export const useMedia = () => {
  return useQuery({
    queryKey: ['media'],
    queryFn: async () => {
      const { data } = await api.get('/api/v1/media');
      return data;
    },
  });
};

export const useUploadMedia = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/v1/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
};

export const useDeleteMedia = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/media/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
};

// --- Board Members ---
export const useBoardMembers = () => {
  return useQuery({
    queryKey: ['boardMembers'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/board');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateBoardMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (memberData: any) => {
      const { data } = await api.post('/api/admin/board', memberData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'board'] });
    },
  });
};

export const useUpdateBoardMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, memberData }: { id: number; memberData: any }) => {
      const { data } = await api.put(`/api/admin/board/${id}`, memberData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'board'] });
    },
  });
};

export const useDeleteBoardMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/board/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'board'] });
    },
  });
};

export const useReorderBoardMembers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/board/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'board'] });
    },
  });
};

export const useUploadBoardMemberImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/board/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Team Members ---
export const useTeamMembers = () => {
  return useQuery({
    queryKey: ['teamMembers'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/team');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (memberData: any) => {
      const { data } = await api.post('/api/admin/team', memberData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'team'] });
    },
  });
};

export const useUpdateTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, memberData }: { id: number; memberData: any }) => {
      const { data } = await api.put(`/api/admin/team/${id}`, memberData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'team'] });
    },
  });
};

export const useDeleteTeamMember = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/team/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'team'] });
    },
  });
};

export const useReorderTeamMembers = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/team/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamMembers'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'team'] });
    },
  });
};

export const useUploadTeamMemberImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/team/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Team Page ---
export const useTeamPage = () => {
  return useQuery({
    queryKey: ['teamPage'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/team-page');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useUpdateTeamPage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (pageData: any) => {
      const { data } = await api.put('/api/admin/team-page', pageData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teamPage'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'teamPage'] });
    },
  });
};

export const useUploadTeamPageImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/team-page/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Mentors ---
export const useMentors = () => {
  return useQuery({
    queryKey: ['mentors'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/mentors');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateMentor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (mentorData: any) => {
      const { data } = await api.post('/api/admin/mentors', mentorData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'mentors'] });
    },
  });
};

export const useUpdateMentor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, mentorData }: { id: number; mentorData: any }) => {
      const { data } = await api.put(`/api/admin/mentors/${id}`, mentorData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'mentors'] });
    },
  });
};

export const useDeleteMentor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/mentors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'mentors'] });
    },
  });
};

export const useReorderMentors = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/mentors/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'mentors'] });
    },
  });
};

export const useUploadMentorImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/mentors/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Case Studies ---
export const useCaseStudies = () => {
  return useQuery({
    queryKey: ['caseStudies'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/case-studies');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateCaseStudy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (studyData: any) => {
      const { data } = await api.post('/api/admin/case-studies', studyData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseStudies'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'caseStudies'] });
    },
  });
};

export const useUpdateCaseStudy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, studyData }: { id: number; studyData: any }) => {
      const { data } = await api.put(`/api/admin/case-studies/${id}`, studyData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseStudies'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'caseStudies'] });
    },
  });
};

export const useDeleteCaseStudy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/case-studies/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseStudies'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'caseStudies'] });
    },
  });
};

export const useReorderCaseStudies = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/case-studies/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caseStudies'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'caseStudies'] });
    },
  });
};

export const useUploadCaseStudyImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/case-studies/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Press ---
export const usePress = () => {
  return useQuery({
    queryKey: ['press'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/press');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreatePressItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemData: any) => {
      const { data } = await api.post('/api/admin/press', itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['press'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'press'] });
    },
  });
};

export const useUpdatePressItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      const { data } = await api.put(`/api/admin/press/${id}`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['press'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'press'] });
    },
  });
};

export const useDeletePressItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/press/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['press'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'press'] });
    },
  });
};

export const useReorderPress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/press/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['press'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'press'] });
    },
  });
};

// --- Press Page ---
export const usePressPage = () => {
  return useQuery({
    queryKey: ['pressPage'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/press-page');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useUpdatePressPage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (pageData: any) => {
      const { data } = await api.put('/api/admin/press-page', pageData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pressPage'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'pressPage'] });
    },
  });
};

// ── Image Upload (Vision/Roadmap/Milestones) ──
export const useUploadVisionRoadmapImage = () => {
  return useMutation({
    mutationFn: async ({ entityType, formData }: { entityType: string; formData: FormData }) => {
      const { data } = await api.post(`/api/admin/vision-roadmap/upload-image/${entityType}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
};

// ── Vision / Mission ──
export const useVisionMission = () => {
  return useQuery({
    queryKey: ['visionMission'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/vision-mission');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useUpdateVisionMission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      const { data } = await api.put(`/api/admin/vision-mission/${id}`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['visionMission'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'visionMission'] });
    },
  });
};

// ── Roadmap ──
export const useRoadmap = () => {
  return useQuery({
    queryKey: ['roadmap'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/roadmap');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useUpdateRoadmap = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      const { data } = await api.put(`/api/admin/roadmap/${id}`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roadmap'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'roadmap'] });
    },
  });
};

// ── Milestones ──
export const useMilestones = () => {
  return useQuery({
    queryKey: ['milestones'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/milestones');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateMilestone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemData: any) => {
      const { data } = await api.post('/api/admin/milestones', itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'milestones'] });
    },
  });
};

export const useUpdateMilestone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      const { data } = await api.put(`/api/admin/milestones/${id}`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'milestones'] });
    },
  });
};

export const useDeleteMilestone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/milestones/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'milestones'] });
    },
  });
};

// ── Startups ──
export const useStartups = () => {
  return useQuery({
    queryKey: ['startups'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/startups');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateStartup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (startupData: any) => {
      const { data } = await api.post('/api/admin/startups', startupData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startups'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupPortfolio'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });
};

export const useUpdateStartup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, startupData }: { id: number; startupData: any }) => {
      const { data } = await api.put(`/api/admin/startups/${id}`, startupData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startups'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupPortfolio'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });
};

export const useDeleteStartup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/startups/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startups'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupPortfolio'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });
};

export const useReorderStartups = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/startups/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startups'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupPortfolio'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });
};

export const useUploadStartupImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/startups/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

export const useReorderMilestones = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/milestones/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'milestones'] });
    },
  });
};

// ── Infrastructure ──
export const useInfrastructureItems = () => {
  return useQuery({
    queryKey: ['infrastructure'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/infrastructure');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateInfrastructureItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemData: any) => {
      const { data } = await api.post('/api/admin/infrastructure', itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['infrastructure'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'infrastructure'] });
    },
  });
};

export const useUpdateInfrastructureItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, itemData }: { id: number; itemData: any }) => {
      const { data } = await api.put(`/api/admin/infrastructure/${id}`, itemData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['infrastructure'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'infrastructure'] });
    },
  });
};

export const useDeleteInfrastructureItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/infrastructure/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['infrastructure'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'infrastructure'] });
    },
  });
};

export const useUploadInfrastructureImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/infrastructure/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
};

export const useReorderInfrastructureItems = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/infrastructure/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['infrastructure'] });
    },
  });
};

// --- Generic Local Storage Logo Managers ---
function createLogoStorageHooks(key: string, queryKey: string, defaultItems: any[] = []) {
  const loadItems = () => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.length > 0) return parsed;
      }
    } catch {}
    return defaultItems;
  };

  const saveItems = (items: any[]) => {
    localStorage.setItem(key, JSON.stringify(items));
  };

  return {
    useList: () => {
      return useQuery({
        queryKey: [queryKey],
        queryFn: async () => loadItems(),
        refetchOnMount: true,
        staleTime: 0,
      });
    },
    useCreate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: async (payload: any) => {
          const items = loadItems();
          const newId = items.length > 0 ? Math.max(...items.map((i: any) => i.id || 0)) + 1 : 1;
          const newItem = { ...payload, id: newId };
          items.push(newItem);
          saveItems(items);
          return newItem;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [queryKey] }),
      });
    },
    useUpdate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: async ({ id, partnerData }: { id: any; partnerData: any }) => {
          const items = loadItems();
          const idx = items.findIndex((i: any) => i.id == id);
          if (idx !== -1) {
            items[idx] = { ...items[idx], ...partnerData, id: Number(id) };
            saveItems(items);
            return items[idx];
          }
          return null;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [queryKey] }),
      });
    },
    useDelete: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: async (id: any) => {
          const items = loadItems();
          saveItems(items.filter((i: any) => i.id != id));
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [queryKey] }),
      });
    },
  };
}

const DEFAULT_MESH_NETWORK_LOGOS = [
  { id: 1, name: "Rosys", logo_url: "/src/assets/partners/rosys.jpg" },
  { id: 2, name: "Sandlogic", logo_url: "/src/assets/partners/sandlogic.jpg" },
  { id: 3, name: "Avanti", logo_url: "/src/assets/partners/avanti.png" },
  { id: 4, name: "Gait Solutions", logo_url: "/src/assets/partners/gait_solutions.png" },
  { id: 5, name: "iCompass", logo_url: "/src/assets/partners/icompass.png" },
  { id: 6, name: "Digifac", logo_url: "/src/assets/partners/digifac.png" },
];

const DEFAULT_ASSOCIATED_WITH_LOGOS = [
  { id: 1, name: "TiE", logo_url: "/src/assets/partners/tie.jpg" },
  { id: 2, name: "Alcove", logo_url: "/src/assets/partners/alcove.jpg" },
  { id: 3, name: "ATPI", logo_url: "/src/assets/partners/atpi.jpg" },
  { id: 4, name: "Avanti", logo_url: "/src/assets/partners/avanti.png" },
  { id: 5, name: "Ministry of Science", logo_url: "/src/assets/partners/ministry of sceince.png" },
  { id: 6, name: "NASSCOM", logo_url: "/src/assets/partners/nasscom.png" },
];

const meshNetworkHooks = createLogoStorageHooks('ahub_admin_mesh_network_data', 'meshNetwork', DEFAULT_MESH_NETWORK_LOGOS);
export const useMeshNetwork = meshNetworkHooks.useList;
export const useCreateMeshNetwork = meshNetworkHooks.useCreate;
export const useUpdateMeshNetwork = meshNetworkHooks.useUpdate;
export const useDeleteMeshNetwork = meshNetworkHooks.useDelete;

const associatedWithHooks = createLogoStorageHooks('ahub_admin_associated_with_data', 'associatedWith', DEFAULT_ASSOCIATED_WITH_LOGOS);
export const useAssociatedWith = associatedWithHooks.useList;
export const useCreateAssociatedWith = associatedWithHooks.useCreate;
export const useUpdateAssociatedWith = associatedWithHooks.useUpdate;
export const useDeleteAssociatedWith = associatedWithHooks.useDelete;

// --- Partners ---
export const usePartners = () => {
  return useQuery({
    queryKey: ['partners'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/partner-items');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreatePartner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (partnerData: any) => {
      const { data } = await api.post('/api/admin/partner-items', partnerData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'partnerItems'] });
    },
  });
};

export const useUpdatePartner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, partnerData }: { id: number; partnerData: any }) => {
      const { data } = await api.put(`/api/admin/partner-items/${id}`, partnerData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'partnerItems'] });
    },
  });
};

export const useDeletePartner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/partner-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'partnerItems'] });
    },
  });
};

export const useReorderPartners = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/partner-items/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'partnerItems'] });
    },
  });
};

export const useUploadPartnerImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/partner-items/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data; // returns { image_url: string }
    },
  });
};

// --- Join Us Form Config ---
export const useJoinUsConfig = (formType: string = "join_us") => {
  return useQuery({
    queryKey: ['joinUsConfig', formType],
    queryFn: async () => {
      const { data } = await api.get(`/api/admin/join-us/config?form_type=${formType}`);
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useUpdateJoinUsConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ formType, configData }: { formType: string; configData: any }) => {
      const { data } = await api.put(`/api/admin/join-us/config?form_type=${formType}`, configData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['joinUsConfig'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'joinUsConfig'] });
    },
  });
};

// --- Join Us Submissions ---
export const useJoinUsSubmissions = (formType: string = "join_us", params?: { search?: string; status?: string; page?: number }) => {
  return useQuery({
    queryKey: ['joinUsSubmissions', formType, params],
    queryFn: async () => {
      const searchParams = new URLSearchParams({ form_type: formType });
      if (params?.search) searchParams.set('search', params.search);
      if (params?.status) searchParams.set('status', params.status);
      if (params?.page) searchParams.set('page', String(params.page));
      const { data } = await api.get(`/api/admin/join-us/submissions?${searchParams}`);
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useDeleteJoinUsSubmission = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/join-us/submissions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['joinUsSubmissions'] });
    },
  });
};

// --- Impact Metrics ---
export const useImpactMetrics = () => {
  return useQuery({
    queryKey: ['impactMetrics'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/impact-metrics');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateImpactMetric = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (metricData: any) => {
      const { data } = await api.post('/api/admin/impact-metrics', metricData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['impactMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'impact'] });
    },
  });
};

export const useUpdateImpactMetric = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, metricData }: { id: number; metricData: any }) => {
      const { data } = await api.put(`/api/admin/impact-metrics/${id}`, metricData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['impactMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'impact'] });
    },
  });
};

export const useDeleteImpactMetric = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/impact-metrics/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['impactMetrics'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'impact'] });
    },
  });
};

// --- Startup Events ---
export const useStartupEvents = () => {
  return useQuery({
    queryKey: ['startupEvents'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/startup-events');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateStartupEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventData: any) => {
      const { data } = await api.post('/api/admin/startup-events', eventData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startupEvents'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupEvents'] });
    },
  });
};

export const useUpdateStartupEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, eventData }: { id: number; eventData: any }) => {
      const { data } = await api.put(`/api/admin/startup-events/${id}`, eventData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startupEvents'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupEvents'] });
    },
  });
};

export const useDeleteStartupEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/admin/startup-events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startupEvents'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupEvents'] });
    },
  });
};

export const useUploadStartupEventImage = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/startup-events/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
};

export const useReorderStartupEvents = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: number; order: number }[]) => {
      const { data } = await api.put('/api/admin/startup-events/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startupEvents'] });
    },
  });
};

export const useStartupEventsCollage = () => {
  return useQuery({
    queryKey: ['startupEventsCollage'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/startup-events/collage');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useUpdateStartupEventsCollage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (collageData: { main?: string; card1?: string; card2?: string; card3?: string }) => {
      const { data } = await api.put('/api/admin/startup-events/collage', collageData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['startupEventsCollage'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'startupEventsCollage'] });
    },
  });
};

export const usePageSection = (page: string, sectionKey: string) => {
  return useQuery({
    queryKey: ['section', page, sectionKey],
    queryFn: async () => {
      const { data } = await api.get(`/api/admin/sections/${page}/${sectionKey}`);
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useUpdatePageSection = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ page, sectionKey, payload }: { page: string; sectionKey: string; payload: any }) => {
      const { data } = await api.put(`/api/admin/sections/${page}/${sectionKey}`, payload);
      return data;
    },
    onSuccess: (_, { page, sectionKey }) => {
      queryClient.invalidateQueries({ queryKey: ['section', page, sectionKey] });
      queryClient.invalidateQueries({ queryKey: ['public', sectionKey] });
    },
  });
};

// --- Internship Listings ---
export const useInternshipListings = () => {
  return useQuery({
    queryKey: ['internshipListings'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/internship-listings');
      return data;
    },
    refetchOnMount: true,
    staleTime: 0,
    retry: 1,
  });
};

export const useCreateInternshipListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (listingData: any) => {
      const { data } = await api.post('/api/admin/internship-listings', listingData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internshipListings'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipRegistration'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipListings'] });
    },
  });
};

export const useUpdateInternshipListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, listingData }: { id: string; listingData: any }) => {
      const { data } = await api.put(`/api/admin/internship-listings/${id}`, listingData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internshipListings'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipRegistration'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipListings'] });
    },
  });
};

export const useDeleteInternshipListing = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/admin/internship-listings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internshipListings'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipRegistration'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipListings'] });
    },
  });
};

export const useReorderInternshipListings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: string; order: number }[]) => {
      const { data } = await api.put('/api/admin/internship-listings/reorder', items);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internshipListings'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipRegistration'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'internshipListings'] });
    },
  });
};

export const useUploadInternshipLogo = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/api/admin/internship-listings/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
};

// --- Testimonials (localStorage only, no backend) ---
const TESTIMONIALS_KEY = 'ahub_admin_testimonials';

const defaultTestimonials = [
  {
    id: 1,
    name: "N. R. Narayana Murthy",
    role: "Founder & Former CEO",
    company: "Infosys",
    text: "The infrastructure support and industry connections we gained through A-Hub accelerated our growth by at least two years.",
    rating: 5,
    image: "src/assets/visitors/naryana murthy.png",
  },
  {
    id: 2,
    name: "Natarajan Chandrasekaran",
    role: "Executive Chairman",
    company: "Tata Sons",
    text: "What you have today is quite impressive considering that you achieved it in less than two years.",
    rating: 5,
    image: "src/assets/testimonals/Natrajan_chnadra sekaran.png",
  },
];

function loadTestimonials() {
  try {
    const raw = localStorage.getItem(TESTIMONIALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.map((item: any) => {
        const defaultItem = defaultTestimonials.find(d => d.id === item.id);
        if (defaultItem && (!item.image || item.image === "")) {
          return { ...item, image: defaultItem.image };
        }
        return item;
      });
    }
  } catch {}
  return defaultTestimonials;
}

function saveTestimonials(items: any[]) {
  localStorage.setItem(TESTIMONIALS_KEY, JSON.stringify(items));
}

export const useTestimonials = () => {
  return useQuery({
    queryKey: ['testimonials'],
    queryFn: async () => loadTestimonials(),
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (testimonialData: any) => {
      const items = loadTestimonials();
      const newId = items.length > 0 ? Math.max(...items.map((i: any) => i.id || 0)) + 1 : 1;
      const newItem = { ...testimonialData, id: newId };
      items.push(newItem);
      saveTestimonials(items);
      return newItem;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });
};

export const useUpdateTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, testimonialData }: { id: number; testimonialData: any }) => {
      const items = loadTestimonials();
      const idx = items.findIndex((i: any) => i.id === id);
      if (idx === -1) throw new Error('Testimonial not found');
      items[idx] = { ...items[idx], ...testimonialData, id };
      saveTestimonials(items);
      return items[idx];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });
};

export const useDeleteTestimonial = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const items = loadTestimonials();
      saveTestimonials(items.filter((i: any) => i.id !== id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });
};

// --- Distinguished Visitors (localStorage only, no backend) ---
const VISITORS_KEY = 'ahub_admin_visitors';

const defaultVisitors = [
  { id: 1, name: "Natarajan Chandrasekaran", role: "Executive Chairman", org: "Tata Sons", image: "src/assets/testimonals/Natrajan_chnadra sekaran.png" },
  { id: 2, name: "Mats Viberg", role: "Vice Chancellor", org: "Blekinge Institute of Technology", image: "src/assets/visitors/mats viberg.jpeg" },
  { id: 3, name: "Malcolm Byrne", role: "Senator", org: "Senate of Ireland", image: "src/assets/visitors/malcolm Byrne.jpg" },
  { id: 4, name: "Dr. Lawrence Jones", role: "Programme Director", org: "Wageningen University", image: "src/assets/visitors/dr lawrence jones.jpeg" },
  { id: 5, name: "N. R. Narayana Murthy", role: "Founder & Former CEO", org: "Infosys", image: "src/assets/visitors/naryana murthy.png" },
  { id: 6, name: "G. Malikarjuna Rao", role: "Chairman", org: "GMR Group", image: "src/assets/visitors/G malikarjuna rao.jpg" },
  { id: 7, name: "Carmelo Rosa", role: "Director", org: "UD FDA", image: "src/assets/visitors/carmelo rosa.jpg" },
];

function loadVisitors() {
  try {
    const raw = localStorage.getItem(VISITORS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.map((item: any) => {
        const defaultItem = defaultVisitors.find(d => d.id === item.id);
        if (defaultItem && (!item.image || item.image === "")) {
          return { ...item, image: defaultItem.image };
        }
        return item;
      });
    }
  } catch {}
  return defaultVisitors;
}

function saveVisitors(items: any[]) {
  localStorage.setItem(VISITORS_KEY, JSON.stringify(items));
}

export const useDistinguishedVisitors = () => {
  return useQuery({
    queryKey: ['distinguishedVisitors'],
    queryFn: async () => loadVisitors(),
    refetchOnMount: true,
    staleTime: 0,
  });
};

export const useCreateVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (visitorData: any) => {
      const items = loadVisitors();
      const newId = items.length > 0 ? Math.max(...items.map((i: any) => i.id || 0)) + 1 : 1;
      const newItem = { ...visitorData, id: newId };
      items.push(newItem);
      saveVisitors(items);
      return newItem;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['distinguishedVisitors'] });
    },
  });
};

export const useUpdateVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, visitorData }: { id: number; visitorData: any }) => {
      const items = loadVisitors();
      const idx = items.findIndex((i: any) => i.id === id);
      if (idx === -1) throw new Error('Visitor not found');
      items[idx] = { ...items[idx], ...visitorData, id };
      saveVisitors(items);
      return items[idx];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['distinguishedVisitors'] });
    },
  });
};

export const useDeleteVisitor = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const items = loadVisitors();
      saveVisitors(items.filter((i: any) => i.id !== id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['distinguishedVisitors'] });
    },
  });
};

// --- Page Visibility ---
export type PageVisibilityItem = {
  page_key: string;
  is_visible: boolean;
};

export const usePageVisibility = () => {
  return useQuery<PageVisibilityItem[]>({
    queryKey: ['pageVisibility'],
    queryFn: async () => {
      const { data } = await api.get('/api/public/page-visibility');
      return data;
    },
  });
};

export const useUpdatePageVisibility = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ pageKey, isVisible }: { pageKey: string; isVisible: boolean }) => {
      const { data } = await api.put(`/api/v1/page-visibility/${pageKey}`, {
        is_visible: isVisible,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pageVisibility'] });
    },
  });
};
