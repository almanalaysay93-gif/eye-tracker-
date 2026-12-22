import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RULES_PATH = path.join(ROOT, 'architecture-rules.json');

const JS_TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const CSS_EXTS = new Set(['.css', '.scss']);
const SOURCE_EXTS = new Set([...JS_TS_EXTS, ...CSS_EXTS]);
const DIST_SCAN_EXTS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.css',
  '.txt',
  '.xml',
  '.json',
  '.webmanifest',
  '.svg',
]);
const RESOLVE_EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css'];

function toPosix(filePath) {
  return filePath.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

function relToRoot(absPath) {
  return toPosix(path.relative(ROOT, absPath));
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function globToRegExp(pattern) {
  const normalized = toPosix(pattern);
  let regexStr = '^';
  let i = 0;
  while (i < normalized.length) {
    if (normalized.startsWith('/**/', i)) {
      regexStr += '(?:/|/.+/)';
      i += 4;
    } else if (i === 0 && normalized.startsWith('**/', i)) {
      regexStr += '(?:.+/)?';
      i += 3;
    } else if (normalized.startsWith('/**', i) && i + 3 === normalized.length) {
      regexStr += '(?:/.*)';
      i += 3;
    } else if (normalized.startsWith('**', i)) {
      regexStr += '.*';
      i += 2;
    } else if (normalized[i] === '*') {
      regexStr += '[^/]*';
      i += 1;
    } else {
      regexStr += escapeRegExp(normalized[i]);
      i += 1;
    }
  }
  regexStr += '$';
  return new RegExp(regexStr);
}

const globCache = new Map();

function matchesGlob(filePath, pattern) {
  const normFile = toPosix(filePath);
  const normPat = toPosix(pattern);
  if (normFile === normPat) {
    return true;
  }
  let re = globCache.get(normPat);
  if (!re) {
    re = globToRegExp(normPat);
    globCache.set(normPat, re);
  }
  return re.test(normFile);
}

function matchesAnyGlob(filePath, patterns) {
  return patterns.some((pat) => matchesGlob(filePath, pat));
}

function walkDir(dirPath, options = {}) {
  const results = [];
  if (!fs.existsSync(dirPath)) {
    return results;
  }
  const { extensions = null, ignoreDirs = new Set(['node_modules', '.git']) } = options;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) {
        continue;
      }
      results.push(...walkDir(path.join(dirPath, entry.name), options));
    } else if (entry.isFile()) {
      const fullPath = path.join(dirPath, entry.name);
      if (!extensions || extensions.has(path.extname(entry.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

function loadRules() {
  if (!fs.existsSync(RULES_PATH)) {
    throw new Error(`Missing architecture-rules.json at ${RULES_PATH}`);
  }
  return JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));
}

function getScriptKind(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.tsx':
      return ts.ScriptKind.TSX;
    case '.ts':
      return ts.ScriptKind.TS;
    case '.jsx':
      return ts.ScriptKind.JSX;
    default:
      return ts.ScriptKind.JS;
  }
}

function getLineNumber(sourceFile, pos) {
  return sourceFile.getLineAndCharacterOfPosition(pos).line + 1;
}

function isImportMeta(node) {
  return (
    ts.isMetaProperty(node) &&
    node.keywordToken === ts.SyntaxKind.ImportKeyword &&
    node.name.text === 'meta'
  );
}

function isImportMetaEnv(node) {
  return (
    ts.isPropertyAccessExpression(node) &&
    node.name.text === 'env' &&
    isImportMeta(node.expression)
  );
}

function isProcessEnv(node) {
  return (
    ts.isPropertyAccessExpression(node) &&
    node.name.text === 'env' &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === 'process'
  );
}

function extractJsTsMetadata(relFile, content) {
  const sf = ts.createSourceFile(
    relFile,
    content,
    ts.ScriptTarget.Latest,
    true,
    getScriptKind(relFile),
  );

  const imports = [];
  const envKeys = [];

  function recordImport(specifier, mode, node) {
    if (!specifier || typeof specifier !== 'string') {
      return;
    }
    imports.push({
      specifier,
      mode,
      line: getLineNumber(sf, node.getStart(sf)),
    });
  }

  function recordEnvKey(key, node) {
    if (typeof key === 'string' && key.startsWith('VITE_')) {
      envKeys.push({
        key,
        line: getLineNumber(sf, node.getStart(sf)),
      });
    }
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const mode = node.importClause?.isTypeOnly ? 'type-only' : 'static';
      recordImport(node.moduleSpecifier.text, mode, node);
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const mode = node.isTypeOnly ? 'type-only' : 'barrel-reexport';
      recordImport(node.moduleSpecifier.text, mode, node);
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      recordImport(node.argument.literal.text, 'type-only', node);
    } else if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments.length >= 1) {
        const arg = node.arguments[0];
        if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) {
          recordImport(arg.text, 'dynamic-import', node);
        } else if (ts.isTemplateExpression(arg)) {
          const headText = arg.head.text;
          if (headText) {
            recordImport(`${headText}*`, 'dynamic-import', node);
          }
        }
      } else if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'glob' &&
        isImportMeta(node.expression.expression) &&
        node.arguments.length >= 1
      ) {
        const firstArg = node.arguments[0];
        const extractGlobArg = (expr) => {
          if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
            if (!expr.text.startsWith('!')) {
              recordImport(expr.text, 'import-meta-glob', expr);
            }
          }
        };
        if (ts.isArrayLiteralExpression(firstArg)) {
          for (const elem of firstArg.elements) {
            extractGlobArg(elem);
          }
        } else {
          extractGlobArg(firstArg);
        }
      } else if (
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'require' &&
        node.arguments.length >= 1
      ) {
        const arg = node.arguments[0];
        if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) {
          recordImport(arg.text, 'static', node);
        }
      }
    } else if (ts.isPropertyAccessExpression(node)) {
      if (isImportMetaEnv(node.expression) || isProcessEnv(node.expression)) {
        recordEnvKey(node.name.text, node);
      }
    } else if (ts.isElementAccessExpression(node)) {
      if (
        (isImportMetaEnv(node.expression) || isProcessEnv(node.expression)) &&
        node.argumentExpression &&
        (ts.isStringLiteral(node.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(node.argumentExpression))
      ) {
        recordEnvKey(node.argumentExpression.text, node);
      }
    } else if (ts.isInterfaceDeclaration(node) && node.name.text === 'ImportMetaEnv') {
      for (const member of node.members) {
        if (ts.isPropertySignature(member) && member.name) {
          const propName = ts.isIdentifier(member.name)
            ? member.name.text
            : ts.isStringLiteral(member.name)
              ? member.name.text
              : null;
          if (propName) {
            recordEnvKey(propName, member);
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);
  return { imports, envKeys };
}

function stripCssCommentsPreserveLines(content) {
  let out = '';
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  while (i < content.length) {
    const ch = content[i];
    const next = content[i + 1];
    if (!inSingle && !inDouble && ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < content.length) {
        if (content[i] === '*' && content[i + 1] === '/') {
          out += '  ';
          i += 2;
          break;
        }
        out += content[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      continue;
    }
    if (!inDouble && ch === "'" && content[i - 1] !== '\\') {
      inSingle = !inSingle;
    } else if (!inSingle && ch === '"' && content[i - 1] !== '\\') {
      inDouble = !inDouble;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function extractCssImports(content) {
  const stripped = stripCssCommentsPreserveLines(content);
  const imports = [];
  const re = /@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?/g;
  let match;
  while ((match = re.exec(stripped)) !== null) {
    const specifier = match[2].trim();
    if (/^https?:\/\//i.test(specifier) || specifier.startsWith('//')) {
      continue;
    }
    const line = stripped.slice(0, match.index).split('\n').length;
    imports.push({ specifier, mode: 'css-import', line });
  }
  return imports;
}

function buildAliasEntries(pathAliases) {
  const entries = [];
  for (const [aliasPattern, targetPattern] of Object.entries(pathAliases ?? {})) {
    const hasWildcard = aliasPattern.endsWith('/*') && targetPattern.endsWith('/*');
    if (hasWildcard) {
      entries.push({
        prefix: aliasPattern.slice(0, -1),
        bare: aliasPattern.slice(0, -2),
        targetPrefix: toPosix(targetPattern.slice(0, -1)),
        targetBare: toPosix(targetPattern.slice(0, -2)),
      });
    } else {
      entries.push({
        prefix: aliasPattern,
        bare: aliasPattern,
        targetPrefix: toPosix(targetPattern),
        targetBare: toPosix(targetPattern),
      });
    }
  }
  return entries;
}

function tryResolveExistingFile(relCandidate) {
  const absCandidate = path.resolve(ROOT, relCandidate);
  if (fs.existsSync(absCandidate) && fs.statSync(absCandidate).isFile()) {
    return relToRoot(absCandidate);
  }
  for (const ext of RESOLVE_EXTS) {
    const withExt = `${absCandidate}${ext}`;
    if (fs.existsSync(withExt) && fs.statSync(withExt).isFile()) {
      return relToRoot(withExt);
    }
  }
  if (fs.existsSync(absCandidate) && fs.statSync(absCandidate).isDirectory()) {
    for (const ext of RESOLVE_EXTS) {
      const idx = path.join(absCandidate, `index${ext}`);
      if (fs.existsSync(idx) && fs.statSync(idx).isFile()) {
        return relToRoot(idx);
      }
    }
  }
  return null;
}

function resolveSpecifier(fromRelFile, rawSpecifier, rules, aliasEntries) {
  const cleanSpec = rawSpecifier.split('?')[0].split('#')[0];
  let isAlias = false;
  let candidateRel = null;

  for (const entry of aliasEntries) {
    if (cleanSpec.startsWith(entry.prefix)) {
      isAlias = true;
      candidateRel = `${entry.targetPrefix}${cleanSpec.slice(entry.prefix.length)}`;
      break;
    }
    if (cleanSpec === entry.bare) {
      isAlias = true;
      candidateRel = entry.targetBare;
      break;
    }
  }

  if (candidateRel === null) {
    if (cleanSpec.startsWith('./') || cleanSpec.startsWith('../') || cleanSpec === '.' || cleanSpec === '..') {
      const fromDir = path.posix.dirname(toPosix(fromRelFile));
      candidateRel = path.posix.normalize(path.posix.join(fromDir, cleanSpec));
    } else if (cleanSpec.startsWith('/')) {
      candidateRel = toPosix(cleanSpec);
    } else if (
      cleanSpec.startsWith('src/') ||
      cleanSpec.startsWith('apps-script/') ||
      cleanSpec === 'apps-script'
    ) {
      candidateRel = toPosix(cleanSpec);
    } else {
      return { kind: 'external', packageSpec: cleanSpec, isAlias: false };
    }
  }

  candidateRel = toPosix(candidateRel);

  if (candidateRel.includes('*')) {
    return {
      kind: 'glob',
      pattern: candidateRel,
      isAlias,
    };
  }

  const existing = tryResolveExistingFile(candidateRel);
  if (existing) {
    return { kind: 'local', target: existing, isAlias };
  }

  const featureRoot = toPosix(rules.featureRoot ?? 'src/features');
  const featureBarrelMatch = candidateRel.match(
    new RegExp(`^${escapeRegExp(featureRoot)}/([^/]+)(?:/index)?$`),
  );
  if (featureBarrelMatch) {
    return {
      kind: 'local',
      target: `${featureRoot}/${featureBarrelMatch[1]}/index.ts`,
      isAlias,
    };
  }

  return { kind: 'local', target: candidateRel, isAlias };
}

function getFeatureName(relFile, rules) {
  const featureRoot = toPosix(rules.featureRoot ?? 'src/features');
  const prefix = `${featureRoot}/`;
  if (!relFile.startsWith(prefix)) {
    return null;
  }
  const rest = relFile.slice(prefix.length);
  const slashIdx = rest.indexOf('/');
  return slashIdx === -1 ? rest : rest.slice(0, slashIdx);
}

function isInRoots(relFile, roots) {
  return (roots ?? []).some((root) => {
    const norm = toPosix(root);
    return relFile === norm || relFile.startsWith(`${norm}/`);
  });
}

function isServerOnlyTarget(targetPath, rawSpec, rules) {
  const serverPatterns = rules.serverOnly ?? [];
  if (matchesAnyGlob(targetPath, serverPatterns)) {
    return true;
  }
  if (
    targetPath === 'apps-script' ||
    targetPath.startsWith('apps-script/') ||
    /(?:^|\/)apps-script(?:\/|$)/.test(toPosix(rawSpec))
  ) {
    return true;
  }
  return false;
}

function findDependencyDirectionAllowed(fromRelFile, rules) {
  const dirMap = rules.dependencyDirection ?? {};
  for (const [sourceGlob, allowedTargets] of Object.entries(dirMap)) {
    if (matchesGlob(fromRelFile, sourceGlob)) {
      return allowedTargets;
    }
  }
  if (fromRelFile === 'src/main.tsx' && dirMap['src/app/**']) {
    return dirMap['src/app/**'];
  }
  return null;
}

function detectCycles(graph) {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map();
  const stack = [];
  const seenCanonical = new Set();
  const cycles = [];

  const nodes = [...graph.keys()].sort();

  function dfs(u) {
    color.set(u, GRAY);
    stack.push(u);
    const neighbors = [...(graph.get(u) ?? [])].sort();
    for (const v of neighbors) {
      const state = color.get(v) ?? WHITE;
      if (state === GRAY) {
        const idx = stack.indexOf(v);
        if (idx !== -1) {
          const cycleNodes = stack.slice(idx);
          let minIdx = 0;
          for (let i = 1; i < cycleNodes.length; i += 1) {
            if (cycleNodes[i] < cycleNodes[minIdx]) {
              minIdx = i;
            }
          }
          const rotated = [...cycleNodes.slice(minIdx), ...cycleNodes.slice(0, minIdx)];
          const key = rotated.join(' -> ');
          if (!seenCanonical.has(key)) {
            seenCanonical.add(key);
            cycles.push([...rotated, rotated[0]]);
          }
        }
      } else if (state === WHITE && graph.has(v)) {
        dfs(v);
      }
    }
    stack.pop();
    color.set(u, BLACK);
  }

  for (const node of nodes) {
    if ((color.get(node) ?? WHITE) === WHITE) {
      dfs(node);
    }
  }

  return cycles;
}

function scanTextForForbiddenPatterns(relFile, content, patterns, violations, scopeLabel) {
  const lines = content.split(/\r?\n/);
  for (const pattern of patterns) {
    const needle = pattern.toLowerCase();
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].toLowerCase().includes(needle)) {
        violations.push({
          rule: 'forbiddenClientBundlePatterns',
          file: relFile,
          line: i + 1,
          message: `Forbidden pattern "${pattern}" found in ${scopeLabel} file`,
        });
      }
    }
  }
}

function scanEnvFiles(rules, violations) {
  const allowlist = new Set(rules.publicClientEnvAllowlist ?? []);
  const forbiddenPatterns = rules.forbiddenClientBundlePatterns ?? [];
  const envCandidates = [
    '.env.example',
    '.env',
    '.env.local',
    '.env.development',
    '.env.production',
  ];

  for (const envName of envCandidates) {
    const absPath = path.join(ROOT, envName);
    if (!fs.existsSync(absPath)) {
      continue;
    }
    const content = fs.readFileSync(absPath, 'utf8');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed.startsWith('#')) {
        continue;
      }
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) {
        continue;
      }
      const key = trimmed.slice(0, eqIdx).trim();
      if (key.startsWith('VITE_') && !allowlist.has(key)) {
        violations.push({
          rule: 'publicClientEnvAllowlist',
          file: envName,
          line: i + 1,
          message: `Unallowlisted VITE_* environment variable "${key}" (allowed: ${[...allowlist].join(', ')})`,
        });
      }
    }
    if (envName === '.env.example') {
      scanTextForForbiddenPatterns(envName, content, forbiddenPatterns, violations, 'env-template');
    }
  }
}

function checkDistArtifacts(rules, violations) {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    return;
  }

  const forbiddenPatterns = rules.forbiddenClientBundlePatterns ?? [];
  const allDistFiles = walkDir(distDir, { ignoreDirs: new Set(['.git']) });

  for (const absFile of allDistFiles) {
    const relFile = relToRoot(absFile);
    const ext = path.extname(absFile).toLowerCase();

    if (/(?:^|\/)apps-script(?:\/|$)/i.test(relFile)) {
      violations.push({
        rule: 'serverOnly',
        file: relFile,
        line: 1,
        message: 'Server-only apps-script artifact emitted into dist/',
      });
    }

    if (ext === '.map') {
      continue;
    }

    if (!DIST_SCAN_EXTS.has(ext)) {
      continue;
    }

    const content = fs.readFileSync(absFile, 'utf8');
    scanTextForForbiddenPatterns(relFile, content, forbiddenPatterns, violations, 'dist');

    if (ext === '.js' || ext === '.mjs' || ext === '.cjs' || ext === '.css') {
      if (/[/*]\s*#\s*sourceMappingURL=/i.test(content)) {
        violations.push({
          rule: 'hiddenSourceMaps',
          file: relFile,
          line: 1,
          message: 'Client bundle references sourceMappingURL (build.sourcemap must remain hidden)',
        });
      }
    }
  }

  const routeToHtml = {
    '/': path.join(distDir, 'index.html'),
    '/refer': path.join(distDir, 'refer', 'index.html'),
    '/thank-you': path.join(distDir, 'thank-you', 'index.html'),
  };

  function collectStaticJsReachable(entryAbsPaths) {
    const visited = new Set();
    const queue = [...entryAbsPaths];
    const staticImportRe = /(?:^|[;,\s}])(?:import|export)\s*(?:[^"'`]*?\sfrom\s*)?['"](\.\.?\/[^'"]+\.js)['"]/g;
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current) || !fs.existsSync(current)) {
        continue;
      }
      visited.add(current);
      const jsContent = fs.readFileSync(current, 'utf8');
      let m;
      staticImportRe.lastIndex = 0;
      while ((m = staticImportRe.exec(jsContent)) !== null) {
        const nextAbs = path.resolve(path.dirname(current), m[1]);
        if (!visited.has(nextAbs) && fs.existsSync(nextAbs)) {
          queue.push(nextAbs);
        }
      }
    }
    return [...visited];
  }

  for (const [ruleName, cfg] of Object.entries(rules.bundleIsolation ?? {})) {
    const pkgChunkRe = new RegExp(`(?:^|/)${escapeRegExp(cfg.package)}(?:[-.]|/)`, 'i');
    for (const route of cfg.forbiddenRoutes ?? []) {
      const htmlPath = routeToHtml[route];
      if (!htmlPath || !fs.existsSync(htmlPath)) {
        continue;
      }
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      const assetRefs = [];
      const refRe = /<(?:script|link)\b[^>]*(?:src|href)=['"]([^'"]+\.js)['"][^>]*>/gi;
      let m;
      while ((m = refRe.exec(htmlContent)) !== null) {
        const tag = m[0];
        if (tag.toLowerCase().startsWith('<link') && !/rel=['"]modulepreload['"]/i.test(tag)) {
          continue;
        }
        const refPath = m[1].replace(/^\/+/, '');
        assetRefs.push(path.join(distDir, refPath));
      }
      const reachable = collectStaticJsReachable(assetRefs);
      for (const chunkAbs of reachable) {
        const chunkRel = relToRoot(chunkAbs);
        if (pkgChunkRe.test(path.basename(chunkAbs))) {
          violations.push({
            rule: `bundleIsolation.${ruleName}`,
            file: relToRoot(htmlPath),
            line: 1,
            message: `Forbidden route "${route}" statically links isolated package chunk "${chunkRel}" (${cfg.package})`,
          });
        }
      }
    }

    const manifestPath = path.join(distDir, '.vite', 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        for (const [entryKey, entryVal] of Object.entries(manifest)) {
          const isAllowedEntry = matchesAnyGlob(toPosix(entryKey), cfg.allowedImporters ?? []);
          if (!isAllowedEntry && Array.isArray(entryVal.imports)) {
            for (const imp of entryVal.imports) {
              const targetFile = manifest[imp]?.file ?? imp;
              if (pkgChunkRe.test(path.basename(String(targetFile)))) {
                violations.push({
                  rule: `bundleIsolation.${ruleName}`,
                  file: 'dist/.vite/manifest.json',
                  line: 1,
                  message: `Manifest entry "${entryKey}" statically imports isolated package chunk "${targetFile}" (${cfg.package})`,
                });
              }
            }
          }
        }
      } catch {
        // Ignore malformed optional manifest
      }
    }
  }
}

function main() {
  const rules = loadRules();
  const aliasEntries = buildAliasEntries(rules.pathAliases);
  const violations = [];
  const graph = new Map();

  const srcDir = path.join(ROOT, 'src');
  const srcFilesAbs = walkDir(srcDir, { extensions: SOURCE_EXTS });
  const allSrcRelFiles = srcFilesAbs.map(relToRoot);

  const publicEntrypoints = new Set((rules.publicEntrypoints ?? []).map(toPosix));
  const allowlistEnv = new Set(rules.publicClientEnvAllowlist ?? []);
  const forbiddenPatterns = rules.forbiddenClientBundlePatterns ?? [];

  function validateLocalDependency(fromRel, targetRel, rawSpec, mode, line, isAlias) {
    const modeLabel = isAlias ? `alias+${mode}` : mode;
    let reportedSpecific = false;

    if (rules.forbidServerImportInClient && isServerOnlyTarget(targetRel, rawSpec, rules)) {
      violations.push({
        rule: 'serverOnly',
        file: fromRel,
        line,
        message: `Client file imports server-only target "${rawSpec}" -> "${targetRel}" (${modeLabel})`,
      });
      reportedSpecific = true;
    }

    const fromFeature = getFeatureName(fromRel, rules);
    const toFeature = getFeatureName(targetRel, rules);
    const fromShared = isInRoots(fromRel, rules.sharedRoots);
    const toApp = isInRoots(targetRel, rules.compositionRoots) || targetRel === 'src/main.tsx';

    if (rules.forbidCrossFeatureImports && fromFeature && toFeature && fromFeature !== toFeature) {
      violations.push({
        rule: 'forbidCrossFeatureImports',
        file: fromRel,
        line,
        message: `Cross-feature import "${fromFeature} -> ${toFeature}" via "${rawSpec}" (${modeLabel})`,
      });
      reportedSpecific = true;
    }

    if (rules.forbidSharedToFeatureImports && fromShared && toFeature) {
      violations.push({
        rule: 'forbidSharedToFeatureImports',
        file: fromRel,
        line,
        message: `Upward dependency "src/shared -> src/features/${toFeature}" via "${rawSpec}" (${modeLabel})`,
      });
      reportedSpecific = true;
    }

    if (rules.forbidSharedToAppImports && fromShared && toApp) {
      violations.push({
        rule: 'forbidSharedToAppImports',
        file: fromRel,
        line,
        message: `Upward dependency "src/shared -> ${targetRel}" via "${rawSpec}" (${modeLabel})`,
      });
      reportedSpecific = true;
    }

    if (
      rules.forbidDeepFeatureImports &&
      toFeature &&
      fromFeature !== toFeature &&
      !publicEntrypoints.has(targetRel)
    ) {
      violations.push({
        rule: 'forbidDeepFeatureImports',
        file: fromRel,
        line,
        message: `Deep feature import "${targetRel}" bypasses public entrypoint "src/features/${toFeature}/index.ts" (${modeLabel})`,
      });
      reportedSpecific = true;
    }

    if (!reportedSpecific) {
      const allowedTargets = findDependencyDirectionAllowed(fromRel, rules);
      if (allowedTargets && !matchesAnyGlob(targetRel, allowedTargets)) {
        violations.push({
          rule: 'dependencyDirection',
          file: fromRel,
          line,
          message: `Disallowed dependency "${fromRel} -> ${targetRel}" via "${rawSpec}" (${modeLabel})`,
        });
      }
    }
  }

  for (const absFile of srcFilesAbs) {
    const relFile = relToRoot(absFile);
    const ext = path.extname(absFile).toLowerCase();
    const content = fs.readFileSync(absFile, 'utf8');

    if (!graph.has(relFile)) {
      graph.set(relFile, new Set());
    }

    scanTextForForbiddenPatterns(relFile, content, forbiddenPatterns, violations, 'src');

    let imports = [];
    if (JS_TS_EXTS.has(ext)) {
      const meta = extractJsTsMetadata(relFile, content);
      imports = meta.imports;
      for (const envRef of meta.envKeys) {
        if (!allowlistEnv.has(envRef.key)) {
          violations.push({
            rule: 'publicClientEnvAllowlist',
            file: relFile,
            line: envRef.line,
            message: `Unallowlisted VITE_* env reference "${envRef.key}" (allowed: ${[...allowlistEnv].join(', ')})`,
          });
        }
      }
    } else if (CSS_EXTS.has(ext)) {
      imports = extractCssImports(content);
    }

    for (const imp of imports) {
      const resolved = resolveSpecifier(relFile, imp.specifier, rules, aliasEntries);

      if (resolved.kind === 'external') {
        if (rules.forbidServerImportInClient && isServerOnlyTarget(resolved.packageSpec, imp.specifier, rules)) {
          violations.push({
            rule: 'serverOnly',
            file: relFile,
            line: imp.line,
            message: `Client file imports server-only module "${imp.specifier}"`,
          });
        }

        for (const [ruleName, cfg] of Object.entries(rules.bundleIsolation ?? {})) {
          const pkg = cfg.package;
          if (resolved.packageSpec === pkg || resolved.packageSpec.startsWith(`${pkg}/`)) {
            const allowedImporter = matchesAnyGlob(relFile, cfg.allowedImporters ?? []);
            if (!allowedImporter) {
              violations.push({
                rule: `bundleIsolation.${ruleName}`,
                file: relFile,
                line: imp.line,
                message: `Package "${pkg}" is only allowed inside [${(cfg.allowedImporters ?? []).join(', ')}]`,
              });
            } else if (
              cfg.requireDynamicImport &&
              imp.mode !== 'dynamic-import' &&
              imp.mode !== 'type-only'
            ) {
              violations.push({
                rule: `bundleIsolation.${ruleName}`,
                file: relFile,
                line: imp.line,
                message: `Package "${pkg}" must be imported dynamically via import('${pkg}'), found ${imp.mode}`,
              });
            }
          }
        }
        continue;
      }

      if (resolved.kind === 'glob') {
        const matchedFiles = allSrcRelFiles.filter((candidate) =>
          matchesGlob(candidate, resolved.pattern),
        );
        if (matchedFiles.length > 0) {
          for (const matchedTarget of matchedFiles) {
            validateLocalDependency(
              relFile,
              matchedTarget,
              imp.specifier,
              imp.mode,
              imp.line,
              resolved.isAlias,
            );
            graph.get(relFile).add(matchedTarget);
          }
        } else {
          validateLocalDependency(
            relFile,
            resolved.pattern,
            imp.specifier,
            imp.mode,
            imp.line,
            resolved.isAlias,
          );
        }
        continue;
      }

      validateLocalDependency(
        relFile,
        resolved.target,
        imp.specifier,
        imp.mode,
        imp.line,
        resolved.isAlias,
      );
      graph.get(relFile).add(resolved.target);
    }
  }

  if (rules.forbidCycles) {
    const cycles = detectCycles(graph);
    for (const cycle of cycles) {
      violations.push({
        rule: 'forbidCycles',
        file: cycle[0],
        line: 1,
        message: `Circular dependency detected: ${cycle.join(' -> ')}`,
      });
    }
  }

  const indexHtmlPath = path.join(ROOT, 'index.html');
  if (fs.existsSync(indexHtmlPath)) {
    scanTextForForbiddenPatterns(
      'index.html',
      fs.readFileSync(indexHtmlPath, 'utf8'),
      forbiddenPatterns,
      violations,
      'index.html',
    );
  }

  const publicDir = path.join(ROOT, 'public');
  if (fs.existsSync(publicDir)) {
    const publicFiles = walkDir(publicDir, { ignoreDirs: new Set(['.git']) });
    for (const absPub of publicFiles) {
      const ext = path.extname(absPub).toLowerCase();
      if (ext && !DIST_SCAN_EXTS.has(ext) && ext !== '.md' && ext !== '.license') {
        continue;
      }
      scanTextForForbiddenPatterns(
        relToRoot(absPub),
        fs.readFileSync(absPub, 'utf8'),
        forbiddenPatterns,
        violations,
        'public',
      );
    }
  }

  scanEnvFiles(rules, violations);
  checkDistArtifacts(rules, violations);

  if (violations.length > 0) {
    console.error(`lint:architecture FAILED with ${violations.length} violation(s):`);
    for (const v of violations) {
      console.error(`  [${v.rule}] ${v.file}:${v.line} - ${v.message}`);
    }
    process.exit(1);
  }

  console.log(
    `lint:architecture PASSED (${srcFilesAbs.length} src file(s) checked, 0 boundary/cycle/secret/env violations).`,
  );
}

main();
