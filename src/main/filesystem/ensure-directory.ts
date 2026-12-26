import { mkdir, stat } from 'node:fs/promises'

/** Creates the folder and its missing parents; an existing folder is fine. */
export async function ensureDirectory(
  directory: string,
  options: { mode?: number } = {}
): Promise<void> {
  try {
    await mkdir(directory, { ...options, recursive: true })
  } catch (error) {
    // Windows reports EPERM for an existing drive root such as R:\, and Bun does not look for the
    // folder after an I/O error as Node does.
    if (!(await stat(directory).catch(() => null))?.isDirectory()) {
      throw error
    }
  }
}
