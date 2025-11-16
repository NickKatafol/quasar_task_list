export async function callImport(
  path:string, 
  callback: (module: any) => void
): Promise<void> {
  await import(path)
    .then(module => callback(module))
}


