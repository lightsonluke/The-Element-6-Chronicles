const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const pkg = path.resolve(__dirname, '..', 'replacement_files');
let ts;
try { ts = require('typescript'); }
catch {
  try { const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); ts = require(path.join(globalRoot, 'typescript')); }
  catch { console.error('TypeScript is required for JSX syntax checks (install project devDependencies).'); process.exit(2); }
}
const files = fs.readdirSync(pkg).filter(f => /\.(jsx|js)$/.test(f)).sort();
let errors = 0;
for (const file of files) {
  const full = path.join(pkg, file);
  if (file.endsWith('.js')) {
    try { execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' }); }
    catch (e) { errors++; console.error('JS syntax failed:', file, e.stderr?.toString() || e.message); }
  } else {
    const out = ts.transpileModule(fs.readFileSync(full, 'utf8'), {
      fileName: file,
      reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
    });
    const diagnostics = (out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
    if (diagnostics.length) {
      errors++;
      for (const d of diagnostics) { const pos = d.file.getLineAndCharacterOfPosition(d.start); console.error(`${file}:${pos.line+1}:${pos.character+1}`, ts.flattenDiagnosticMessageText(d.messageText, ' ')); }
    }
  }
}
console.log(`Checked ${files.length} overlay JS/JSX files; syntax errors: ${errors}`);
process.exit(errors ? 1 : 0);
