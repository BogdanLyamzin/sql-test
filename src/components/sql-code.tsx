import Prism from "prismjs";
import "prismjs/components/prism-sql";

export function SqlCode({ code }: { code: string }) {
  const html = Prism.highlight(code, Prism.languages.sql, "sql");
  return (
    <div className="sql-block">
      <div className="sql-label">
        <span>SQL</span>
        <span>MySQL 8.x</span>
      </div>
      <pre tabIndex={0} aria-label="SQL-код">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}
