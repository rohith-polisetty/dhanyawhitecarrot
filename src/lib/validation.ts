import { JobType, SectionType } from "@prisma/client";
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const brandingSchema = z.object({
  name: z.string().min(2),
  tagline: z.string().max(140).optional().or(z.literal("")),
  about: z.string().min(20),
  cultureVideoUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean(),
  brandingConfig: z.object({
    primaryColor: z.string().regex(/^#([a-fA-F0-9]{6})$/),
    secondaryColor: z.string().regex(/^#([a-fA-F0-9]{6})$/),
    logoUrl: z.string().optional().or(z.literal("")),
    bannerUrl: z.string().optional().or(z.literal(""))
  })
});

export const jobSchema = z.object({
  title: z.string().min(3),
  location: z.string().min(2),
  type: z.nativeEnum(JobType),
  description: z.string().min(20),
  isPublished: z.boolean().default(true)
});

export const sectionSchema = z.object({
  id: z.string().optional(),
  type: z.nativeEnum(SectionType),
  title: z.string().min(2),
  order: z.number().int().positive().optional(),
  isVisible: z.boolean().default(true),
  content: z.object({
    body: z.string().min(10),
    ctaLabel: z.string().optional(),
    ctaHref: z.string().optional()
  })
});

export const sectionsCollectionSchema = z.object({
  sections: z.array(sectionSchema).max(20)
});

export const reorderSectionsSchema = z.object({
  sectionIds: z.array(z.string()).min(1)
});

export const publicJobFiltersSchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  type: z.nativeEnum(JobType).optional()
});
