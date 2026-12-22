import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RULES_PATH = path.join(ROOT, 'architecture-rules.json');

const CSS_EXTS = new Set(['.css', '.scss']);
const JS_TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const GLSL_EXTS = new Set(['.glsl', '.vert', '.frag']);
const ALL_TOKEN_EXTS = new Set([...CSS_EXTS, ...JS_TS_EXTS, ...GLSL_EXTS]);

const NON_COLOR_JSX_ATTRS = new Set([
  'id',
  'href',
  'htmlFor',
  'clipPath',
  'mask',
  'filter',
  'aria-labelledby',
  'aria-describedby',
  'aria-controls',
  'aria-owns',
  'aria-activedescendant',
]);

const COLOR_PROP_NAMES = new Set([
  'color',
  'background',
  'backgroundColor',
  'borderColor',
  'outlineColor',
  'fill',
  'stroke',
  'stopColor',
  'emissive',
  'specular',
  'attenuationColor',
  'groundColor',
  'skyColor',
]);

const LENGTH_UNIT_RE =
  /(?<![a-zA-Z0-9_-])[+-]?(?:\d+\.?\d*|\.\d+)(px|rem|em|ch|ex|vh|vw|vmin|vmax|dvh|dvw|svh|svw|lvh|lvw|cm|mm|in|pt|pc)\b/gi;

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
  return (patterns ?? []).some((pat) => matchesGlob(filePath, pat));
}

function walkDir(dirPath, extensions) {
  const results = [];
  if (!fs.existsSync(dirPath)) {
    return results;
  }
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') {
        continue;
      }
      results.push(...walkDir(path.join(dirPath, entry.name), extensions));
    } else if (entry.isFile()) {
      const fullPath = path.join(dirPath, entry.name);
      if (extensions.has(path.extname(entry.name).toLowerCase())) {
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

function kebabToCamel(prop) {
  return prop.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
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

function parseCssDeclarations(strippedContent) {
  const declarations = [];
  let i = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  let inSingle = false;
  let inDouble = false;
  let declStart = 0;

  while (i < strippedContent.length) {
    const ch = strippedContent[i];
    if (!inDouble && ch === "'" && strippedContent[i - 1] !== '\\') {
      inSingle = !inSingle;
      i += 1;
      continue;
    }
    if (!inSingle && ch === '"' && strippedContent[i - 1] !== '\\') {
      inDouble = !inDouble;
      i += 1;
      continue;
    }
    if (inSingle || inDouble) {
      i += 1;
      continue;
    }

    if (ch === '(') {
      parenDepth += 1;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
    } else if (ch === '{' && parenDepth === 0) {
      braceDepth += 1;
      declStart = i + 1;
    } else if (ch === '}' && parenDepth === 0) {
      if (braceDepth > 0) {
        const segment = strippedContent.slice(declStart, i);
        extractDeclarationFromSegment(segment, declStart, strippedContent, declarations);
      }
      braceDepth = Math.max(0, braceDepth - 1);
      declStart = i + 1;
    } else if (ch === ';' && parenDepth === 0) {
      if (braceDepth > 0) {
        const segment = strippedContent.slice(declStart, i);
        extractDeclarationFromSegment(segment, declStart, strippedContent, declarations);
      }
      declStart = i + 1;
    }
    i += 1;
  }

  return declarations;
}

function extractDeclarationFromSegment(segment, offset, fullContent, out) {
  const trimmed = segment.trim();
  if (!trimmed || trimmed.startsWith('@')) {
    return;
  }
  const colonIdx = segment.indexOf(':');
  if (colonIdx === -1) {
    return;
  }
  const rawProp = segment.slice(0, colonIdx);
  const prop = rawProp.trim().toLowerCase();
  if (!prop || !/^(?:--[a-z0-9_-]+|[a-z][a-z0-9-]*)$/.test(prop)) {
    return;
  }
  const value = segment.slice(colonIdx + 1).trim();
  const leadingWs = segment.length - segment.trimStart().length;
  const line = fullContent.slice(0, offset + leadingWs).split('\n').length;
  out.push({ prop, value, line });
}

function isZeroLengthToken(token) {
  const numericMatch = token.match(/^[+-]?(\d+\.?\d*|\.\d+)/);
  if (!numericMatch) {
    return false;
  }
  return Number(numericMatch[1]) === 0;
}

function findForbiddenSpacingLiterals(value, allowedLiteralsLower) {
  const matches = [];
  const cleaned = value.replace(/!important\b/gi, '').trim();
  LENGTH_UNIT_RE.lastIndex = 0;
  let m;
  while ((m = LENGTH_UNIT_RE.exec(cleaned)) !== null) {
    const token = m[0];
    const lower = token.toLowerCase();
    if (allowedLiteralsLower.has(lower) || isZeroLengthToken(token)) {
      continue;
    }
    matches.push(token);
  }
  return matches;
}

function findForbiddenColorMatches(value, colorRegexes) {
  const sanitized = value.replace(/\burl\(\s*['"]?#[^'")]+['"]?\s*\)/gi, 'url()');
  const found = [];
  for (const re of colorRegexes) {
    re.lastIndex = 0;
    const m = re.exec(sanitized);
    if (m) {
      found.push(m[0]);
    }
  }
  return found;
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

function isInsideJsxStyleAttribute(node) {
  let current = node.parent;
  while (current) {
    if (ts.isJsxAttribute(current)) {
      return current.name.getText() === 'style';
    }
    if (ts.isFunctionLike(current) || ts.isBlock(current)) {
      return false;
    }
    current = current.parent;
  }
  return false;
}

function isNonColorJsxAttrValue(node) {
  if (ts.isJsxAttribute(node.parent)) {
    const attrName = node.parent.name.getText();
    return NON_COLOR_JSX_ATTRS.has(attrName);
  }
  if (ts.isJsxExpression(node.parent) && ts.isJsxAttribute(node.parent.parent)) {
    const attrName = node.parent.parent.name.getText();
    return NON_COLOR_JSX_ATTRS.has(attrName);
  }
  return false;
}

function isThreeColorNumericContext(node) {
  const parent = node.parent;
  if (!parent) {
    return false;
  }
  if (ts.isNewExpression(parent) || ts.isCallExpression(parent)) {
    const exprText = parent.expression.getText();
    if (/(?:^|\.)(?:Color|setHex|ColorManagement)\b/.test(exprText)) {
      return true;
    }
  }
  if (ts.isPropertyAssignment(parent)) {
    const propName = ts.isIdentifier(parent.name)
      ? parent.name.text
      : ts.isStringLiteral(parent.name)
        ? parent.name.text
        : '';
    if (COLOR_PROP_NAMES.has(propName)) {
      return true;
    }
  }
  return false;
}

function scanCssFile(relFile, content, tokenRules, colorRegexes, spacingPropsSet, allowedLower, violations) {
  let referencesTokens = false;
  const stripped = stripCssCommentsPreserveLines(content);
  if (/var\(\s*--[a-z0-9_-]+/i.test(stripped)) {
    referencesTokens = true;
  }

  const declarations = parseCssDeclarations(stripped);
  for (const decl of declarations) {
    if (tokenRules.forbidHardcodedColors) {
      const colorHits = findForbiddenColorMatches(decl.value, colorRegexes);
      for (const hit of colorHits) {
        violations.push({
          rule: 'forbidHardcodedColors',
          file: relFile,
          line: decl.line,
          message: `Hardcoded color literal "${hit}" in CSS declaration "${decl.prop}: ${decl.value}" (use var(--...) from src/styles/tokens.css)`,
        });
      }
    }

    if (tokenRules.forbidHardcodedSpacing && spacingPropsSet.has(decl.prop)) {
      const spacingHits = findForbiddenSpacingLiterals(decl.value, allowedLower);
      for (const hit of spacingHits) {
        violations.push({
          rule: 'forbidHardcodedSpacing',
          file: relFile,
          line: decl.line,
          message: `Hardcoded spacing literal "${hit}" in CSS declaration "${decl.prop}: ${decl.value}" (use var(--space-*) from src/styles/tokens.css)`,
        });
      }
    }
  }

  return referencesTokens;
}

function scanGlslFile(relFile, content, tokenRules, colorRegexes, violations) {
  if (!tokenRules.forbidHardcodedColors) {
    return;
  }
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const lineNoComment = lines[i].replace(/\/\/.*$/, '');
    const colorHits = findForbiddenColorMatches(lineNoComment, colorRegexes);
    for (const hit of colorHits) {
      violations.push({
        rule: 'forbidHardcodedColors',
        file: relFile,
        line: i + 1,
        message: `Hardcoded color literal "${hit}" in shader file (pass theme uniform from readThemeTokens)`,
      });
    }
  }
}

function scanJsTsFile(
  relFile,
  content,
  tokenRules,
  colorRegexes,
  spacingPropsCamelSet,
  allowedLower,
  isWebglFile,
  isBridgeFile,
  violations,
) {
  const sf = ts.createSourceFile(
    relFile,
    content,
    ts.ScriptTarget.Latest,
    true,
    getScriptKind(relFile),
  );

  let referencesTokens = false;
  let importsReadThemeTokens = false;
  let importsThree = false;

  const bridgeModuleStem = toPosix(tokenRules.runtimeTokenBridge?.module ?? '').replace(/\.[^.]+$/, '');
  const bridgeBaseName = path.posix.basename(bridgeModuleStem);

  function checkStringColor(text, node) {
    if (/var\(\s*--[a-z0-9_-]+/i.test(text) || /^--[a-z0-9_-]+$/i.test(text.trim())) {
      referencesTokens = true;
    }
    if (!tokenRules.forbidHardcodedColors) {
      return;
    }
    if (isNonColorJsxAttrValue(node)) {
      return;
    }
    const colorHits = findForbiddenColorMatches(text, colorRegexes);
    for (const hit of colorHits) {
      violations.push({
        rule: 'forbidHardcodedColors',
        file: relFile,
        line: getLineNumber(sf, node.getStart(sf)),
        message: `Hardcoded color literal "${hit}" outside src/styles/tokens.css`,
      });
    }
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const spec = node.moduleSpecifier.text;
      if (spec === 'three' || spec.startsWith('three/')) {
        importsThree = true;
      }
      if (bridgeBaseName && spec.includes(bridgeBaseName)) {
        importsReadThemeTokens = true;
      }
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length >= 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      const spec = node.arguments[0].text;
      if (spec === 'three' || spec.startsWith('three/')) {
        importsThree = true;
      }
      if (bridgeBaseName && spec.includes(bridgeBaseName)) {
        importsReadThemeTokens = true;
      }
    } else if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      checkStringColor(node.text, node);
    } else if (ts.isNumericLiteral(node) && tokenRules.forbidHardcodedColors) {
      const rawText = node.getText(sf);
      if (/^0x[0-9a-fA-F]+$/i.test(rawText)) {
        const hexDigits = rawText.slice(2);
        const isWideHexColor = (isWebglFile || isBridgeFile) && (hexDigits.length === 6 || hexDigits.length === 8);
        const isExplicitColorArg = isThreeColorNumericContext(node);
        if (isWideHexColor || isExplicitColorArg) {
          violations.push({
            rule: 'forbidHardcodedColors',
            file: relFile,
            line: getLineNumber(sf, node.getStart(sf)),
            message: `Hardcoded hex color number "${rawText}" (read colors via ${tokenRules.runtimeTokenBridge?.module ?? 'readThemeTokens.ts'})`,
          });
        }
      }
    } else if (
      ts.isPropertyAssignment(node) &&
      tokenRules.forbidHardcodedSpacing &&
      isInsideJsxStyleAttribute(node)
    ) {
      const propName = ts.isIdentifier(node.name)
        ? node.name.text
        : ts.isStringLiteral(node.name)
          ? node.name.text
          : '';
      if (spacingPropsCamelSet.has(propName)) {
        const init = node.initializer;
        if (ts.isNumericLiteral(init) && Number(init.text) !== 0) {
          violations.push({
            rule: 'forbidHardcodedSpacing',
            file: relFile,
            line: getLineNumber(sf, init.getStart(sf)),
            message: `Hardcoded numeric inline spacing "${propName}: ${init.text}" (use var(--space-*) token)`,
          });
        } else if (
          ts.isPrefixUnaryExpression(init) &&
          init.operator === ts.SyntaxKind.MinusToken &&
          ts.isNumericLiteral(init.operand) &&
          Number(init.operand.text) !== 0
        ) {
          violations.push({
            rule: 'forbidHardcodedSpacing',
            file: relFile,
            line: getLineNumber(sf, init.getStart(sf)),
            message: `Hardcoded numeric inline spacing "${propName}: -${init.operand.text}" (use var(--space-*) token)`,
          });
        } else if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
          const hits = findForbiddenSpacingLiterals(init.text, allowedLower);
          for (const hit of hits) {
            violations.push({
              rule: 'forbidHardcodedSpacing',
              file: relFile,
              line: getLineNumber(sf, init.getStart(sf)),
              message: `Hardcoded inline spacing literal "${hit}" in "${propName}: ${init.text}" (use var(--space-*) token)`,
            });
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sf);

  if (isBridgeFile && tokenRules.runtimeTokenBridge?.mechanism) {
    const mechanism = tokenRules.runtimeTokenBridge.mechanism;
    const normalized = content.replace(/\s+/g, '');
    const normalizedMechanism = mechanism.replace(/\s+/g, '');
    if (!normalized.includes(normalizedMechanism)) {
      violations.push({
        rule: 'runtimeTokenBridge',
        file: relFile,
        line: 1,
        message: `Token bridge must read active CSS variables via "${mechanism}"`,
      });
    }
  }

  return { referencesTokens, importsReadThemeTokens, importsThree };
}

function main() {
  const rules = loadRules();
  const tokenRules = rules.tokens ?? {};
  const violations = [];

  const definitionFiles = (tokenRules.definitions ?? []).map(toPosix);
  const definitionSet = new Set(definitionFiles);
  const consumerGlobs = tokenRules.consumers ?? [];
  const webglConsumerGlobs = tokenRules.runtimeTokenBridge?.consumers ?? [];
  const bridgeModuleRel = tokenRules.runtimeTokenBridge?.module
    ? toPosix(tokenRules.runtimeTokenBridge.module)
    : null;

  const colorRegexes = (tokenRules.forbiddenColorRegexes ?? []).map((pat) => new RegExp(pat, 'g'));
  const spacingPropsSet = new Set(
    (tokenRules.forbiddenSpacingProperties ?? []).map((p) => p.toLowerCase()),
  );
  const spacingPropsCamelSet = new Set([...spacingPropsSet].map(kebabToCamel));
  const allowedLower = new Set(
    (tokenRules.allowedLiteralStructuralValues ?? []).map((v) => v.toLowerCase()),
  );

  const srcDir = path.join(ROOT, 'src');
  const allSrcFiles = walkDir(srcDir, ALL_TOKEN_EXTS);

  let anyTokenReference = false;
  let webglFileCount = 0;
  let webglHasBridgeImport = false;
  let webglUsesThree = false;
  let scannedCount = 0;

  for (const absFile of allSrcFiles) {
    const relFile = relToRoot(absFile);
    if (definitionSet.has(relFile)) {
      continue;
    }

    const ext = path.extname(absFile).toLowerCase();
    const isConsumer = matchesAnyGlob(relFile, consumerGlobs) || CSS_EXTS.has(ext);
    if (!isConsumer) {
      continue;
    }

    scannedCount += 1;
    const content = fs.readFileSync(absFile, 'utf8');
    const isWebglFile = matchesAnyGlob(relFile, webglConsumerGlobs);
    const isBridgeFile = bridgeModuleRel !== null && relFile === bridgeModuleRel;

    if (CSS_EXTS.has(ext)) {
      const refs = scanCssFile(
        relFile,
        content,
        tokenRules,
        colorRegexes,
        spacingPropsSet,
        allowedLower,
        violations,
      );
      if (refs) {
        anyTokenReference = true;
      }
    } else if (GLSL_EXTS.has(ext)) {
      scanGlslFile(relFile, content, tokenRules, colorRegexes, violations);
    } else if (JS_TS_EXTS.has(ext)) {
      const res = scanJsTsFile(
        relFile,
        content,
        tokenRules,
        colorRegexes,
        spacingPropsCamelSet,
        allowedLower,
        isWebglFile,
        isBridgeFile,
        violations,
      );
      if (res.referencesTokens) {
        anyTokenReference = true;
      }
      if (isWebglFile) {
        webglFileCount += 1;
        if (res.importsReadThemeTokens) {
          webglHasBridgeImport = true;
        }
        if (res.importsThree) {
          webglUsesThree = true;
        }
      }
    }
  }

  if (anyTokenReference) {
    for (const defRel of definitionFiles) {
      const defAbs = path.join(ROOT, defRel);
      if (!fs.existsSync(defAbs)) {
        violations.push({
          rule: 'tokens.definitions',
          file: defRel,
          line: 1,
          message: `Token definition file "${defRel}" is missing while consumer files reference CSS custom properties`,
        });
      } else {
        const defContent = fs.readFileSync(defAbs, 'utf8');
        if (!/--[a-z0-9_-]+\s*:/i.test(defContent)) {
          violations.push({
            rule: 'tokens.definitions',
            file: defRel,
            line: 1,
            message: `Token definition file "${defRel}" contains no CSS custom property definitions`,
          });
        }
      }
    }
  }

  if (webglFileCount > 0 && webglUsesThree && !webglHasBridgeImport && bridgeModuleRel) {
    violations.push({
      rule: 'runtimeTokenBridge',
      file: webglConsumerGlobs[0] ?? 'src/features/magazine/webgl/**',
      line: 1,
      message: `Three.js WebGL code must consume active theme tokens via "${bridgeModuleRel}"`,
    });
  }

  if (violations.length > 0) {
    console.error(`lint:tokens FAILED with ${violations.length} violation(s):`);
    for (const v of violations) {
      console.error(`  [${v.rule}] ${v.file}:${v.line} - ${v.message}`);
    }
    process.exit(1);
  }

  console.log(
    `lint:tokens PASSED (${scannedCount} consumer file(s) checked, 0 hardcoded color/spacing violations).`,
  );
}

main();
