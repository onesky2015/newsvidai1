import z from "zod";

// User types
export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().optional(),
  picture_url: z.string().optional(),
  subscription_tier: z.enum(['free', 'basic', 'pro']).default('free'),
  subscription_expires_at: z.string().nullable(),
  video_credits_remaining: z.number().default(5),
  created_at: z.string(),
  updated_at: z.string(),
});

export type User = z.infer<typeof UserSchema>;

// Project types
export const ProjectStatusSchema = z.enum([
  'created',
  'analyzing', 
  'summarizing',
  'generating_script',
  'generating_video',
  'completed',
  'failed'
]);

export const SentimentSchema = z.enum(['positive', 'negative', 'neutral']);

export const ProjectSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  title: z.string(),
  news_url: z.string().optional(),
  news_topic: z.string().optional(),
  status: ProjectStatusSchema,
  summary: z.string().optional(),
  script: z.string().optional(),
  video_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  duration: z.number().optional(),
  sentiment: SentimentSchema.optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Project = z.infer<typeof ProjectSchema>;
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;
export type Sentiment = z.infer<typeof SentimentSchema>;

// API request schemas
export const CreateProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  news_url: z.string().url().optional(),
  news_topic: z.string().min(1).optional(),
}).refine(data => data.news_url || data.news_topic, {
  message: "Either news URL or topic is required"
});

export type CreateProjectRequest = z.infer<typeof CreateProjectSchema>;
