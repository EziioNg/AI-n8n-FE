import { apiClient, ApiError } from "./client";

/**
 * Brief DTOs matching backend
 */
export interface CreateBriefDto {
  gameName: string;
  genre: string;
  platforms: string[];
  description: string;
  ageRange?: number[];
  region?: string;
  playerPersona?: string;
  campaignType: string;
  contentTypes: string[];
  tone: string;
  keyFeatures?: string[];
  competitors?: string;
  specialInstructions?: string;
  socketId?: string;
}

export interface Brief {
  id: string;
  userId: string;
  gameName: string;
  genre: string;
  platforms: string[];
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  updatedAt: string;
  campaignType: string;
  contentTypes: string[];
  description: string;
  ageRange: [number, number];
  region: string;
  playerPersona: string;
  tone: string;
  keyFeatures: string[];
  competitors: string;
  specialInstructions: string;
}

export interface BriefStats {
  totalBriefs: number;
  inProgress: number;
  completed: number;
  failed: number;
  successRate: number;
}

/**
 * Get all briefs for the authenticated user
 * GET /api/briefs?userId=<userId>
 */
export async function getBriefs(userId?: string): Promise<Brief[]> {
  const params = userId ? `?userId=${userId}` : "";
  return apiClient.get<Brief[]>(`/briefs${params}`);
}

/**
 * Get brief stats
 * GET /api/briefs/stats
 */
export async function getBriefStats(): Promise<BriefStats> {
  return apiClient.get<BriefStats>("/briefs/stats");
}

/**
 * Get a single brief by ID
 * GET /api/briefs/:id
 */
export async function getBrief(id: string): Promise<Brief> {
  return apiClient.get<Brief>(`/briefs/${id}`);
}

/**
 * Create a new brief
 * POST /api/briefs
 */
export async function createBrief(dto: CreateBriefDto): Promise<Brief> {
  return apiClient.post<Brief>("/briefs", dto);
}

/**
 * Update a brief
 * PATCH /api/briefs/:id
 */
export async function updateBrief(
  id: string,
  dto: Partial<CreateBriefDto>,
): Promise<Brief> {
  return apiClient.patch<Brief>(`/briefs/${id}`, dto);
}

/**
 * Delete a brief
 * DELETE /api/briefs/:id
 */
export async function deleteBrief(
  id: string,
): Promise<{ deleted: boolean; id: string }> {
  return apiClient.delete<{ deleted: boolean; id: string }>(`/briefs/${id}`);
}

/**
 * Content response from backend
 */
export interface GeneratedContent {
  id: string;
  briefId: string;
  gameName: string;
  genre: string;
  platforms: string[];
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  campaignType: string;
  completedAt: string;
  content: {
    adCopy: any[];
    socialPosts: any[];
    blogArticle: any;
    emailCopy: any;
    videoScript: any;
  };
}

/**
 * Get generated content for a brief
 * GET /api/content/:briefId
 */
export async function getContent(briefId: string): Promise<GeneratedContent> {
  return apiClient.get<GeneratedContent>(`/content/${briefId}`);
}
