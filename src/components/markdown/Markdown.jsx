// Reusable components for react-markdown with consistent styling
export const markdownComponents = {
  // Headings
  h1: ({ children, ...props }) => (
    <h1 className="mb-4 text-2xl font-bold text-inherit" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2 className="mb-3 text-xl font-semibold text-inherit" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="mb-2 text-lg font-medium text-inherit" {...props}>
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4 className="mb-2 text-base font-medium text-inherit" {...props}>
      {children}
    </h4>
  ),
  h5: ({ children, ...props }) => (
    <h5 className="mb-2 text-sm font-medium text-inherit" {...props}>
      {children}
    </h5>
  ),
  h6: ({ children, ...props }) => (
    <h6 className="mb-2 text-sm font-medium text-inherit" {...props}>
      {children}
    </h6>
  ),

  // Text
  p: ({ children, ...props }) => (
    <p className="mb-4 leading-relaxed text-inherit" {...props}>
      {children}
    </p>
  ),

  // Links
  a: ({ children, href, ...props }) => (
    <a
      href={href}
      className="underline transition-colors text-inherit hover:opacity-80"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children}
    </a>
  ),

  // Lists
  ul: ({ children, ...props }) => (
    <ul className="mb-4 ml-6 list-disc text-inherit" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol className="mb-4 ml-6 list-decimal text-inherit" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="mb-1" {...props}>
      {children}
    </li>
  ),

  // Blockquote
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="pl-4 mb-4 ml-2 italic border-l-4 border-border text-inherit opacity-70"
      {...props}
    >
      {children}
    </blockquote>
  ),

  // Code
  code: ({ children, className, ...props }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code
          className="bg-secondary/20 text-inherit px-1 py-0.5 rounded text-sm font-mono"
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code
        className="block p-4 mb-4 overflow-x-auto font-mono text-sm rounded-md bg-secondary/10 text-inherit"
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children, ...props }) => (
    <pre className="p-4 mb-4 overflow-x-auto rounded-md bg-secondary/10" {...props}>
      {children}
    </pre>
  ),

  // Tables
  table: ({ children, ...props }) => (
    <div className="mb-4 overflow-x-auto">
      <table className="min-w-full border border-collapse border-border" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }) => (
    <th
      className="px-4 py-2 font-medium text-left border border-border bg-muted text-inherit"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td className="px-4 py-2 border border-border text-inherit" {...props}>
      {children}
    </td>
  ),

  // Horizontal rule
  hr: ({ ...props }) => <hr className="my-6 border-t border-border" {...props} />,

  // Strong and emphasis
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-inherit" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic text-inherit" {...props}>
      {children}
    </em>
  ),
};
