export const MOCK_CATEGORIES = [
  { id: "cat-1", name: "Web Development" },
  { id: "cat-2", name: "Design & Creative" },
  { id: "cat-3", name: "Writing & Translation" },
];

export const MOCK_SKILLS: Record<string, { id: string; name: string }[]> = {
  "cat-1": [
    { id: "sk-1", name: "React" },
    { id: "sk-2", name: "Next.js" },
    { id: "sk-3", name: "PostgreSQL" },
    { id: "sk-4", name: "Node.js" },
  ],
  "cat-2": [
    { id: "sk-5", name: "Figma" },
    { id: "sk-6", name: "UI Design" },
    { id: "sk-7", name: "Illustration" },
  ],
  "cat-3": [
    { id: "sk-8", name: "Copywriting" },
    { id: "sk-9", name: "Technical Writing" },
  ],
};

export const MOCK_JOBS = [
  {
    id: "job-1",
    clientId: "client-1",
    title: "Senior Next.js Developer Needed for SaaS",
    description: "We are looking for an experienced Next.js developer to help us build a new B2B SaaS product. You must have deep expertise in App Router, Server Actions, and Supabase integrations. Our timeline is aggressive but we pay well for top talent. The project should take around 3 months to hit MVP.",
    categoryId: "cat-1",
    skills: ["React", "Next.js", "PostgreSQL"],
    budget: 5000,
    clientRating: 4.8,
    createdAt: new Date().toISOString(),
    status: "open",
  },
  {
    id: "job-2",
    clientId: "client-2",
    title: "UI/UX Designer for Mobile App",
    description: "Seeking a talented designer to create the user interface for our upcoming fintech mobile application. You will be responsible for creating wireframes, high-fidelity mockups in Figma, and interactive prototypes. Must have a strong portfolio demonstrating clean, modern aesthetics and understanding of mobile UX principles.",
    categoryId: "cat-2",
    skills: ["Figma", "UI Design"],
    budget: 3000,
    clientRating: 5.0,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    status: "open",
  },
];

export const MOCK_PROPOSALS = [
  {
    id: "prop-1",
    jobId: "job-1",
    freelancerId: "free-1",
    freelancerName: "Alice Smith",
    bidAmount: 4800,
    coverLetter: "I have 5 years of experience building scalable applications with Next.js and Supabase. I've delivered similar SaaS products in the past and can start immediately.",
    status: "pending", // pending, hired, rejected
  },
  {
    id: "prop-2",
    jobId: "job-1",
    freelancerId: "free-2",
    freelancerName: "Bob Jones",
    bidAmount: 5200,
    coverLetter: "I am a full-stack engineer specializing in Next.js. I have reviewed your requirements and believe my expertise aligns perfectly with your goals.",
    status: "pending",
  }
];

export const MOCK_CONTRACTS = [
  {
    id: "contract-1",
    jobId: "job-2",
    clientId: "client-2",
    freelancerId: "free-3",
    freelancerName: "Charlie Brown",
    title: "UI/UX Designer for Mobile App",
    amount: 3000,
    status: "ongoing", // ongoing, done, cancelled
    startDate: new Date(Date.now() - 5 * 86400000).toISOString(),
  }
];

export const MOCK_THREADS = [
  { id: 'thread-1', contactName: 'Charlie Brown', lastMessage: 'I will upload the design files shortly.', updatedAt: new Date(Date.now() - 3600000).toISOString(), unreadCount: 2, avatar: 'C' },
  { id: 'thread-2', contactName: 'Alice Smith', lastMessage: 'Thanks for the proposal!', updatedAt: new Date(Date.now() - 86400000).toISOString(), unreadCount: 0, avatar: 'A' }
];

export const MOCK_MESSAGES = [
  { id: 'msg-1', threadId: 'thread-1', senderId: 'free-3', text: 'Hi, I have started working on the mobile app designs.', createdAt: new Date(Date.now() - 7200000).toISOString(), isMine: false },
  { id: 'msg-2', threadId: 'thread-1', senderId: 'me', text: 'Great! Let me know if you need any brand assets.', createdAt: new Date(Date.now() - 3650000).toISOString(), isMine: true },
  { id: 'msg-3', threadId: 'thread-1', senderId: 'free-3', text: 'I will upload the design files shortly.', createdAt: new Date(Date.now() - 3600000).toISOString(), isMine: false }
];

export const MOCK_PENDING_VERIFICATIONS = [
  { id: 'ver-1', userId: 'user-101', fullName: 'David Lee', submittedAt: new Date(Date.now() - 86400000).toISOString(), documentUrl: '/mock-id-1.jpg' },
  { id: 'ver-2', userId: 'user-102', fullName: 'Sarah Connor', submittedAt: new Date(Date.now() - 43200000).toISOString(), documentUrl: '/mock-id-2.jpg' }
];

export const MOCK_ADMIN_LOGS = [
  { id: 'log-1', eventType: 'ROLE_UPDATE', description: 'Upgraded user-101 to Super Admin', performedBy: 'admin-1', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 'log-2', eventType: 'ID_VERIFIED', description: 'Approved identity for user-99', performedBy: 'admin-2', timestamp: new Date(Date.now() - 7200000).toISOString() }
];

export const MOCK_ARCHIVES = [
  { id: 'arch-1', type: 'user', originalId: 'user-88', backupData: JSON.stringify({ email: 'deleted@test.com', role: 'freelancer', balance: 0 }), deletedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'arch-2', type: 'job', originalId: 'job-55', backupData: JSON.stringify({ title: 'Spam Job', budget: 999999 }), deletedAt: new Date(Date.now() - 172800000).toISOString() }
];
