import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";

export const BLOG_PATH = "src/content/posts";
export const TEST_POST_PATH = "test";

const POST_PATTERNS = [
  `${BLOG_PATH}/**/[^_]*.{md,mdx}`,
  `${TEST_POST_PATH}/**/[^_]*.{md,mdx}`,
];

const posts = defineCollection({
  loader: glob({ pattern: POST_PATTERNS, base: "." }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(config.site.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
    }),
});

/**
 * 个人页时间轴的条目。
 * 页面只展示到「年」，month 仅用于同一年内的排序。
 */
const timeline = defineCollection({
  loader: glob({
    pattern: "**/[^._]*.{md,mdx}",
    base: "./src/content/timeline",
  }),
  schema: z.object({
    year: z.number().int().min(1900).max(2199),
    month: z.number().int().min(1).max(12).optional(),
    /** 首页同年排序权重：正整数，越小越靠前；不填则排最后。 */
    priority: z.number().int().positive().optional(),
    title: z.string(),
    /** 自由文本标签，仅用于卡片展示；新增类型无需修改 schema。 */
    type: z.string().min(1),
    /** 附加说明，例如专利号、会议名、时间段 */
    meta: z.string().optional(),
    summary: z.string().optional(),
    tags: z.array(z.string()).default([]),
    links: z
      .array(z.object({ label: z.string(), url: z.string() }))
      .default([]),
  }),
});

export const collections = { posts, timeline };
