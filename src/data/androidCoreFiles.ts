export interface AndroidProjectFile {
  path: string;
  group: 'Gradle' | 'Manifest & Resources' | 'Data & System' | 'Theme & UI';
  language: 'kotlin' | 'xml' | 'toml' | 'markdown';
  summary: string;
  content: string;
}

export function getCoreAndroidFiles(): AndroidProjectFile[] {
  return [
    {
      path: '.github/workflows/build-apk.yml',
      group: 'Gradle',
      language: 'markdown',
      summary: 'GitHub Actions workflow that automatically builds an installable debug APK',
      content: `name: Build Nocturne Launcher APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: NocturneLauncher-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
    },
    {
      path: 'gradle.properties',
      group: 'Gradle',
      language: 'toml',
      summary: 'AndroidX, Kotlin code style, and Gradle JVM memory settings',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/proguard-rules.pro',
      group: 'Gradle',
      language: 'toml',
      summary: 'ProGuard keep rules for release builds',
      content: `# Keep Compose and DataStore runtime metadata cleanly
-keepattributes *Annotation*
-dontwarn androidx.datastore.**
`,
    },
    {
      path: 'settings.gradle.kts',
      group: 'Gradle',
      language: 'kotlin',
      summary: 'Root project configuration and module include',
      content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NocturneLauncher"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      group: 'Gradle',
      language: 'kotlin',
      summary: 'Top-level Gradle plugins using version catalog',
      content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
    },
    {
      path: 'gradle/libs.versions.toml',
      group: 'Gradle',
      language: 'toml',
      summary: 'Pinned AGP, Kotlin, Compose BOM, and DataStore versions',
      content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
datastore = "1.1.1"
coroutines = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
    },
    {
      path: 'app/build.gradle.kts',
      group: 'Gradle',
      language: 'kotlin',
      summary: 'App module build config (API 26–35, Compose, DataStore)',
      content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.nocturne.launcher"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nocturne.launcher"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)

    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)

    debugImplementation(libs.androidx.ui.tooling)
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'Registers HOME + DEFAULT launcher intent filter & minimal permissions',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Needed so a home launcher can list all launchable apps on Android 11+ -->
    <uses-permission
        android:name="android.permission.QUERY_ALL_PACKAGES"
        tools:ignore="QueryAllPackagesPermission" />

    <!-- Optional: enables system-wide brightness control after user grants WRITE_SETTINGS -->
    <uses-permission
        android:name="android.permission.WRITE_SETTINGS"
        tools:ignore="ProtectedPermissions" />

    <!-- Optional: allows launching the system uninstall confirmation dialog -->
    <uses-permission android:name="android.permission.REQUEST_DELETE_PACKAGES" />

    <!-- Hardware flashlight uses CameraManager.setTorchMode (no CAMERA runtime permission needed) -->
    <uses-feature
        android:name="android.hardware.camera.flash"
        android:required="false" />

    <application
        android:name=".NocturneApplication"
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.NocturneLauncher">

        <activity
            android:name=".MainActivity"
            android:clearTaskOnLaunch="true"
            android:configChanges="orientation|screenSize|keyboardHidden|uiMode"
            android:excludeFromRecents="true"
            android:exported="true"
            android:launchMode="singleTask"
            android:screenOrientation="portrait"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustResize">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'Localized string resources for app name',
      content: `<resources>
    <string name="app_name">Nocturne</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'True AMOLED black window background color',
      content: `<resources>
    <color name="amoled_black">#000000</color>
    <color name="soft_white">#F2F2F7</color>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'Zero-flash pure black edge-to-edge launch theme',
      content: `<resources>
    <style name="Theme.NocturneLauncher" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">@color/amoled_black</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
        <item name="android:windowShowWallpaper">false</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>
</resources>
`,
    },
    {
      path: 'app/src/main/res/xml/backup_rules.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'Android backup rules',
      content: `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="file" path="datastore/" />
</full-backup-content>
`,
    },
    {
      path: 'app/src/main/res/xml/data_extraction_rules.xml',
      group: 'Manifest & Resources',
      language: 'xml',
      summary: 'Android 12+ device transfer and cloud backup rules',
      content: `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="file" path="datastore/" />
    </cloud-backup>
    <device-transfer>
        <include domain="file" path="datastore/" />
    </device-transfer>
</data-extraction-rules>
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/NocturneApplication.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Application subclass providing lazy singleton dependencies',
      content: `package com.nocturne.launcher

import android.app.Application
import com.nocturne.launcher.data.AppRepository
import com.nocturne.launcher.data.LauncherPreferences
import com.nocturne.launcher.data.SystemControlsManager

class NocturneApplication : Application() {
    val preferences by lazy { LauncherPreferences(this) }
    val appRepository by lazy { AppRepository(this) }
    val systemControls by lazy { SystemControlsManager(this) }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/MainActivity.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Single-task edge-to-edge Activity hosting Compose launcher root',
      content: `package com.nocturne.launcher

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.nocturne.launcher.ui.LauncherRoot
import com.nocturne.launcher.ui.LauncherViewModel
import com.nocturne.launcher.ui.theme.NocturneTheme

class MainActivity : ComponentActivity() {

    private val viewModel: LauncherViewModel by viewModels {
        val app = application as NocturneApplication
        LauncherViewModel.Factory(
            preferences = app.preferences,
            appRepository = app.appRepository,
            systemControls = app.systemControls,
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
        )
        super.onCreate(savedInstanceState)

        setContent {
            val state by viewModel.uiState.collectAsState()
            NocturneTheme(
                accentHex = state.accentColorHex,
                secondaryHex = state.secondaryColorHex,
            ) {
                LauncherRoot(
                    state = state,
                    viewModel = viewModel,
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        // Sync hardware brightness, volume, and flashlight state when returning to home.
        viewModel.refreshSystemState()
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/data/InstalledApp.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Immutable model representing a launchable Android app',
      content: `package com.nocturne.launcher.data

import android.graphics.drawable.Drawable
import androidx.compose.runtime.Immutable

@Immutable
data class InstalledApp(
    val packageName: String,
    val activityName: String,
    val label: String,
    val icon: Drawable?,
    val isSystemApp: Boolean,
)
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/data/LauncherPreferences.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Jetpack DataStore persistence for favorites, folders, hidden apps, wallpaper dim/blur, and tuning',
      content: `package com.nocturne.launcher.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import java.io.IOException

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "nocturne_prefs")

enum class WallpaperMode {
    BLACK,
    PROCEDURAL,
    PHOTO
}

enum class IconSizeOption(val scale: Float) {
    SMALL(0.86f),
    MEDIUM(1.0f),
    LARGE(1.12f)
}

enum class AnimationSpeedOption(val durationMs: Int) {
    INSTANT(0),
    FAST(190),
    NORMAL(320),
    SMOOTH(480)
}

data class AppFolder(
    val id: String,
    val name: String,
    val packages: List<String>,
)

data class LauncherSettings(
    val greetingName: String = "Theophilux",
    val favoritePackages: List<String> = emptyList(),
    val hiddenPackages: Set<String> = emptySet(),
    val folders: List<AppFolder> = emptyList(),
    val wallpaperMode: WallpaperMode = WallpaperMode.PROCEDURAL,
    val proceduralWallpaperId: String = "aurora",
    val photoUri: String? = null,
    val wallpaperDim: Float = 0.35f,
    val wallpaperBlurDp: Float = 0f,
    val accentHex: String = "#22D3EE",
    val secondaryAccentHex: String = "#A855F7",
    val iconSize: IconSizeOption = IconSizeOption.MEDIUM,
    val gridColumns: Int = 4,
    val animationSpeed: AnimationSpeedOption = AnimationSpeedOption.NORMAL,
    val hapticsEnabled: Boolean = true,
    val use24HourClock: Boolean = false,
)

class LauncherPreferences(private val context: Context) {

    private object Keys {
        val GREETING_NAME = stringPreferencesKey("greeting_name")
        val FAVORITES_ORDERED = stringPreferencesKey("favorites_ordered")
        val HIDDEN_PACKAGES = stringSetPreferencesKey("hidden_packages")
        val FOLDERS_SERIALIZED = stringPreferencesKey("folders_serialized")
        val WALLPAPER_MODE = stringPreferencesKey("wallpaper_mode")
        val PROCEDURAL_WALLPAPER_ID = stringPreferencesKey("procedural_wallpaper_id")
        val PHOTO_URI = stringPreferencesKey("photo_uri")
        val WALLPAPER_DIM = floatPreferencesKey("wallpaper_dim")
        val WALLPAPER_BLUR = floatPreferencesKey("wallpaper_blur_dp")
        val ACCENT_HEX = stringPreferencesKey("accent_hex")
        val SECONDARY_ACCENT_HEX = stringPreferencesKey("secondary_accent_hex")
        val ICON_SIZE = stringPreferencesKey("icon_size")
        val GRID_COLUMNS = intPreferencesKey("grid_columns")
        val ANIMATION_SPEED = stringPreferencesKey("animation_speed")
        val HAPTICS_ENABLED = booleanPreferencesKey("haptics_enabled")
        val USE_24H_CLOCK = booleanPreferencesKey("use_24h_clock")
    }

    val settingsFlow: Flow<LauncherSettings> = context.dataStore.data
        .catch { e ->
            if (e is IOException) emit(androidx.datastore.preferences.core.emptyPreferences())
            else throw e
        }
        .map { prefs ->
            val orderedFavs = prefs[Keys.FAVORITES_ORDERED].orEmpty()
                .split("|").filter { it.isNotBlank() }.take(4)

            val parsedFolders = prefs[Keys.FOLDERS_SERIALIZED].orEmpty()
                .split(";;")
                .filter { it.isNotBlank() }
                .mapNotNull { entry ->
                    val parts = entry.split("::")
                    if (parts.size < 3) null
                    else AppFolder(
                        id = parts[0],
                        name = parts[1],
                        packages = parts[2].split(",").filter { it.isNotBlank() },
                    )
                }

            val mode = prefs[Keys.WALLPAPER_MODE]?.let {
                runCatching { WallpaperMode.valueOf(it) }.getOrNull()
            } ?: WallpaperMode.PROCEDURAL

            val iconSize = prefs[Keys.ICON_SIZE]?.let {
                runCatching { IconSizeOption.valueOf(it) }.getOrNull()
            } ?: IconSizeOption.MEDIUM

            val animSpeed = prefs[Keys.ANIMATION_SPEED]?.let {
                runCatching { AnimationSpeedOption.valueOf(it) }.getOrNull()
            } ?: AnimationSpeedOption.NORMAL

            LauncherSettings(
                greetingName = prefs[Keys.GREETING_NAME]?.ifBlank { "Theophilux" } ?: "Theophilux",
                favoritePackages = orderedFavs,
                hiddenPackages = prefs[Keys.HIDDEN_PACKAGES] ?: emptySet(),
                folders = parsedFolders,
                wallpaperMode = mode,
                proceduralWallpaperId = prefs[Keys.PROCEDURAL_WALLPAPER_ID] ?: "aurora",
                photoUri = prefs[Keys.PHOTO_URI],
                wallpaperDim = (prefs[Keys.WALLPAPER_DIM] ?: 0.35f).coerceIn(0f, 0.9f),
                wallpaperBlurDp = (prefs[Keys.WALLPAPER_BLUR] ?: 0f).coerceIn(0f, 24f),
                accentHex = prefs[Keys.ACCENT_HEX] ?: "#22D3EE",
                secondaryAccentHex = prefs[Keys.SECONDARY_ACCENT_HEX] ?: "#A855F7",
                iconSize = iconSize,
                gridColumns = (prefs[Keys.GRID_COLUMNS] ?: 4).coerceIn(3, 5),
                animationSpeed = animSpeed,
                hapticsEnabled = prefs[Keys.HAPTICS_ENABLED] ?: true,
                use24HourClock = prefs[Keys.USE_24H_CLOCK] ?: false,
            )
        }

    suspend fun setFavorites(packages: List<String>) = safeEdit {
        it[Keys.FAVORITES_ORDERED] = packages.distinct().take(4).joinToString("|")
    }

    suspend fun setHiddenPackages(packages: Set<String>) = safeEdit {
        it[Keys.HIDDEN_PACKAGES] = packages
    }

    suspend fun setFolders(folders: List<AppFolder>) = safeEdit {
        it[Keys.FOLDERS_SERIALIZED] = folders.joinToString(";;") { f ->
            val safeName = f.name.replace("::", " ").replace(";;", " ")
            "\${f.id}::$safeName::\${f.packages.joinToString(",")}"
        }
    }

    suspend fun setWallpaperMode(mode: WallpaperMode) = safeEdit {
        it[Keys.WALLPAPER_MODE] = mode.name
    }

    suspend fun setProceduralWallpaper(id: String) = safeEdit {
        it[Keys.WALLPAPER_MODE] = WallpaperMode.PROCEDURAL.name
        it[Keys.PROCEDURAL_WALLPAPER_ID] = id
    }

    suspend fun setPhotoUri(uri: String?) = safeEdit {
        if (uri != null) {
            it[Keys.WALLPAPER_MODE] = WallpaperMode.PHOTO.name
            it[Keys.PHOTO_URI] = uri
        } else {
            it.remove(Keys.PHOTO_URI)
            it[Keys.WALLPAPER_MODE] = WallpaperMode.BLACK.name
        }
    }

    suspend fun setWallpaperDim(dim: Float) = safeEdit {
        it[Keys.WALLPAPER_DIM] = dim.coerceIn(0f, 0.9f)
    }

    suspend fun setWallpaperBlur(blurDp: Float) = safeEdit {
        it[Keys.WALLPAPER_BLUR] = blurDp.coerceIn(0f, 24f)
    }

    suspend fun setAccentPair(primaryHex: String, secondaryHex: String) = safeEdit {
        it[Keys.ACCENT_HEX] = primaryHex
        it[Keys.SECONDARY_ACCENT_HEX] = secondaryHex
    }

    suspend fun setIconSize(size: IconSizeOption) = safeEdit { it[Keys.ICON_SIZE] = size.name }
    suspend fun setGridColumns(cols: Int) = safeEdit { it[Keys.GRID_COLUMNS] = cols.coerceIn(3, 5) }
    suspend fun setAnimationSpeed(speed: AnimationSpeedOption) = safeEdit { it[Keys.ANIMATION_SPEED] = speed.name }
    suspend fun setHapticsEnabled(enabled: Boolean) = safeEdit { it[Keys.HAPTICS_ENABLED] = enabled }
    suspend fun setGreetingName(name: String) = safeEdit { it[Keys.GREETING_NAME] = name.take(24) }
    suspend fun setUse24HourClock(enabled: Boolean) = safeEdit { it[Keys.USE_24H_CLOCK] = enabled }

    private suspend fun safeEdit(block: (androidx.datastore.preferences.core.MutablePreferences) -> Unit) {
        runCatching { context.dataStore.edit(block) }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/data/AppRepository.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Queries PackageManager safely, launches apps, opens info/uninstall, reacts to package events',
      content: `package com.nocturne.launcher.data

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.withContext

class AppRepository(private val context: Context) {

    private val pm: PackageManager = context.packageManager

    suspend fun loadInstalledApps(): List<InstalledApp> = withContext(Dispatchers.IO) {
        runCatching {
            val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_LAUNCHER)
            }
            val resolved = pm.queryIntentActivities(launcherIntent, 0)
            val selfPackage = context.packageName

            resolved
                .asSequence()
                .filter { it.activityInfo.packageName != selfPackage }
                .distinctBy { it.activityInfo.packageName }
                .map { info ->
                    val appInfo = info.activityInfo.applicationInfo
                    InstalledApp(
                        packageName = info.activityInfo.packageName,
                        activityName = info.activityInfo.name,
                        label = runCatching { info.loadLabel(pm).toString() }.getOrDefault(info.activityInfo.packageName),
                        icon = runCatching { info.loadIcon(pm) }.getOrNull(),
                        isSystemApp = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0,
                    )
                }
                .sortedBy { it.label.lowercase() }
                .toList()
        }.getOrDefault(emptyList())
    }

    fun observePackageChanges(): Flow<Unit> = callbackFlow {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                trySend(Unit)
            }
        }
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addAction(Intent.ACTION_PACKAGE_REPLACED)
            addDataScheme("package")
        }
        runCatching { context.registerReceiver(receiver, filter) }
        awaitClose {
            runCatching { context.unregisterReceiver(receiver) }
        }
    }

    fun launchApp(packageName: String) {
        runCatching {
            val intent = pm.getLaunchIntentForPackage(packageName)?.apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            } ?: return
            context.startActivity(intent)
        }
    }

    fun openAppInfo(packageName: String) {
        runCatching {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.fromParts("package", packageName, null)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun requestUninstall(packageName: String) {
        runCatching {
            val intent = Intent(Intent.ACTION_DELETE).apply {
                data = Uri.fromParts("package", packageName, null)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun resolveDefaultDockPackages(installed: List<InstalledApp>): List<String> {
        val installedSet = installed.map { it.packageName }.toSet()
        val dialer = runCatching { Intent(Intent.ACTION_DIAL).resolveActivity(pm)?.packageName }.getOrNull()
        val browser = runCatching {
            Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")).resolveActivity(pm)?.packageName
        }.getOrNull()
        val camera = installed.firstOrNull { it.label.contains("camera", ignoreCase = true) }?.packageName
        val messages = installed.firstOrNull {
            it.label.contains("message", ignoreCase = true) || it.label.contains("sms", ignoreCase = true)
        }?.packageName

        return listOfNotNull(dialer, messages, browser, camera)
            .filter { it in installedSet }
            .distinct()
            .take(4)
            .ifEmpty { installed.take(4).map { it.packageName } }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/data/SystemControlsManager.kt',
      group: 'Data & System',
      language: 'kotlin',
      summary: 'Safe flashlight, brightness, volume, media key dispatch, battery flow, and settings shortcuts',
      content: `package com.nocturne.launcher.data

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.net.Uri
import android.os.BatteryManager
import android.os.SystemClock
import android.provider.Settings
import android.view.KeyEvent
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow

data class BatteryState(
    val percent: Int = 100,
    val isCharging: Boolean = false,
)

class SystemControlsManager(private val context: Context) {

    private val cameraManager by lazy {
        runCatching { context.getSystemService(Context.CAMERA_SERVICE) as? CameraManager }.getOrNull()
    }
    private val audioManager by lazy {
        runCatching { context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager }.getOrNull()
    }

    private val torchCameraId: String? by lazy {
        runCatching {
            val manager = cameraManager ?: return@runCatching null
            manager.cameraIdList.firstOrNull { id ->
                val chars = manager.getCameraCharacteristics(id)
                val hasFlash = chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
                val facingBack = chars.get(CameraCharacteristics.LENS_FACING) ==
                    CameraCharacteristics.LENS_FACING_BACK
                hasFlash && facingBack
            }
        }.getOrNull()
    }

    fun setFlashlightEnabled(enabled: Boolean): Boolean {
        val manager = cameraManager ?: return false
        val cameraId = torchCameraId ?: return false
        return runCatching {
            manager.setTorchMode(cameraId, enabled)
            true
        }.getOrDefault(false)
    }

    fun hasWriteSettingsPermission(): Boolean = runCatching {
        Settings.System.canWrite(context)
    }.getOrDefault(false)

    fun requestWriteSettingsPermission() {
        runCatching {
            val intent = Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS).apply {
                data = Uri.fromParts("package", context.packageName, null)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    fun getScreenBrightness(): Float = runCatching {
        val raw = Settings.System.getInt(
            context.contentResolver,
            Settings.System.SCREEN_BRIGHTNESS,
            220,
        )
        (raw / 255f).coerceIn(0.05f, 1f)
    }.getOrDefault(0.85f)

    fun setScreenBrightness(level: Float): Boolean {
        if (!hasWriteSettingsPermission()) return false
        val value = (level.coerceIn(0.05f, 1f) * 255).toInt()
        return runCatching {
            Settings.System.putInt(
                context.contentResolver,
                Settings.System.SCREEN_BRIGHTNESS_MODE,
                Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL,
            )
            Settings.System.putInt(
                context.contentResolver,
                Settings.System.SCREEN_BRIGHTNESS,
                value,
            )
            true
        }.getOrDefault(false)
    }

    fun getMediaVolume(): Float = runCatching {
        val am = audioManager ?: return@runCatching 0.6f
        val max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
        val current = am.getStreamVolume(AudioManager.STREAM_MUSIC)
        (current.toFloat() / max).coerceIn(0f, 1f)
    }.getOrDefault(0.6f)

    fun setMediaVolume(level: Float) {
        runCatching {
            val am = audioManager ?: return
            val max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC).coerceAtLeast(1)
            val index = (level.coerceIn(0f, 1f) * max).toInt()
            am.setStreamVolume(AudioManager.STREAM_MUSIC, index, 0)
        }
    }

    fun sendMediaKey(keyCode: Int) {
        runCatching {
            val am = audioManager ?: return
            val eventTime = SystemClock.uptimeMillis()
            am.dispatchMediaKeyEvent(KeyEvent(eventTime, eventTime, KeyEvent.ACTION_DOWN, keyCode, 0))
            am.dispatchMediaKeyEvent(KeyEvent(eventTime, eventTime, KeyEvent.ACTION_UP, keyCode, 0))
        }
    }

    fun openSettingsAction(action: String) {
        runCatching {
            val intent = Intent(action).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
            context.startActivity(intent)
        }
    }

    fun openWifiSettings() = openSettingsAction(Settings.ACTION_WIFI_SETTINGS)
    fun openBluetoothSettings() = openSettingsAction(Settings.ACTION_BLUETOOTH_SETTINGS)
    fun openDisplaySettings() = openSettingsAction(Settings.ACTION_DISPLAY_SETTINGS)
    fun openSoundSettings() = openSettingsAction(Settings.ACTION_SOUND_SETTINGS)
    fun openBatterySettings() = openSettingsAction(Intent.ACTION_POWER_USAGE_SUMMARY)

    fun observeBattery(): Flow<BatteryState> = callbackFlow {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
                val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
                val status = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
                val pct = if (level >= 0 && scale > 0) (level * 100) / scale else 100
                val charging = status == BatteryManager.BATTERY_STATUS_CHARGING ||
                    status == BatteryManager.BATTERY_STATUS_FULL
                trySend(BatteryState(percent = pct, isCharging = charging))
            }
        }
        val sticky = runCatching {
            context.registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        }.getOrNull()
        if (sticky != null) receiver.onReceive(context, sticky)
        awaitClose {
            runCatching { context.unregisterReceiver(receiver) }
        }
    }
}
`,
    },
  ];
}
