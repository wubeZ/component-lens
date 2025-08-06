export function openInVSCode(filePath: string, line: number = 1) {
  const link = document.createElement("a");
  link.href = `vscode://file/${filePath}:${line}`;
  link.click();
}
