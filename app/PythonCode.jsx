import { useMemo, useRef } from "react";
import Prism from "prismjs/components/prism-core";
import "prismjs/components/prism-python";
import styles from "./PythonCode.module.css";

Prism.languages.insertBefore("python", "punctuation", {
  "function-call": { pattern: /[\p{ID_Start}_][\p{ID_Continue}]*(?=[ \t]*\()/u, alias: "function" },
});

function renderTokens(tokens) {
  return tokens.map((token, index) => {
    if (typeof token === "string") return token;
    const color = styles[token.alias] || styles[token.type];
    return (
      <span className={color} key={index}>
        {Array.isArray(token.content) ? renderTokens(token.content) : token.content}
      </span>
    );
  });
}

function PythonTokens({ code }) {
  return useMemo(() => renderTokens(Prism.tokenize(code, Prism.languages.python)), [code]);
}

export function PythonCode({ children }) {
  return (
    <pre className={`${styles.surface} ${styles.block}`}>
      <code><PythonTokens code={children} /></code>
    </pre>
  );
}

export function PythonEditor({ id, value, ...field }) {
  const highlight = useRef(null);

  function syncScroll({ currentTarget }) {
    const { scrollLeft, scrollTop } = currentTarget;
    highlight.current.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
  }

  return (
    <div className={styles.editor}>
      <label htmlFor={id}>Code Python</label>
      <div className={`${styles.surface} ${styles.field}`}>
        <div className={styles.mirror} aria-hidden="true">
          <pre className={styles.highlight} ref={highlight}><PythonTokens code={value} />{"\u200b"}</pre>
        </div>
        <textarea
          {...field}
          id={id}
          className={styles.input}
          value={value}
          onScroll={syncScroll}
          rows={8}
          wrap="off"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
