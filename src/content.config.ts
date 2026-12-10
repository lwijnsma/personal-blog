import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        pubDate: z.coerce.date(),
        tags: z.array(z.string()).default(["general"]),
        repo: z.string().url().optional(),
    }),
});

const cv = defineCollection({
    loader: glob({ pattern: "cv.md", base: "./src/content" }),
    schema: z.object({
        name: z.string(),
        intro: z.string(),
        work: z.array(
            z.object({
                role: z.string(),
                company: z.string(),
                dates: z.string(),
            }),
        ),
        certifications: z.array(
            z.object({
                name: z.string(),
                date: z.string(),
                url: z.string().url().optional(),
            }),
        ),
        education: z.array(
            z.object({
                degree: z.string(),
                school: z.string(),
                dates: z.string(),
                url: z.string().url().optional(),
            }),
        ),
    }),
});

export const collections = { blog, cv };
