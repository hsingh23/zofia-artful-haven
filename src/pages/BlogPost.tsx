import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { blogPosts, formatPostDate } from "@/data/blogPosts";
import { parseBlocks, parseLinks } from "@/lib/markdown";
import NotFound from "./NotFound";

const Inline = ({ text }: { text: string }) => (
  <>
    {parseLinks(text).map((part, index) =>
      part.href ? (
        <a key={index} href={part.href} target="_blank" rel="noopener noreferrer" className="link-flowing text-primary">
          {part.text}
        </a>
      ) : (
        part.text
      )
    )}
  </>
);

const BlogPost = () => {
  const { slug } = useParams();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) return <NotFound />;

  // The first block repeats the title, which is already the page heading
  const blocks = parseBlocks(post.content).slice(1);

  return (
    <main className="pt-16">
      <article className="max-w-3xl mx-auto px-4 py-20 space-y-6">
        <Link to="/blog" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="w-4 h-4 mr-1" />
          All posts
        </Link>

        <h1 className="text-4xl lg:text-5xl font-display font-bold leading-tight">{post.title}</h1>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {formatPostDate(post.date)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {post.readTime}
          </span>
        </div>

        {blocks.map((block, index) => {
          if (block.type === "heading") {
            return block.level === 3 ? (
              <h3 key={index} className="text-xl font-display font-semibold pt-2">{block.text}</h3>
            ) : (
              <h2 key={index} className="text-2xl font-display font-bold pt-4">{block.text}</h2>
            );
          }
          if (block.type === "list") {
            return (
              <ul key={index} className="list-disc pl-6 space-y-2 text-muted-foreground leading-relaxed">
                {block.items.map((item) => (
                  <li key={item}><Inline text={item} /></li>
                ))}
              </ul>
            );
          }
          return (
            <p key={index} className="text-lg text-muted-foreground leading-relaxed">
              <Inline text={block.text} />
            </p>
          );
        })}
      </article>
    </main>
  );
};

export default BlogPost;
