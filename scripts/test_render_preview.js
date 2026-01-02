// Standalone test harness for renderPreview logic
function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function formatInline(text) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
function renderPreviewStandalone(content) {
  if (!content || !String(content).trim()) return '<p class="muted">Nothing to preview</p>';
  const blocks = String(content).split(/\n\n+/);
  const out = [];
  blocks.forEach((block) => {
    if (/^```/.test(block)) {
      const code = block.replace(/^```\s*|\s*```$/g, '');
      out.push(`<pre><code>${escapeHtml(code)}</code></pre>`);
      return;
    }
    const lines = block.split(/\n/);
    const headerMatch = lines[0].match(/^(#{1,6})\s+(.+)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      out.push(`<h${level}>${escapeHtml(headerMatch[2])}</h${level}>`);
      return;
    }
    const isUnordered = lines.every(l => /^\s*[-*+]\s+/.test(l));
    const isOrdered = lines.every(l => /^\s*\d+\.\s+/.test(l));
    if (isUnordered || isOrdered) {
      const items = lines.map((l) => {
        if (isUnordered) {
          const content = l.replace(/^\s*[-*+]\s+/, '');
          return `<li>${formatInline(escapeHtml(content))}</li>`;
        }
        const content = l.replace(/^\s*\d+\.\s+/, '');
        return `<li>${formatInline(escapeHtml(content))}</li>`;
      }).join('');
      out.push(isUnordered ? `<ul>${items}</ul>` : `<ol>${items}</ol>`);
      return;
    }
    const p = lines.map(l => escapeHtml(l)).join('<br>');
    out.push(`<p>${formatInline(p)}</p>`);
  });
  return out.join('\n');
}

const tests = [
  {name: 'h1', input: '# Title', expect: '<h1>Title</h1>'},
  {name: 'h2', input: '## Subtitle', expect: '<h2>Subtitle</h2>'},
  {name: 'ul', input: '- one\n- two', expect: '<ul><li>one</li><li>two</li></ul>'},
  {name: 'ol', input: '1. first\n2. second', expect: '<ol><li>first</li><li>second</li></ol>'},
  {name: 'mixed', input: '# Header\n\n- Item1\n- Item2\n\nParagraph', expect: 'Header and list present'},
];

tests.forEach(t => {
  const out = renderPreviewStandalone(t.input);
  const ok = out.indexOf(t.expect) !== -1 || (t.name === 'mixed' && /<h1>Header<\/h1>/.test(out) && /<ul>/.test(out));
  console.log(t.name, ok ? 'PASS' : 'FAIL');
  console.log('input:\n', t.input);
  console.log('output:\n', out);
  console.log('---');
});
