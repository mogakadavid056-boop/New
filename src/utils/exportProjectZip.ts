import JSZip from 'jszip';
import { getCoreAndroidFiles } from '../data/androidCoreFiles';
import { buildAndroidProjectFiles } from '../data/androidUiFiles';

export async function downloadAndroidProjectZip(
  accentHex: string,
  secondaryHex = '#A855F7',
): Promise<number> {
  const zip = new JSZip();
  const root = zip.folder('NocturneLauncher');
  if (!root) {
    throw new Error('Could not initialize ZIP folder');
  }

  const files = buildAndroidProjectFiles(accentHex, getCoreAndroidFiles(), secondaryHex);
  for (const file of files) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nocturne-launcher-android.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return files.length;
}
