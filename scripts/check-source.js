const fs = require('fs');
const path = require('path');
const {
  spawnSync
} = require('child_process');

const projectRoot =
  path.resolve(
    __dirname,
    '..'
  );

const sourceDirectories = [
  path.join(
    projectRoot,
    'src'
  ),

  path.join(
    projectRoot,
    'scripts'
  )
];

const ignoredDirectoryNames =
  new Set([
    'node_modules',
    '.git',
    'dist',
    'build',
    'coverage'
  ]);

function collectJavaScriptFiles(
  directoryPath,
  output
) {
  if (
    !fs.existsSync(
      directoryPath
    )
  ) {
    return;
  }

  const entries =
    fs.readdirSync(
      directoryPath,
      {
        withFileTypes: true
      }
    );

  for (const entry of entries) {
    const entryPath =
      path.join(
        directoryPath,
        entry.name
      );

    if (entry.isDirectory()) {
      if (
        ignoredDirectoryNames.has(
          entry.name
        )
      ) {
        continue;
      }

      collectJavaScriptFiles(
        entryPath,
        output
      );

      continue;
    }

    if (
      entry.isFile() &&
      path.extname(
        entry.name
      ).toLowerCase() === '.js'
    ) {
      output.push(
        entryPath
      );
    }
  }
}

function formatRelativePath(
  filePath
) {
  return path
    .relative(
      projectRoot,
      filePath
    )
    .split(
      path.sep
    )
    .join('/');
}

function checkFileSyntax(
  filePath
) {
  const result =
    spawnSync(
      process.execPath,
      [
        '--check',
        filePath
      ],
      {
        cwd:
          projectRoot,

        encoding:
          'utf8',

        windowsHide:
          true
      }
    );

  return {
    success:
      result.status === 0,

    stdout:
      String(
        result.stdout || ''
      ).trim(),

    stderr:
      String(
        result.stderr || ''
      ).trim()
  };
}

function main() {
  const files = [];

  for (
    const sourceDirectory
    of sourceDirectories
  ) {
    collectJavaScriptFiles(
      sourceDirectory,
      files
    );
  }

  files.sort(
    (
      firstFile,
      secondFile
    ) =>
      firstFile.localeCompare(
        secondFile
      )
  );

  if (files.length === 0) {
    console.error(
      'Không tìm thấy file JavaScript nào để kiểm tra.'
    );

    process.exitCode = 1;
    return;
  }

  console.log(
    '============================================================'
  );

  console.log(
    'SOURCE CODE SYNTAX CHECK'
  );

  console.log(
    '============================================================'
  );

  const failures = [];

  for (const filePath of files) {
    const result =
      checkFileSyntax(
        filePath
      );

    const relativePath =
      formatRelativePath(
        filePath
      );

    if (result.success) {
      console.log(
        `SYNTAX OK: ${relativePath}`
      );

      continue;
    }

    failures.push({
      relativePath,
      result
    });

    console.error(
      `SYNTAX FAILED: ${relativePath}`
    );

    if (result.stderr) {
      console.error(
        result.stderr
      );
    }

    if (result.stdout) {
      console.error(
        result.stdout
      );
    }
  }

  console.log(
    '============================================================'
  );

  console.log(
    `Checked files: ${files.length}`
  );

  console.log(
    `Passed: ${files.length - failures.length}`
  );

  console.log(
    `Failed: ${failures.length}`
  );

  if (failures.length > 0) {
    console.log(
      'SOURCE CHECK FAILED'
    );

    console.log(
      '============================================================'
    );

    process.exitCode = 1;
    return;
  }

  console.log(
    'SOURCE CHECK PASSED'
  );

  console.log(
    '============================================================'
  );
}

main();