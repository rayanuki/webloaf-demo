// The product name is always written in lowercase, in the brand color.
export const Brand = () => <span className="text-brand-dark">webloaf</span>

// The whole word only: not inside an email, web address or a name like WEBLOAF_ENV_UA.
const NAME = /(?<![\w.@/%-])(webloaf)(?![\w.@%-])/i

// Turns "…Webloaf…" in plain text into JSX with the name styled.
export function brandify(text) {
  if (typeof text !== 'string') return text
  return text.split(NAME).map((part, i) => (i % 2 ? <Brand key={i} /> : part))
}
