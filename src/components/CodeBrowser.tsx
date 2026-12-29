import { Check, Copy, Download, FileCode2, FileText } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCoreAndroidFiles, type AndroidProjectFile } from '../data/androidCoreFiles';
import { buildAndroidProjectFiles } from '../data/androidUiFiles';

interface CodeBrowserProps {
  accentHex: string;
  secondaryHex: string;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const GROUPS: AndroidProjectFile['group'][] = [
  'Manifest & Resources',
  'Data & System',
  'Theme & UI',
  'Gradle',
];

export function CodeBrowser({
  accentHex,
  secondaryHex,
  onDownloadZip,
  isDownloading,
}: CodeBrowserProps) {
  const files = useMemo(
    () => buildAndroidProjectFiles(accentHex, getCoreAndroidFiles(), secondaryHex),
    [accentHex, secondaryHex],
  );
  const [selectedPath, setSelectedPath] = useState(
    'app/src/main/java/com/nocturne/launcher/ui/LauncherRoot.kt',
  );
  const [copied, setCopied] = useState(false);

  const selectedFile = useMemo(
    () => files.find((f) => f.path === selectedPath) ?? files[0],
    [files, selectedPath],
  );

  const lines = useMemo(() => selectedFile.content.split('\n'), [selectedFile]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandboxed frames.
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F2F2F7] md:text-3xl">
            Kotlin & Jetpack Compose project
          </h1>
          <p className="mt-1.5 text-sm text-[#8E929D]">
            {files.length} files · Kotlin 2.0 · Compose BOM 2024.12 · Material 3 · DataStore Preferences
          </p>
        </div>
        <button
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-black transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
          style={{ backgroundColor: accentHex }}
        >
          <Download className="h-4 w-4" />
          {isDownloading ? 'Building ZIP…' : 'Download Full Project (.zip)'}
        </button>
      </div>

      <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#0B0C10] lg:grid-cols-[300px_1fr]">
        {/* File Tree Sidebar */}
        <aside className="thin-scroll max-h-[680px] overflow-y-auto border-b border-white/[0.08] bg-[#08090C] p-3 lg:border-r lg:border-b-0">
          {GROUPS.map((group) => {
            const groupFiles = files.filter((f) => f.group === group);
            return (
              <div key={group} className="mb-5 last:mb-0">
                <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#7F8491]">
                  {group}
                </div>
                <div className="flex flex-col gap-0.5">
                  {groupFiles.map((file) => {
                    const active = file.path === selectedFile.path;
                    const shortName = file.path.split('/').pop() ?? file.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`flex min-h-[36px] items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                          active
                            ? 'bg-white/[0.08] font-medium text-[#F2F2F7]'
                            : 'text-[#9A9EA8] hover:bg-white/[0.04] hover:text-[#E6E8EF]'
                        }`}
                      >
                        {file.language === 'kotlin' ? (
                          <FileCode2
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: active ? accentHex : '#7F8491' }}
                          />
                        ) : (
                          <FileText
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: active ? accentHex : '#7F8491' }}
                          />
                        )}
                        <span className="truncate">{shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Code Viewer Pane */}
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0D0E13] px-5 py-3.5">
            <div className="min-w-0">
              <div className="truncate font-mono text-[13px] font-medium text-[#F2F2F7]">
                {selectedFile.path}
              </div>
              <div className="mt-0.5 truncate text-[12px] text-[#8E929D]">
                {selectedFile.summary}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-[#F2F2F7] transition-colors hover:bg-white/[0.08]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" style={{ color: accentHex }} />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copied ? 'Copied' : 'Copy file'}
            </button>
          </div>

          <div className="thin-scroll max-h-[620px] flex-1 overflow-auto bg-[#0A0B0F] py-4">
            <table className="w-full border-collapse font-mono text-[12.5px] leading-[1.65]">
              <tbody>
                {lines.map((line, index) => (
                  <tr key={index} className="hover:bg-white/[0.025]">
                    <td className="w-12 select-none pr-4 pl-4 text-right align-top tabular-nums text-[#555A66]">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre pr-6 text-[#DFE3EC]">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
