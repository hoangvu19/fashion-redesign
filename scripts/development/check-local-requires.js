const fs = require('node:fs');
const path = require('node:path');

const sourceRoot =
  path.resolve(
    process.cwd(),
    'src'
  );

const missing = [];

function walk(directory) {
  for (
    const entry of fs.readdirSync(
      directory,
      {
        withFileTypes: true
      }
    )
  ) {
    const fullPath =
      path.join(
        directory,
        entry.name
      );

    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (
      !entry.name.endsWith('.js') ||
      entry.name.includes('.backup')
    ) {
      continue;
    }

    const source =
      fs.readFileSync(
        fullPath,
        'utf8'
      );

    const requirePattern =
      /require\s*\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;

    let match;

    while (
      (
        match =
          requirePattern.exec(source)
      ) !== null
    ) {
      const request =
        match[1];

      const resolvedBase =
        path.resolve(
          path.dirname(fullPath),
          request
        );

      const candidates = [
        resolvedBase,
        `${resolvedBase}.js`,
        `${resolvedBase}.json`,
        path.join(
          resolvedBase,
          'index.js'
        )
      ];

      const exists =
        candidates.some(
          candidate =>
            fs.existsSync(candidate)
        );

      if (!exists) {
        const line =
          source
            .slice(
              0,
              match.index
            )
            .split('\n')
            .length;

        missing.push({
          file:
            path.relative(
              process.cwd(),
              fullPath
            ),

          line,

          request
        });
      }
    }
  }
}

walk(sourceRoot);

if (missing.length === 0) {
  console.log(
    'PASS: Không còn relative require bị thiếu.'
  );

  process.exit(0);
}

console.error(
  `FAIL: Tìm thấy ${missing.length} relative require bị thiếu:`
);

for (const item of missing) {
  console.error(
    `${item.file}:${item.line} -> ${item.request}`
  );
}

process.exit(1);
