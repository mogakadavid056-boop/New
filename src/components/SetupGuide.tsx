import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';

interface SetupGuideProps {
  accentHex: string;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const MANIFEST_SNIPPET = `<activity
    android:name=".MainActivity"
    android:clearTaskOnLaunch="true"
    android:excludeFromRecents="true"
    android:exported="true"
    android:launchMode="singleTask"
    android:stateNotNeeded="true">

    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.HOME" />
        <category android:name="android.intent.category.DEFAULT" />
    </intent-filter>
</activity>`;

const PERMISSIONS_TABLE = [
  {
    feature: 'App Drawer & Launching',
    permission: 'QUERY_ALL_PACKAGES',
    when: 'Install-time manifest declaration',
    why: 'Lists installed launchable apps on Android 11+ with no runtime popup.',
  },
  {
    feature: 'Flashlight Toggle',
    permission: 'None required',
    when: 'Never',
    why: 'Uses CameraManager.setTorchMode() directly on Android 6.0+.',
  },
  {
    feature: 'Gallery Wallpaper',
    permission: 'None required',
    when: 'Never',
    why: 'Uses the system Photo Picker (PickVisualMedia) with persistable URI access.',
  },
  {
    feature: 'System Brightness Slider',
    permission: 'WRITE_SETTINGS',
    when: 'Only when dragging brightness slider',
    why: 'Opens Settings.ACTION_MANAGE_WRITE_SETTINGS only if the user hasn’t granted it yet.',
  },
  {
    feature: 'Wi-Fi & Bluetooth Shortcuts',
    permission: 'None required',
    when: 'Never',
    why: 'Launches Android’s built-in Wi-Fi and Bluetooth settings screens directly.',
  },
  {
    feature: 'Uninstall App Action',
    permission: 'REQUEST_DELETE_PACKAGES',
    when: 'Only when confirming uninstall',
    why: 'Delegates removal to Android’s native package uninstaller dialog.',
  },
];

const SETUP_STEPS = [
  {
    step: '01',
    title: 'Download and extract the project',
    body: 'Click Download ZIP to get the full Gradle, manifest, resource, and Kotlin/Jetpack Compose source tree.',
  },
  {
    step: '02',
    title: 'Open in Android Studio',
    body: 'Open the extracted NocturneLauncher folder in Android Studio Ladybug or newer with JDK 17 enabled.',
  },
  {
    step: '03',
    title: 'Build the installable APK',
    body: 'Click Build → Build APK(s) in Android Studio, or push the folder to GitHub and download the APK built automatically by the included GitHub Actions workflow.',
  },
  {
    step: '04',
    title: 'Set as your default home screen',
    body: 'Press the Home button and choose Nocturne, then tap Always. All settings persist locally with DataStore.',
  },
];

export function SetupGuide({ accentHex, onDownloadZip, isDownloading }: SetupGuideProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MANIFEST_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission issues.
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1
            className="text-3xl font-semibold tracking-tight text-[#F2F2F7] md:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Real launcher registration and on-demand permissions
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#9A9EA8]">
            This ZIP contains the complete Kotlin & Jetpack Compose source project plus a ready
            GitHub Actions workflow (<span className="font-mono text-xs text-[#E4E7EF]">.github/workflows/build-apk.yml</span>)
            to compile an installable <span className="font-mono text-xs text-[#E4E7EF]">app-debug.apk</span>—no
            prebuilt APK is bundled because this web environment has no Android SDK or Gradle.
          </p>
        </div>
        <button
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-black transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
          style={{ backgroundColor: accentHex }}
        >
          <Download className="h-4 w-4" />
          {isDownloading ? 'Preparing ZIP…' : 'Download Android ZIP'}
        </button>
      </div>

      {/* Manifest Intent Filter */}
      <section className="mb-12">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#F2F2F7]">
              Home Screen Intent Filter
            </h2>
            <p className="mt-1 text-sm text-[#8E929D]">
              Declared inside app/src/main/AndroidManifest.xml so Android lists Nocturne under Default Home App.
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-[#F2F2F7] transition-colors hover:bg-white/[0.08]"
          >
            {copied ? <Check className="h-3.5 w-3.5" style={{ color: accentHex }} /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy XML'}
          </button>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0D0E12] p-5">
          <pre className="font-mono text-[13px] leading-relaxed text-[#E4E7EF]">
            <code>{MANIFEST_SNIPPET}</code>
          </pre>
        </div>
      </section>

      {/* Permissions Strategy Table */}
      <section className="mb-12">
        <h2 className="text-lg font-semibold text-[#F2F2F7]">On-Demand Permission Strategy</h2>
        <p className="mt-1 text-sm text-[#8E929D]">
          Zero unnecessary permissions. Every system feature chooses the safest Android API available.
        </p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-[#0C0D11]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-medium text-[#8E929D]">
                <th className="px-5 py-3.5">Feature</th>
                <th className="px-5 py-3.5">Permission</th>
                <th className="px-5 py-3.5">Prompt Timing</th>
                <th className="px-5 py-3.5">Implementation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {PERMISSIONS_TABLE.map((row) => (
                <tr key={row.feature} className="align-top transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-4 font-medium text-[#F2F2F7]">{row.feature}</td>
                  <td className="px-5 py-4 font-mono text-xs text-[#C7CBD4]">{row.permission}</td>
                  <td className="px-5 py-4 text-[#A4A8B2]">{row.when}</td>
                  <td className="px-5 py-4 text-[#8E929D]">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Setup Steps */}
      <section>
        <h2 className="text-lg font-semibold text-[#F2F2F7]">Build & Install</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {SETUP_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/[0.08] bg-[#0C0D11] p-6"
            >
              <div
                className="font-mono text-xs font-medium tabular-nums"
                style={{ color: accentHex }}
              >
                {item.step}
              </div>
              <h3 className="mt-2.5 text-base font-semibold text-[#F2F2F7]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9296A1]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
