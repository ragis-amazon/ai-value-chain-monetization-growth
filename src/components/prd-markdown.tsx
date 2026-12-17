import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function headingText(children: React.ReactNode): string {
  if (typeof children === 'string') return children;
  if (Array.isArray(children)) return children.map(headingText).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    return headingText((children as { props: { children?: React.ReactNode } }).props.children);
  }
  return String(children ?? '');
}

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mt-2 mb-6 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => {
    const text = headingText(children);
    const id = slugify(text);
    return (
      <h2
        id={id}
        className="mt-10 mb-3 scroll-mt-28 border-b border-gray-200 pb-2 text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl"
      >
        <a href={`#${id}`} className="no-underline hover:underline">
          {children}
        </a>
      </h2>
    );
  },
  h3: ({ children }) => {
    const text = headingText(children);
    const id = slugify(text);
    return (
      <h3
        id={id}
        className="mt-8 mb-2 scroll-mt-28 text-lg font-semibold tracking-tight text-gray-900"
      >
        <a href={`#${id}`} className="no-underline hover:underline">
          {children}
        </a>
      </h3>
    );
  },
  h4: ({ children }) => (
    <h4 className="mt-6 mb-2 text-base font-semibold text-gray-900">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="my-3 text-[15px] leading-7 text-gray-700">{children}</p>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-2 hover:text-indigo-800 hover:decoration-indigo-400"
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1.5 pl-6 text-[15px] leading-7 text-gray-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1.5 pl-6 text-[15px] leading-7 text-gray-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-4 border-l-4 border-indigo-200 bg-indigo-50/60 px-4 py-3 text-[15px] leading-7 text-gray-700 [&_p]:my-1">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8 border-gray-200" />,
  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
  em: ({ children }) => <em className="italic text-gray-800">{children}</em>,
  code: ({ className, children }) => {
    const isBlock = typeof className === 'string' && className.includes('language-');
    if (isBlock) {
      return <code className={className}>{children}</code>;
    }
    return (
      <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[13px] text-gray-800">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-lg border border-gray-200 bg-gray-950 px-4 py-3 font-mono text-[13px] leading-6 text-gray-100">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-5 overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-gray-700">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-gray-50 text-gray-900">{children}</thead>,
  tbody: ({ children }) => <tbody className="divide-y divide-gray-100">{children}</tbody>,
  tr: ({ children }) => <tr className="even:bg-gray-50/70">{children}</tr>,
  th: ({ children }) => (
    <th className="border-b border-gray-200 px-3 py-2.5 font-semibold">{children}</th>
  ),
  td: ({ children }) => <td className="px-3 py-2.5 align-top">{children}</td>,
};

export function PrdMarkdown({ content }: { content: string }) {
  return (
    <div className="prd-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
