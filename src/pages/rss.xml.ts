import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { RSS_TITLE } from "../consts";
import { getSortedPosts } from "../lib/content";

export async function GET(context: APIContext) {
    const posts = await getSortedPosts();

    return rss({
        title: RSS_TITLE,
        description: "Articles about my homelab, networking and security.",
        site: context.site!,
        items: posts.map((post) => ({
            title: post.data.title,
            pubDate: post.data.pubDate,
            description: post.data.description,
            link: `/blog/${post.id}/`,
        })),
    });
}
