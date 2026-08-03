const fs = require('fs');
const file = 'src/app/api/exportar-vinculos/route.ts';
let content = fs.readFileSync(file, 'utf8');

// Replace all occurrences of \`\${ with \`\${
content = content.replace(/\\\`\\\$\\{/g, '\`\${');
content = content.replace(/\\}\\`/g, '}\`');

// Also for mergeCells: \\\`N\\\$\\{ -> \`N\${
content = content.replace(/\\\`N\\\$\\{/g, '\`N\${');
content = content.replace(/\\\`O\\\$\\{/g, '\`O\${');
content = content.replace(/\\\`P\\\$\\{/g, '\`P\${');
content = content.replace(/\\\`Q\\\$\\{/g, '\`Q\${');

// Just to be absolutely safe, let's also remove any remaining backslash before backticks
content = content.replace(/\\\`/g, '\`');
// and backslash before dollar
content = content.replace(/\\\$/g, '\$');

fs.writeFileSync(file, content);
