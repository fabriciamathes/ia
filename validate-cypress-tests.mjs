#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGET_DIR = path.join(ROOT, "cypress", "e2e", "ui");

const RULES = [
  {
    name: "it() deve conter PRF-Txxx e tags",
    // it('PRF-T123: ...', { tags: '@login' }, () => ...)
    regex: /it\s*\(\s*(['"`])(?:(?!\1).)*PRF-T\d+(?:(?!\1).)*\1\s*,\s*\{\s*tags\s*:\s*(['"`])@[^'"`]+\2\s*\}\s*,/g,
    mustMatchPerFile: true,
  },
  {
    name: "AAA (Arrange/Act/Assert) deve existir",
    regex: /\/\/\s*Arrange[\s\S]*\/\/\s*Act[\s\S]*\/\/\s*Assert/g,
    mustMatchPerFile: true,
  },
];

const BANS = [
  { name: "Não usar var", regex: /\bvar\b/g },
  { name: "Não usar Cypress xpath()", regex: /\bxpath\s*\(/g },
  { name: "Não usar XPath literal (//...)", regex: /(['"`])\s*\/\/[^'"`]+\1/g },

  //Test isolation killers
  { name: "Proibido usar .only", regex: /\b(it|describe|context)\.only\b/g },
  { name: "Proibido usar .skip", regex: /\b(it|describe|context)\.skip\b/g },
  { name: "Proibido usar fit/fdescribe", regex: /\b(fit|fdescribe)\b/g },
  { name: "Proibido usar xit/xdescribe", regex: /\b(xit|xdescribe)\b/g },
];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function isCyTest(file) {
  return (
    file.endsWith(".cy.js") ||
    file.endsWith(".cy.mjs") ||
    file.endsWith(".cy.ts")
  );
}

const files = walk(TARGET_DIR).filter(isCyTest);

if (files.length === 0) {
  console.log(`OK: Nenhum teste encontrado em ${TARGET_DIR}`);
  process.exit(0);
}

let failed = false;
const errors = [];

// --- NOVO: índice global de PRF-T para detectar duplicados ---
/** @type {Map<string, Array<{file: string, line: number, snippet: string}>>} */
const prfIndex = new Map();

// PRF-T aparece tipicamente no título do it; pegamos todas as ocorrências no arquivo
const PRF_REGEX = /\bPRF-T(\d+)\b/g;

function lineNumberAt(content, idx) {
  // conta \n até idx (barato o suficiente pra poucos matches)
  let line = 1;
  for (let i = 0; i < idx; i++) if (content.charCodeAt(i) === 10) line++;
  return line;
}

function snippetAround(content, idx, span = 60) {
  const start = Math.max(0, idx - span);
  const end = Math.min(content.length, idx + span);
  return content.slice(start, end).replace(/\s+/g, " ").trim();
}

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");

  // Regras obrigatórias por arquivo
  for (const rule of RULES) {
    if (rule.mustMatchPerFile) {
      const ok = rule.regex.test(content);
      rule.regex.lastIndex = 0; // reset por causa do /g
      if (!ok) {
        failed = true;
        errors.push(`❌ ${path.relative(ROOT, file)}: ${rule.name}`);
      }
    }
  }

  // Proibições
  for (const ban of BANS) {
    ban.regex.lastIndex = 0;
    let match;
    
    while ((match = ban.regex.exec(content)) !== null) {
      const line = lineNumberAt(content, match.index);
      const column = match.index - content.lastIndexOf("\n", match.index - 1);
      const snippet = snippetAround(content, match.index, 40);
    
      failed = true;
      errors.push(
        `❌ ${path.relative(ROOT, file)}:${line}:${column} → ${ban.name}`
      );
      errors.push(`   ↳ "${snippet}"`);
  }

// --- NOVO: índice global de PRF-T a partir dos títulos de it() ---
/** @type {Map<string, Array<{file: string, line: number, title: string}>>} */
const prfIndex = new Map();

// Captura it('TITULO', ...)
// Nota: heurística simples (funciona bem no padrão do time)
const IT_TITLE_REGEX = /\bit\s*\(\s*(['"`])([\s\S]*?)\1\s*,/g;
const PRF_IN_TITLE_REGEX = /\bPRF-T\d+\b/g;

function lineNumberAt(content, idx) {
  let line = 1;
  for (let i = 0; i < idx; i++) if (content.charCodeAt(i) === 10) line++;
  return line;
}

for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file);

  // ... mantenha aqui as RULES e BANS como já estão ...

  // --- Exigir: todo it tem exatamente 1 PRF-T no título ---
  IT_TITLE_REGEX.lastIndex = 0;
  let itMatch;
  let itCount = 0;

  while ((itMatch = IT_TITLE_REGEX.exec(content)) !== null) {
    itCount++;
    const title = itMatch[2];
    const line = lineNumberAt(content, itMatch.index);

    const prfs = title.match(PRF_IN_TITLE_REGEX) ?? [];

    if (prfs.length === 0) {
      failed = true;
      errors.push(`❌ ${rel}:${line}: it() sem PRF-Txxx no título`);
      continue;
    }

    if (prfs.length > 1) {
      failed = true;
      errors.push(
        `❌ ${rel}:${line}: it() com MAIS de um PRF-T no título (${prfs.join(", ")})`
      );
      continue;
    }

    const id = prfs[0];

    if (!prfIndex.has(id)) prfIndex.set(id, []);
    prfIndex.get(id).push({ file: rel, line, title: title.replace(/\s+/g, " ").trim() });
  }

  // Se o arquivo tem testes mas nenhum it foi encontrado (regex falhou), sinaliza
  if (itCount === 0 && (file.endsWith(".cy.js") || file.endsWith(".cy.ts") || file.endsWith(".cy.mjs"))) {
    // opcional: não falhar, só avisar. Aqui eu falharia pra evitar “teste fantasma”.
    failed = true;
    errors.push(`❌ ${rel}: nenhum it() encontrado (padrão fora do esperado)`);
  }
}

// --- Validar duplicidade global de PRF-T (agora baseado em it titles) ---
for (const [id, occurrences] of prfIndex.entries()) {
  if (occurrences.length > 1) {
    failed = true;
    errors.push(`❌ ID duplicado: ${id}`);
    for (const occ of occurrences) {
      errors.push(`   ↳ ${occ.file}:${occ.line}  "${occ.title}"`);
    }
  }
}

if (failed) {
  console.error("\nFalhou validação mínima de testes Cypress:\n");
  for (const e of errors) console.error(e);
  console.error(
    "\nDica: cada PRF-Txxx deve ser único. Ajuste o ID no título do it().\n"
  );
  process.exit(1);
}

console.log(`OK: Validação mínima passou em ${files.length} arquivo(s).`);
process.exit(0);
