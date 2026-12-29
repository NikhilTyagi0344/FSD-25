/**
 * Builds a minimal, syntactically valid single-page PDF buffer in pure Node.js
 * containing the given title and resume summary lines (starts with %PDF-1.4).
 */
export function buildSampleResumePdfBuffer({ studentName, email, rollNumber, branch, skills }) {
  const safeText = (text) =>
    String(text)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')
      .slice(0, 88);

  const lines = [
    `${studentName} — Academic Resume`,
    `Roll Number: ${rollNumber} | Branch: ${branch}`,
    `Email: ${email}`,
    `Key Skills: ${skills.join(', ')}`,
    'Education: B.Tech Computer Science & Engineering (Demonstration Sample)',
    'Projects: Full Stack MERN Applications & Cloud Deployment',
  ];

  const streamOps = [
    'BT',
    '/F1 14 Tf',
    '50 760 Td',
    `(${safeText(lines[0])}) Tj`,
    '/F1 11 Tf',
    ...lines.slice(1).map((line) => `0 -22 Td (${safeText(line)}) Tj`),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${Buffer.byteLength(streamOps, 'ascii')} >> stream\n${streamOps}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'ascii');
}
