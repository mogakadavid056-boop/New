import type { AndroidProjectFile } from './androidCoreFiles';

export function getUiAndroidFiles(accentHex: string, secondaryHex = '#A855F7'): AndroidProjectFile[] {
  const cleanPrimary = accentHex.replace('#', '').toUpperCase();
  const cleanSecondary = secondaryHex.replace('#', '').toUpperCase();
  const kotlinPrimary = `0xFF${cleanPrimary}`;
  const kotlinSecondary = `0xFF${cleanSecondary}`;

  return [
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/theme/Theme.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Pure black #000000 AMOLED theme, neon purple & cyan accents, glowing glass tokens',
      content: `package com.nocturne.launcher.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val AmoledBlack = Color(0xFF000000)
val GlassFill = Color(0x880E0F16)
val GlassStroke = Color(0x40A855F7)
val SoftWhite = Color(0xFFF2F2F7)
val MutedText = Color(0xFF8E929D)
val DefaultPrimary = Color(${kotlinPrimary})
val DefaultSecondary = Color(${kotlinSecondary})

fun parseColorOr(hex: String, fallback: Color): Color = runCatching {
    Color(android.graphics.Color.parseColor(hex))
}.getOrDefault(fallback)

private val NocturneShapes = Shapes(
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(22.dp),
    large = RoundedCornerShape(30.dp),
)

private val NocturneTypography = Typography(
    displayLarge = TextStyle(
        fontSize = 66.sp,
        fontWeight = FontWeight.SemiBold,
        letterSpacing = (-2.5).sp,
        fontFeatureSettings = "tnum",
        color = SoftWhite,
    ),
    titleLarge = TextStyle(
        fontSize = 20.sp,
        fontWeight = FontWeight.SemiBold,
        color = SoftWhite,
    ),
    bodyMedium = TextStyle(
        fontSize = 14.sp,
        fontWeight = FontWeight.Medium,
        color = SoftWhite,
    ),
    labelMedium = TextStyle(
        fontSize = 12.sp,
        fontWeight = FontWeight.Medium,
        color = MutedText,
    ),
)

@Composable
fun NocturneTheme(
    accentHex: String = "${accentHex}",
    secondaryHex: String = "${secondaryHex}",
    content: @Composable () -> Unit,
) {
    val primary = parseColorOr(accentHex, DefaultPrimary)
    val secondary = parseColorOr(secondaryHex, DefaultSecondary)

    val colors = darkColorScheme(
        primary = primary,
        onPrimary = AmoledBlack,
        secondary = secondary,
        onSecondary = AmoledBlack,
        background = AmoledBlack,
        onBackground = SoftWhite,
        surface = Color(0xFF0A0B10),
        onSurface = SoftWhite,
        surfaceVariant = Color(0xFF14161F),
        onSurfaceVariant = MutedText,
        outline = secondary.copy(alpha = 0.28f),
    )

    MaterialTheme(
        colorScheme = colors,
        shapes = NocturneShapes,
        typography = NocturneTypography,
        content = content,
    )
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/WallpaperCanvas.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: '8 original code-drawn dark AMOLED wallpapers rendered via Jetpack Compose Canvas',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import kotlin.math.cos
import kotlin.math.sin

val ProceduralWallpapers = listOf(
    "aurora" to "Aurora",
    "starfield" to "Stars",
    "neon_waves" to "Neon Waves",
    "cyber_grid" to "Grid",
    "prism_rings" to "Prism Rings",
    "nebula_mist" to "Nebula",
    "rain_streaks" to "Rain Trails",
    "hex_matrix" to "Hex Lattice",
)

private fun seeded(n: Float): Float {
    val x = sin(n * 127.1f + 311.7f) * 43758.5453f
    return x - kotlin.math.floor(x)
}

@Composable
fun WallpaperCanvas(
    wallpaperId: String,
    primary: Color,
    secondary: Color,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        drawRect(color = Color.Black)

        when (wallpaperId) {
            "starfield" -> {
                drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(secondary.copy(alpha = 0.22f), primary.copy(alpha = 0.06f), Color.Transparent),
                        center = Offset(w * 0.32f, h * 0.28f),
                        radius = w * 0.9f,
                    ),
                )
                for (i in 0 until 92) {
                    val sx = seeded(i * 3.1f) * w
                    val sy = seeded(i * 7.3f) * h
                    val r = 1.4f + seeded(i * 11.7f) * 3.2f
                    val tint = when {
                        i % 7 == 0 -> primary.copy(alpha = 0.85f)
                        i % 11 == 0 -> secondary.copy(alpha = 0.85f)
                        else -> Color(0xCCF2F2F7)
                    }
                    drawCircle(color = tint, radius = r, center = Offset(sx, sy))
                }
            }
            "aurora" -> {
                val bands = listOf(Triple(0.26f, secondary, 0.42f), Triple(0.39f, primary, 0.34f), Triple(0.54f, secondary, 0.16f))
                bands.forEachIndexed { idx, (yFrac, color, alpha) ->
                    val path = Path().apply {
                        val base = h * yFrac
                        val bandH = h * 0.20f
                        moveTo(0f, base - bandH * 0.4f)
                        for (step in 0..24) {
                            val px = w * (step / 24f)
                            val py = base + sin(step * 0.42f + idx * 1.8f) * h * 0.05f - bandH * 0.4f
                            lineTo(px, py)
                        }
                        for (step in 24 downTo 0) {
                            val px = w * (step / 24f)
                            val py = base + sin(step * 0.36f + idx * 2.1f) * h * 0.05f + bandH * 0.6f
                            lineTo(px, py)
                        }
                        close()
                    }
                    drawPath(path = path, brush = Brush.verticalGradient(listOf(Color.Transparent, color.copy(alpha = alpha), Color.Transparent)))
                }
            }
            "neon_waves" -> {
                for (i in 0 until 7) {
                    val frac = i / 7f
                    val baseY = h * (0.38f + frac * 0.5f)
                    val color = if (i % 2 == 0) primary else secondary
                    val path = Path().apply {
                        for (step in 0..48) {
                            val px = w * (step / 48f)
                            val py = baseY + sin(step * 0.22f + i * 0.9f) * h * (0.025f + frac * 0.025f)
                            if (step == 0) moveTo(px, py) else lineTo(px, py)
                        }
                    }
                    drawPath(path = path, color = color.copy(alpha = 0.25f + frac * 0.45f), style = Stroke(width = 3.5f))
                }
            }
            "cyber_grid" -> {
                val horizonY = h * 0.52f
                drawRect(
                    brush = Brush.radialGradient(
                        colors = listOf(secondary.copy(alpha = 0.35f), primary.copy(alpha = 0.1f), Color.Transparent),
                        center = Offset(w * 0.5f, horizonY),
                        radius = w * 0.9f,
                    ),
                )
                for (i in -10..10) {
                    drawLine(primary.copy(alpha = 0.35f), Offset(w * 0.5f, horizonY), Offset(w * 0.5f + i * w * 0.22f, h), strokeWidth = 1.6f)
                }
                for (row in 1..12) {
                    val p = (row / 12f)
                    val y = horizonY + p * p * (h - horizonY)
                    val color = if (row % 2 == 0) secondary else primary
                    drawLine(color.copy(alpha = 0.14f + p * 0.45f), Offset(0f, y), Offset(w, y), strokeWidth = 1.6f)
                }
            }
            "prism_rings" -> {
                val center = Offset(w * 0.5f, h * 0.43f)
                for (i in 1..7) {
                    val color = if (i % 2 == 0) primary else secondary
                    drawCircle(color = color.copy(alpha = (0.52f - i * 0.06f).coerceAtLeast(0.1f)), radius = w * 0.11f * i, center = center, style = Stroke(width = 3.5f))
                }
            }
            "nebula_mist" -> {
                drawRect(Brush.radialGradient(listOf(secondary.copy(alpha = 0.4f), Color.Transparent), Offset(w * 0.25f, h * 0.26f), w * 0.85f))
                drawRect(Brush.radialGradient(listOf(primary.copy(alpha = 0.34f), Color.Transparent), Offset(w * 0.78f, h * 0.62f), w * 0.85f))
                drawRect(Brush.radialGradient(listOf(secondary.copy(alpha = 0.22f), Color.Transparent), Offset(w * 0.45f, h * 0.85f), w * 0.75f))
            }
            "rain_streaks" -> {
                for (i in 0 until 32) {
                    val x = seeded(i * 5.2f) * w * 1.2f
                    val y = seeded(i * 2.7f) * h
                    val len = 90f + seeded(i * 4.1f) * 140f
                    val color = if (i % 2 == 0) primary else secondary
                    drawLine(
                        brush = Brush.linearGradient(listOf(Color.Transparent, color.copy(alpha = 0.45f), Color.White.copy(alpha = 0.55f)), Offset(x, y), Offset(x - len * 0.25f, y + len)),
                        start = Offset(x, y),
                        end = Offset(x - len * 0.25f, y + len),
                        strokeWidth = 2.6f,
                    )
                }
            }
            else -> {
                val r = 54f
                val dx = r * 1.5f
                val dy = r * 1.732f
                var col = -1
                while (col * dx < w + r * 2) {
                    var row = -1
                    while (row * dy < h + r * 2) {
                        val cx = col * dx
                        val cy = row * dy + if (col % 2 == 0) 0f else dy * 0.5f
                        val hexPath = Path().apply {
                            for (k in 0..5) {
                                val ang = (Math.PI / 3.0) * k
                                val px = cx + (r * 0.88f) * cos(ang).toFloat()
                                val py = cy + (r * 0.88f) * sin(ang).toFloat()
                                if (k == 0) moveTo(px, py) else lineTo(px, py)
                            }
                            close()
                        }
                        val tint = if ((col + row) % 2 == 0) secondary else primary
                        drawPath(hexPath, color = tint.copy(alpha = 0.22f), style = Stroke(width = 1.6f))
                        row++
                    }
                    col++
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/GlassSurface.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Frosted-glass card with thin glowing purple/cyan border and unified icon shape',
      content: `package com.nocturne.launcher.ui.components

import android.graphics.Bitmap
import android.graphics.drawable.Drawable
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.graphics.drawable.toBitmap
import com.nocturne.launcher.ui.theme.GlassFill

@Composable
fun GlassSurface(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 24.dp,
    fillColor: Color = GlassFill,
    glowBorder: Boolean = true,
    content: @Composable BoxScope.() -> Unit,
) {
    val shape = RoundedCornerShape(cornerRadius)
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary
    val borderModifier = if (glowBorder) {
        Modifier.border(
            width = 1.dp,
            brush = Brush.linearGradient(
                listOf(secondary.copy(alpha = 0.42f), primary.copy(alpha = 0.34f)),
            ),
            shape = shape,
        )
    } else {
        Modifier.border(1.dp, Color.White.copy(alpha = 0.12f), shape)
    }

    Box(
        modifier = modifier
            .clip(shape)
            .background(fillColor)
            .then(borderModifier),
        content = content,
    )
}

@Composable
fun AppIconImage(
    drawable: Drawable?,
    contentDescription: String,
    modifier: Modifier = Modifier,
) {
    val bitmap: Bitmap? = remember(drawable) {
        drawable?.let { runCatching { it.toBitmap(width = 128, height = 128) }.getOrNull() }
    }
    val shape = RoundedCornerShape(14.dp)
    val borderBrush = Brush.linearGradient(
        listOf(
            MaterialTheme.colorScheme.secondary.copy(alpha = 0.45f),
            MaterialTheme.colorScheme.primary.copy(alpha = 0.45f),
        ),
    )
    if (bitmap != null) {
        Image(
            bitmap = bitmap.asImageBitmap(),
            contentDescription = contentDescription,
            contentScale = ContentScale.Crop,
            modifier = modifier
                .clip(shape)
                .border(1.dp, borderBrush, shape),
        )
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/LauncherViewModel.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Manages apps, folders, hidden list, media keys, settings, and permission-safe controls',
      content: `package com.nocturne.launcher.ui

import android.view.KeyEvent
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.nocturne.launcher.data.AnimationSpeedOption
import com.nocturne.launcher.data.AppFolder
import com.nocturne.launcher.data.AppRepository
import com.nocturne.launcher.data.BatteryState
import com.nocturne.launcher.data.IconSizeOption
import com.nocturne.launcher.data.InstalledApp
import com.nocturne.launcher.data.LauncherPreferences
import com.nocturne.launcher.data.LauncherSettings
import com.nocturne.launcher.data.SystemControlsManager
import com.nocturne.launcher.data.WallpaperMode
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class LauncherUiState(
    val allApps: List<InstalledApp> = emptyList(),
    val favoriteApps: List<InstalledApp> = emptyList(),
    val dockApps: List<InstalledApp> = emptyList(),
    val visibleDrawerApps: List<InstalledApp> = emptyList(),
    val hiddenApps: List<InstalledApp> = emptyList(),
    val searchQuery: String = "",
    val showHiddenInDrawer: Boolean = false,
    val settings: LauncherSettings = LauncherSettings(),
    val battery: BatteryState = BatteryState(),
    val flashlightOn: Boolean = false,
    val brightness: Float = 0.85f,
    val volume: Float = 0.65f,
    val mediaPlaying: Boolean = false,
    val needsBrightnessPermission: Boolean = false,
    val accentColorHex: String = "#22D3EE",
    val secondaryColorHex: String = "#A855F7",
)

class LauncherViewModel(
    private val preferences: LauncherPreferences,
    private val appRepository: AppRepository,
    private val systemControls: SystemControlsManager,
) : ViewModel() {

    private val _installedApps = MutableStateFlow<List<InstalledApp>>(emptyList())
    private val _searchQuery = MutableStateFlow("")
    private val _showHidden = MutableStateFlow(false)
    private val _flashlightOn = MutableStateFlow(false)
    private val _brightness = MutableStateFlow(systemControls.getScreenBrightness())
    private val _volume = MutableStateFlow(systemControls.getMediaVolume())
    private val _mediaPlaying = MutableStateFlow(false)
    private val _needsBrightnessPermission = MutableStateFlow(false)

    private val _uiState = MutableStateFlow(LauncherUiState())
    val uiState: StateFlow<LauncherUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            reloadApps()
            appRepository.observePackageChanges().collect { reloadApps() }
        }

        viewModelScope.launch {
            combine(
                _installedApps,
                preferences.settingsFlow,
                _searchQuery,
                _showHidden,
                systemControls.observeBattery(),
            ) { apps, settings, query, showHidden, battery ->
                val dockPackages = appRepository.resolveDefaultDockPackages(apps)
                val appMap = apps.associateBy { it.packageName }
                val activeFavs = settings.favoritePackages
                    .mapNotNull { appMap[it] }
                    .take(4)
                    .ifEmpty { apps.filterNot { it.packageName in dockPackages }.take(4) }

                val hiddenList = apps.filter { it.packageName in settings.hiddenPackages }
                val drawerApps = apps
                    .filter { showHidden || it.packageName !in settings.hiddenPackages }
                    .filter { query.isBlank() || it.label.contains(query.trim(), ignoreCase = true) }

                LauncherUiState(
                    allApps = apps,
                    favoriteApps = activeFavs,
                    dockApps = dockPackages.mapNotNull { appMap[it] },
                    visibleDrawerApps = drawerApps,
                    hiddenApps = hiddenList,
                    searchQuery = query,
                    showHiddenInDrawer = showHidden,
                    settings = settings,
                    battery = battery,
                    flashlightOn = _flashlightOn.value,
                    brightness = _brightness.value,
                    volume = _volume.value,
                    mediaPlaying = _mediaPlaying.value,
                    needsBrightnessPermission = _needsBrightnessPermission.value,
                    accentColorHex = settings.accentHex,
                    secondaryColorHex = settings.secondaryAccentHex,
                )
            }.collect { combined ->
                _uiState.value = combined
            }
        }
    }

    private suspend fun reloadApps() {
        _installedApps.value = appRepository.loadInstalledApps()
    }

    fun refreshSystemState() {
        _brightness.value = systemControls.getScreenBrightness()
        _volume.value = systemControls.getMediaVolume()
        _needsBrightnessPermission.value = !systemControls.hasWriteSettingsPermission() &&
            _needsBrightnessPermission.value
        _uiState.update {
            it.copy(
                brightness = _brightness.value,
                volume = _volume.value,
                needsBrightnessPermission = _needsBrightnessPermission.value,
            )
        }
    }

    fun onSearchQueryChange(query: String) { _searchQuery.value = query }
    fun toggleShowHiddenInDrawer() { _showHidden.value = !_showHidden.value }
    fun launchApp(packageName: String) = appRepository.launchApp(packageName)
    fun openAppInfo(packageName: String) = appRepository.openAppInfo(packageName)
    fun requestUninstall(packageName: String) = appRepository.requestUninstall(packageName)

    fun toggleFavorite(packageName: String) = viewModelScope.launch {
        val current = _uiState.value.favoriteApps.map { it.packageName }.toMutableList()
        if (packageName in current) current.remove(packageName)
        else {
            if (current.size >= 4) current.removeAt(current.lastIndex)
            current.add(packageName)
        }
        preferences.setFavorites(current)
    }

    fun toggleHidden(packageName: String) = viewModelScope.launch {
        val hidden = _uiState.value.settings.hiddenPackages.toMutableSet()
        if (packageName in hidden) hidden.remove(packageName)
        else {
            hidden.add(packageName)
            preferences.setFavorites(_uiState.value.settings.favoritePackages.filterNot { it == packageName })
        }
        preferences.setHiddenPackages(hidden)
    }

    fun createFolder(name: String, initialPackage: String? = null) = viewModelScope.launch {
        val clean = name.trim().ifBlank { return@launch }
        val newFolder = AppFolder(
            id = "folder_\${System.currentTimeMillis()}",
            name = clean,
            packages = listOfNotNull(initialPackage),
        )
        preferences.setFolders(_uiState.value.settings.folders + newFolder)
    }

    fun toggleAppInFolder(folderId: String, packageName: String) = viewModelScope.launch {
        val updated = _uiState.value.settings.folders.map { f ->
            if (f.id != folderId) f
            else {
                val pkgs = if (packageName in f.packages) f.packages - packageName else f.packages + packageName
                f.copy(packages = pkgs)
            }
        }
        preferences.setFolders(updated)
    }

    fun toggleFlashlight() {
        val next = !_flashlightOn.value
        if (systemControls.setFlashlightEnabled(next)) {
            _flashlightOn.value = next
            _uiState.update { it.copy(flashlightOn = next) }
        }
    }

    fun updateBrightness(level: Float) {
        _brightness.value = level
        val ok = systemControls.setScreenBrightness(level)
        _needsBrightnessPermission.value = !ok
        _uiState.update { it.copy(brightness = level, needsBrightnessPermission = !ok) }
    }

    fun requestBrightnessPermission() = systemControls.requestWriteSettingsPermission()

    fun updateVolume(level: Float) {
        _volume.value = level
        systemControls.setMediaVolume(level)
        _uiState.update { it.copy(volume = level) }
    }

    fun mediaPlayPause() {
        systemControls.sendMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE)
        val next = !_mediaPlaying.value
        _mediaPlaying.value = next
        _uiState.update { it.copy(mediaPlaying = next) }
    }

    fun mediaPrevious() = systemControls.sendMediaKey(KeyEvent.KEYCODE_MEDIA_PREVIOUS)
    fun mediaNext() = systemControls.sendMediaKey(KeyEvent.KEYCODE_MEDIA_NEXT)

    fun openWifiSettings() = systemControls.openWifiSettings()
    fun openBluetoothSettings() = systemControls.openBluetoothSettings()
    fun openDisplaySettings() = systemControls.openDisplaySettings()
    fun openSoundSettings() = systemControls.openSoundSettings()
    fun openBatterySettings() = systemControls.openBatterySettings()

    fun setWallpaperMode(mode: WallpaperMode) = viewModelScope.launch { preferences.setWallpaperMode(mode) }
    fun setProceduralWallpaper(id: String) = viewModelScope.launch { preferences.setProceduralWallpaper(id) }
    fun setPhotoUri(uri: String?) = viewModelScope.launch { preferences.setPhotoUri(uri) }
    fun setWallpaperDim(dim: Float) = viewModelScope.launch { preferences.setWallpaperDim(dim) }
    fun setWallpaperBlur(blurDp: Float) = viewModelScope.launch { preferences.setWallpaperBlur(blurDp) }
    fun setAccentPair(primary: String, secondary: String) = viewModelScope.launch { preferences.setAccentPair(primary, secondary) }
    fun setIconSize(size: IconSizeOption) = viewModelScope.launch { preferences.setIconSize(size) }
    fun setGridColumns(cols: Int) = viewModelScope.launch { preferences.setGridColumns(cols) }
    fun setAnimationSpeed(speed: AnimationSpeedOption) = viewModelScope.launch { preferences.setAnimationSpeed(speed) }
    fun setHapticsEnabled(enabled: Boolean) = viewModelScope.launch { preferences.setHapticsEnabled(enabled) }
    fun setGreetingName(name: String) = viewModelScope.launch { preferences.setGreetingName(name) }
    fun setUse24HourClock(enabled: Boolean) = viewModelScope.launch { preferences.setUse24HourClock(enabled) }

    class Factory(
        private val preferences: LauncherPreferences,
        private val appRepository: AppRepository,
        private val systemControls: SystemControlsManager,
    ) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return LauncherViewModel(preferences, appRepository, systemControls) as T
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/HomeScreen.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Glowing clock, Theophilux greeting, Canvas battery ring, favorites & dock, double-tap gesture',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.KeyboardArrowUp
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nocturne.launcher.data.BatteryState
import com.nocturne.launcher.data.InstalledApp
import com.nocturne.launcher.ui.theme.MutedText
import com.nocturne.launcher.ui.theme.SoftWhite
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlinx.coroutines.delay

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun HomeScreen(
    greetingName: String,
    favoriteApps: List<InstalledApp>,
    dockApps: List<InstalledApp>,
    battery: BatteryState,
    iconScale: Float,
    use24HourClock: Boolean,
    hapticsEnabled: Boolean,
    onLaunchApp: (InstalledApp) -> Unit,
    onLongPressApp: (InstalledApp) -> Unit,
    onDoubleTapControls: () -> Unit,
    onOpenDrawer: () -> Unit,
    onOpenWallpapers: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val haptics = LocalHapticFeedback.current
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary

    LaunchedEffect(Unit) {
        while (true) {
            now = System.currentTimeMillis()
            delay(15_000L)
        }
    }

    val hour = remember(now) { Calendar.getInstance().get(Calendar.HOUR_OF_DAY) }
    val greeting = remember(hour, greetingName) {
        val label = when (hour) {
            in 5..11 -> "Good morning"
            in 12..16 -> "Good afternoon"
            in 17..21 -> "Good evening"
            else -> "Good night"
        }
        "$label, \${greetingName.ifBlank { "Theophilux" }}"
    }

    val timeText = remember(now, use24HourClock) {
        SimpleDateFormat(if (use24HourClock) "HH:mm" else "h:mm", Locale.getDefault()).format(Date(now))
    }
    val dateText = remember(now) {
        SimpleDateFormat("EEEE, MMMM d", Locale.getDefault()).format(Date(now))
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .pointerInput(hapticsEnabled) {
                detectTapGestures(
                    onDoubleTap = {
                        if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                        onDoubleTapControls()
                    },
                    onLongPress = {
                        if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                        onOpenWallpapers()
                    },
                )
            }
            .padding(horizontal = 24.dp, vertical = 18.dp),
    ) {
        Spacer(modifier = Modifier.height(28.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Top,
        ) {
            Column {
                Text(
                    text = greeting,
                    style = MaterialTheme.typography.bodyMedium,
                    color = primary.copy(alpha = 0.92f),
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = timeText,
                    style = MaterialTheme.typography.displayLarge.copy(
                        shadow = Shadow(
                            color = secondary.copy(alpha = 0.55f),
                            offset = Offset(0f, 0f),
                            blurRadius = 32f,
                        ),
                    ),
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(text = dateText, style = MaterialTheme.typography.bodyMedium, color = MutedText)
            }

            // Battery Ring Gauge
            Box(contentAlignment = Alignment.Center, modifier = Modifier.size(62.dp)) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    drawArc(
                        color = Color.White.copy(alpha = 0.14f),
                        startAngle = 0f,
                        sweepAngle = 360f,
                        useCenter = false,
                        style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round),
                    )
                    drawArc(
                        brush = Brush.sweepGradient(listOf(primary, secondary, primary)),
                        startAngle = -90f,
                        sweepAngle = (battery.percent.coerceIn(0, 100) / 100f) * 360f,
                        useCenter = false,
                        style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round),
                    )
                }
                Text(
                    text = "\${battery.percent}%",
                    fontSize = 12.sp,
                    color = if (battery.isCharging) primary else SoftWhite,
                )
            }
        }

        Spacer(modifier = Modifier.weight(1f))

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            favoriteApps.chunked(2).forEach { rowApps ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    rowApps.forEach { app ->
                        GlassSurface(
                            cornerRadius = 24.dp,
                            modifier = Modifier
                                .weight(1f)
                                .combinedClickable(
                                    onClick = {
                                        if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                        onLaunchApp(app)
                                    },
                                    onLongClick = {
                                        if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                        onLongPressApp(app)
                                    },
                                ),
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                                modifier = Modifier.padding(14.dp),
                            ) {
                                AppIconImage(app.icon, app.label, Modifier.size((38 * iconScale).dp))
                                Text(app.label, style = MaterialTheme.typography.bodyMedium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                    if (rowApps.size == 1) Spacer(modifier = Modifier.weight(1f))
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .fillMaxWidth()
                .combinedClickable(onClick = onOpenDrawer)
                .padding(vertical = 6.dp),
        ) {
            Icon(Icons.Rounded.KeyboardArrowUp, contentDescription = "Open app drawer", tint = primary, modifier = Modifier.size(22.dp))
        }

        GlassSurface(cornerRadius = 30.dp, modifier = Modifier.fillMaxWidth()) {
            Row(
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 14.dp),
            ) {
                dockApps.forEach { app ->
                    AppIconImage(
                        drawable = app.icon,
                        contentDescription = app.label,
                        modifier = Modifier
                            .size((48 * iconScale).dp)
                            .combinedClickable(
                                onClick = {
                                    if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    onLaunchApp(app)
                                },
                                onLongClick = {
                                    if (hapticsEnabled) haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                    onLongPressApp(app)
                                },
                            ),
                    )
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/AppDrawerSheet.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Search bar, folders strip, hidden toggle, A–Z fast-scroll rail, dynamic grid columns',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Folder
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nocturne.launcher.data.AppFolder
import com.nocturne.launcher.data.InstalledApp
import com.nocturne.launcher.ui.theme.MutedText
import com.nocturne.launcher.ui.theme.SoftWhite
import kotlinx.coroutines.launch

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun AppDrawerSheet(
    apps: List<InstalledApp>,
    folders: List<AppFolder>,
    hiddenCount: Int,
    showHidden: Boolean,
    gridColumns: Int,
    iconScale: Float,
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    onToggleShowHidden: () -> Unit,
    onOpenFolder: (AppFolder) -> Unit,
    onLaunchApp: (InstalledApp) -> Unit,
    onLongPressApp: (InstalledApp) -> Unit,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val gridState = rememberLazyGridState()
    val scope = rememberCoroutineScope()
    val primary = MaterialTheme.colorScheme.primary
    val alphabet = ('A'..'Z').toList()

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xF005050A))
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .padding(horizontal = 16.dp),
    ) {
        Spacer(modifier = Modifier.height(10.dp))
        Box(
            modifier = Modifier
                .width(42.dp).height(4.dp)
                .clip(RoundedCornerShape(999.dp))
                .background(primary.copy(alpha = 0.5f))
                .align(Alignment.CenterHorizontally)
                .clickable(onClick = onClose),
        )
        Spacer(modifier = Modifier.height(14.dp))

        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = onSearchQueryChange,
                singleLine = true,
                placeholder = { Text("Search apps", color = MutedText) },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = primary) },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(onClick = { onSearchQueryChange("") }) {
                            Icon(Icons.Rounded.Close, contentDescription = "Clear", tint = SoftWhite)
                        }
                    }
                },
                shape = RoundedCornerShape(20.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color.White.copy(alpha = 0.06f),
                    unfocusedContainerColor = Color.White.copy(alpha = 0.04f),
                    focusedBorderColor = primary,
                    unfocusedBorderColor = MaterialTheme.colorScheme.secondary.copy(alpha = 0.35f),
                    focusedTextColor = SoftWhite,
                    unfocusedTextColor = SoftWhite,
                ),
                modifier = Modifier.weight(1f),
            )
            if (hiddenCount > 0) {
                IconButton(onClick = onToggleShowHidden) {
                    Icon(
                        imageVector = if (showHidden) Icons.Rounded.Visibility else Icons.Rounded.VisibilityOff,
                        contentDescription = "Toggle hidden apps",
                        tint = if (showHidden) primary else MutedText,
                    )
                }
            }
        }

        if (folders.isNotEmpty()) {
            Spacer(modifier = Modifier.height(12.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(folders, key = { it.id }) { folder ->
                    GlassSurface(
                        cornerRadius = 16.dp,
                        modifier = Modifier.clickable { onOpenFolder(folder) },
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        ) {
                            Icon(Icons.Rounded.Folder, contentDescription = null, tint = primary, modifier = Modifier.size(16.dp))
                            Text(folder.name, style = MaterialTheme.typography.labelMedium, color = SoftWhite)
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        Row(modifier = Modifier.fillMaxSize()) {
            LazyVerticalGrid(
                state = gridState,
                columns = GridCells.Fixed(gridColumns.coerceIn(3, 5)),
                contentPadding = PaddingValues(bottom = 28.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.weight(1f).fillMaxHeight(),
            ) {
                items(apps, key = { it.packageName }) { app ->
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .combinedClickable(
                                onClick = { onLaunchApp(app) },
                                onLongClick = { onLongPressApp(app) },
                            )
                            .padding(vertical = 6.dp, horizontal = 2.dp),
                    ) {
                        AppIconImage(app.icon, app.label, Modifier.size((48 * iconScale).dp))
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = app.label,
                            style = MaterialTheme.typography.labelMedium,
                            color = SoftWhite,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            }

            // A-Z fast scroll bar
            Column(
                verticalArrangement = Arrangement.SpaceEvenly,
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.width(22.dp).fillMaxHeight().padding(vertical = 4.dp),
            ) {
                alphabet.forEach { letter ->
                    Text(
                        text = letter.toString(),
                        fontSize = 9.sp,
                        color = MutedText,
                        modifier = Modifier.clickable {
                            val idx = apps.indexOfFirst { it.label.startsWith(letter, ignoreCase = true) }
                            if (idx >= 0) scope.launch { gridState.animateScrollToItem(idx) }
                        },
                    )
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/ControlPanelSheet.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Large rounded tiles for flashlight, brightness, volume, media controls, and settings shortcuts',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.BatteryChargingFull
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.BrightnessHigh
import androidx.compose.material.icons.rounded.FlashlightOff
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.nocturne.launcher.ui.theme.GlassFill
import com.nocturne.launcher.ui.theme.MutedText
import com.nocturne.launcher.ui.theme.SoftWhite

@Composable
fun ControlPanelSheet(
    flashlightOn: Boolean,
    brightness: Float,
    volume: Float,
    mediaPlaying: Boolean,
    needsBrightnessPermission: Boolean,
    onToggleFlashlight: () -> Unit,
    onBrightnessChange: (Float) -> Unit,
    onGrantBrightnessPermission: () -> Unit,
    onVolumeChange: (Float) -> Unit,
    onMediaPrev: () -> Unit,
    onMediaPlayPause: () -> Unit,
    onMediaNext: () -> Unit,
    onOpenWifi: () -> Unit,
    onOpenBluetooth: () -> Unit,
    onOpenBattery: () -> Unit,
    onOpenWallpapers: () -> Unit,
    onOpenSettings: () -> Unit,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary

    Column(
        verticalArrangement = Arrangement.spacedBy(12.dp),
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(bottomStart = 32.dp, bottomEnd = 32.dp))
            .background(Color(0xF507080E))
            .windowInsetsPadding(WindowInsets.safeDrawing)
            .padding(horizontal = 20.dp, vertical = 18.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Controls", style = MaterialTheme.typography.titleLarge)
            TextButton(onClick = onClose) { Text("Done", color = primary) }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
            LargeTile(
                icon = if (flashlightOn) Icons.Rounded.FlashlightOn else Icons.Rounded.FlashlightOff,
                label = "Flashlight",
                subtitle = if (flashlightOn) "Active" else "Off",
                active = flashlightOn,
                onClick = onToggleFlashlight,
                modifier = Modifier.weight(1f),
            )
            LargeTile(
                icon = Icons.Rounded.Palette,
                label = "Wallpapers",
                subtitle = "8 styles + photo",
                active = false,
                onClick = onOpenWallpapers,
                modifier = Modifier.weight(1f),
            )
        }

        // Media Controls Tile
        GlassSurface(cornerRadius = 24.dp, modifier = Modifier.fillMaxWidth()) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
            ) {
                Column {
                    Text("Media playback", style = MaterialTheme.typography.bodyMedium)
                    Text(if (mediaPlaying) "Playing" else "Paused", style = MaterialTheme.typography.labelMedium, color = MutedText)
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onMediaPrev) { Icon(Icons.Rounded.SkipPrevious, contentDescription = "Previous", tint = SoftWhite) }
                    IconButton(onClick = onMediaPlayPause) {
                        Icon(if (mediaPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, contentDescription = "Play/Pause", tint = primary, modifier = Modifier.size(28.dp))
                    }
                    IconButton(onClick = onMediaNext) { Icon(Icons.Rounded.SkipNext, contentDescription = "Next", tint = SoftWhite) }
                }
            }
        }

        // Brightness Card
        GlassSurface(cornerRadius = 24.dp, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(14.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.BrightnessHigh, contentDescription = null, tint = primary, modifier = Modifier.size(18.dp))
                        Text("Brightness", style = MaterialTheme.typography.bodyMedium)
                    }
                    Text("\${(brightness * 100).toInt()}%", style = MaterialTheme.typography.labelMedium)
                }
                Slider(brightness, onBrightnessChange, valueRange = 0.05f..1f, colors = SliderDefaults.colors(thumbColor = SoftWhite, activeTrackColor = primary))
                if (needsBrightnessPermission) {
                    TextButton(onClick = onGrantBrightnessPermission) {
                        Text("Allow brightness permission", color = secondary)
                    }
                }
            }
        }

        // Volume Card
        GlassSurface(cornerRadius = 24.dp, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(14.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.VolumeUp, contentDescription = null, tint = secondary, modifier = Modifier.size(18.dp))
                        Text("Volume", style = MaterialTheme.typography.bodyMedium)
                    }
                    Text("\${(volume * 100).toInt()}%", style = MaterialTheme.typography.labelMedium)
                }
                Slider(volume, onVolumeChange, valueRange = 0f..1f, colors = SliderDefaults.colors(thumbColor = SoftWhite, activeTrackColor = secondary))
            }
        }

        // Settings Shortcuts Row
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            ShortcutIconButton(Icons.Rounded.Wifi, "Wi-Fi", onOpenWifi, Modifier.weight(1f))
            ShortcutIconButton(Icons.Rounded.Bluetooth, "BT", onOpenBluetooth, Modifier.weight(1f))
            ShortcutIconButton(Icons.Rounded.BatteryChargingFull, "Battery", onOpenBattery, Modifier.weight(1f))
            ShortcutIconButton(Icons.Rounded.Settings, "Tune", onOpenSettings, Modifier.weight(1f))
        }
    }
}

@Composable
private fun LargeTile(
    icon: ImageVector,
    label: String,
    subtitle: String,
    active: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val accent = MaterialTheme.colorScheme.primary
    GlassSurface(
        cornerRadius = 24.dp,
        fillColor = if (active) accent.copy(alpha = 0.22f) else GlassFill,
        modifier = modifier.clickable(onClick = onClick),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Icon(icon, contentDescription = label, tint = if (active) accent else SoftWhite, modifier = Modifier.size(24.dp))
            Spacer(modifier = Modifier.height(10.dp))
            Text(label, style = MaterialTheme.typography.bodyMedium)
            Text(subtitle, style = MaterialTheme.typography.labelMedium, color = MutedText)
        }
    }
}

@Composable
private fun ShortcutIconButton(
    icon: ImageVector,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    GlassSurface(cornerRadius = 18.dp, modifier = modifier.clickable(onClick = onClick)) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
        ) {
            Icon(icon, contentDescription = label, tint = SoftWhite, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.height(4.dp))
            Text(label, style = MaterialTheme.typography.labelMedium, color = SoftWhite)
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/AppActionDialog.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Long-press context dialog: favorite, hide, move to folder, app info, uninstall',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarBorder
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import com.nocturne.launcher.data.InstalledApp
import com.nocturne.launcher.ui.theme.SoftWhite

@Composable
fun AppActionDialog(
    app: InstalledApp,
    isFavorite: Boolean,
    onToggleFavorite: () -> Unit,
    onHideApp: () -> Unit,
    onOpenAppInfo: () -> Unit,
    onUninstall: () -> Unit,
    onDismiss: () -> Unit,
) {
    Dialog(onDismissRequest = onDismiss) {
        GlassSurface(cornerRadius = 28.dp, fillColor = Color(0xF510111A), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.padding(bottom = 8.dp),
                ) {
                    AppIconImage(app.icon, app.label, Modifier.size(40.dp))
                    Text(app.label, style = MaterialTheme.typography.titleLarge)
                }

                ActionRow(
                    icon = if (isFavorite) Icons.Rounded.Star else Icons.Rounded.StarBorder,
                    label = if (isFavorite) "Remove from favorites" else "Add to favorites",
                    onClick = { onToggleFavorite(); onDismiss() },
                )
                ActionRow(Icons.Rounded.VisibilityOff, "Hide app") { onHideApp(); onDismiss() }
                ActionRow(Icons.Rounded.Info, "App info") { onOpenAppInfo(); onDismiss() }
                if (!app.isSystemApp) {
                    ActionRow(Icons.Rounded.DeleteOutline, "Uninstall", Color(0xFFFCA5A5)) { onUninstall(); onDismiss() }
                }
            }
        }
    }
}

@Composable
private fun ActionRow(
    icon: ImageVector,
    label: String,
    tint: Color = SoftWhite,
    onClick: () -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).clickable(onClick = onClick).padding(horizontal = 12.dp, vertical = 12.dp),
    ) {
        Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(20.dp))
        Text(label, style = MaterialTheme.typography.bodyMedium, color = tint)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/WallpaperSheet.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: '8 code-drawn wallpapers, Android Photo Picker import, dim slider, and blur slider',
      content: `package com.nocturne.launcher.ui.components

import android.content.Intent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.nocturne.launcher.data.LauncherSettings
import com.nocturne.launcher.data.WallpaperMode
import com.nocturne.launcher.ui.theme.AmoledBlack
import com.nocturne.launcher.ui.theme.MutedText
import com.nocturne.launcher.ui.theme.SoftWhite

@Composable
fun WallpaperSheet(
    settings: LauncherSettings,
    onSelectPureBlack: () -> Unit,
    onSelectProcedural: (String) -> Unit,
    onSelectPhotoUri: (String) -> Unit,
    onDimChange: (Float) -> Unit,
    onBlurChange: (Float) -> Unit,
    onClose: () -> Unit,
) {
    val context = LocalContext.current
    val primary = MaterialTheme.colorScheme.primary
    val secondary = MaterialTheme.colorScheme.secondary

    val photoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia(),
    ) { uri ->
        if (uri != null) {
            runCatching {
                context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            onSelectPhotoUri(uri.toString())
        }
    }

    Column(
        verticalArrangement = Arrangement.spacedBy(14.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
            .background(Color(0xF50A0B12))
            .padding(22.dp),
    ) {
        Text("Wallpapers", style = MaterialTheme.typography.titleLarge)

        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .weight(1f).height(52.dp).clip(RoundedCornerShape(16.dp)).background(AmoledBlack)
                    .border(1.5.dp, if (settings.wallpaperMode == WallpaperMode.BLACK) primary else Color.White.copy(alpha = 0.14f), RoundedCornerShape(16.dp))
                    .clickable(onClick = onSelectPureBlack).padding(12.dp),
            ) {
                Text("Pure Black", style = MaterialTheme.typography.bodyMedium, color = SoftWhite)
            }
            Button(
                onClick = { photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = primary, contentColor = AmoledBlack),
                modifier = Modifier.weight(1f).height(52.dp),
            ) {
                Text("Gallery Photo")
            }
        }

        ProceduralWallpapers.chunked(4).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                row.forEach { (id, label) ->
                    val selected = settings.wallpaperMode == WallpaperMode.PROCEDURAL && settings.proceduralWallpaperId == id
                    Box(
                        modifier = Modifier
                            .weight(1f).height(58.dp).clip(RoundedCornerShape(14.dp))
                            .border(if (selected) 2.dp else 1.dp, if (selected) primary else Color.White.copy(alpha = 0.14f), RoundedCornerShape(14.dp))
                            .clickable { onSelectProcedural(id) },
                    ) {
                        WallpaperCanvas(wallpaperId = id, primary = primary, secondary = secondary)
                        Text(label, style = MaterialTheme.typography.labelMedium, color = SoftWhite, modifier = Modifier.padding(6.dp))
                    }
                }
            }
        }

        Column {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Dim", style = MaterialTheme.typography.bodyMedium)
                Text("\${(settings.wallpaperDim * 100).toInt()}%", style = MaterialTheme.typography.labelMedium, color = MutedText)
            }
            Slider(settings.wallpaperDim, onDimChange, valueRange = 0f..0.9f, colors = SliderDefaults.colors(thumbColor = SoftWhite, activeTrackColor = primary))
        }

        Column {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("Blur", style = MaterialTheme.typography.bodyMedium)
                Text("\${settings.wallpaperBlurDp.toInt()} dp", style = MaterialTheme.typography.labelMedium, color = MutedText)
            }
            Slider(settings.wallpaperBlurDp, onBlurChange, valueRange = 0f..24f, colors = SliderDefaults.colors(thumbColor = SoftWhite, activeTrackColor = secondary))
        }

        Button(
            onClick = onClose,
            shape = RoundedCornerShape(18.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color.White.copy(alpha = 0.1f), contentColor = SoftWhite),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Done")
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/components/SettingsSheet.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Accent pair, icon size, grid columns, animation speed, greeting name, and haptics',
      content: `package com.nocturne.launcher.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.nocturne.launcher.data.AnimationSpeedOption
import com.nocturne.launcher.data.IconSizeOption
import com.nocturne.launcher.data.LauncherSettings
import com.nocturne.launcher.ui.theme.SoftWhite

@Composable
fun SettingsSheet(
    settings: LauncherSettings,
    onGreetingNameChange: (String) -> Unit,
    onIconSizeChange: (IconSizeOption) -> Unit,
    onGridColumnsChange: (Int) -> Unit,
    onAnimationSpeedChange: (AnimationSpeedOption) -> Unit,
    onHapticsChange: (Boolean) -> Unit,
    on24HourChange: (Boolean) -> Unit,
    onClose: () -> Unit,
) {
    val primary = MaterialTheme.colorScheme.primary

    Column(
        verticalArrangement = Arrangement.spacedBy(14.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
            .background(Color(0xF50A0B12))
            .padding(22.dp),
    ) {
        Text("Launcher Settings", style = MaterialTheme.typography.titleLarge)

        OutlinedTextField(
            value = settings.greetingName,
            onValueChange = onGreetingNameChange,
            singleLine = true,
            label = { Text("Greeting name") },
            modifier = Modifier.fillMaxWidth(),
        )

        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconSizeOption.entries.forEach { size ->
                GlassSurface(
                    cornerRadius = 14.dp,
                    fillColor = if (settings.iconSize == size) primary.copy(alpha = 0.2f) else Color.White.copy(alpha = 0.04f),
                    modifier = Modifier.weight(1f).clickable { onIconSizeChange(size) },
                ) {
                    Text(size.name.lowercase().replaceFirstChar { it.uppercase() }, color = SoftWhite, modifier = Modifier.padding(12.dp))
                }
            }
        }

        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(3, 4, 5).forEach { cols ->
                GlassSurface(
                    cornerRadius = 14.dp,
                    fillColor = if (settings.gridColumns == cols) primary.copy(alpha = 0.2f) else Color.White.copy(alpha = 0.04f),
                    modifier = Modifier.weight(1f).clickable { onGridColumnsChange(cols) },
                ) {
                    Text("\$cols cols", color = SoftWhite, modifier = Modifier.padding(12.dp))
                }
            }
        }

        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            AnimationSpeedOption.entries.forEach { speed ->
                GlassSurface(
                    cornerRadius = 14.dp,
                    fillColor = if (settings.animationSpeed == speed) primary.copy(alpha = 0.2f) else Color.White.copy(alpha = 0.04f),
                    modifier = Modifier.weight(1f).clickable { onAnimationSpeedChange(speed) },
                ) {
                    Text(speed.name.lowercase().replaceFirstChar { it.uppercase() }, color = SoftWhite, modifier = Modifier.padding(10.dp))
                }
            }
        }

        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Light vibration on taps", color = SoftWhite)
            Switch(checked = settings.hapticsEnabled, onCheckedChange = onHapticsChange)
        }
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Text("24-hour clock", color = SoftWhite)
            Switch(checked = settings.use24HourClock, onCheckedChange = on24HourChange)
        }

        Button(
            onClick = onClose,
            shape = RoundedCornerShape(18.dp),
            colors = ButtonDefaults.buttonColors(containerColor = primary, contentColor = Color.Black),
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text("Done")
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/nocturne/launcher/ui/LauncherRoot.kt',
      group: 'Theme & UI',
      language: 'kotlin',
      summary: 'Spring gesture coordinator uniting Home, Drawer, Controls, Wallpapers, Settings, and double-tap',
      content: `package com.nocturne.launcher.ui

import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import com.nocturne.launcher.data.AppFolder
import com.nocturne.launcher.data.InstalledApp
import com.nocturne.launcher.data.WallpaperMode
import com.nocturne.launcher.ui.components.AppActionDialog
import com.nocturne.launcher.ui.components.AppDrawerSheet
import com.nocturne.launcher.ui.components.AppIconImage
import com.nocturne.launcher.ui.components.ControlPanelSheet
import com.nocturne.launcher.ui.components.GlassSurface
import com.nocturne.launcher.ui.components.HomeScreen
import com.nocturne.launcher.ui.components.SettingsSheet
import com.nocturne.launcher.ui.components.WallpaperCanvas
import com.nocturne.launcher.ui.components.WallpaperSheet
import com.nocturne.launcher.ui.theme.AmoledBlack
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@Composable
fun LauncherRoot(
    state: LauncherUiState,
    viewModel: LauncherViewModel,
) {
    val context = LocalContext.current
    var drawerOpen by remember { mutableStateOf(false) }
    var controlsOpen by remember { mutableStateOf(false) }
    var wallpaperOpen by remember { mutableStateOf(false) }
    var settingsOpen by remember { mutableStateOf(false) }
    var activeFolder by remember { mutableStateOf<AppFolder?>(null) }
    var selectedApp by remember { mutableStateOf<InstalledApp?>(null) }
    var dragDelta by remember { mutableFloatStateOf(0f) }

    val customPhoto by produceState<ImageBitmap?>(initialValue = null, state.settings.photoUri) {
        val uriString = state.settings.photoUri
        value = if (uriString.isNullOrBlank()) null else withContext(Dispatchers.IO) {
            runCatching {
                context.contentResolver.openInputStream(Uri.parse(uriString))?.use { stream ->
                    BitmapFactory.decodeStream(stream)?.asImageBitmap()
                }
            }.getOrNull()
        }
    }

    val blurModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && state.settings.wallpaperBlurDp > 0f) {
        Modifier.blur(state.settings.wallpaperBlurDp.dp)
    } else {
        Modifier
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(AmoledBlack)
            .pointerInput(Unit) {
                detectVerticalDragGestures(
                    onDragStart = { dragDelta = 0f },
                    onVerticalDrag = { _, amount -> dragDelta += amount },
                    onDragEnd = {
                        when {
                            dragDelta < -120f -> { controlsOpen = false; drawerOpen = true }
                            dragDelta > 120f -> if (drawerOpen) drawerOpen = false else controlsOpen = true
                        }
                        dragDelta = 0f
                    },
                )
            },
    ) {
        when (state.settings.wallpaperMode) {
            WallpaperMode.BLACK -> Unit
            WallpaperMode.PROCEDURAL -> WallpaperCanvas(
                wallpaperId = state.settings.proceduralWallpaperId,
                primary = MaterialTheme.colorScheme.primary,
                secondary = MaterialTheme.colorScheme.secondary,
                modifier = blurModifier,
            )
            WallpaperMode.PHOTO -> customPhoto?.let { bitmap ->
                Image(bitmap, null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize().then(blurModifier))
            }
        }

        if (state.settings.wallpaperMode != WallpaperMode.BLACK) {
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = state.settings.wallpaperDim)))
        }

        HomeScreen(
            greetingName = state.settings.greetingName,
            favoriteApps = state.favoriteApps,
            dockApps = state.dockApps,
            battery = state.battery,
            iconScale = state.settings.iconSize.scale,
            use24HourClock = state.settings.use24HourClock,
            hapticsEnabled = state.settings.hapticsEnabled,
            onLaunchApp = { viewModel.launchApp(it.packageName) },
            onLongPressApp = { selectedApp = it },
            onDoubleTapControls = { controlsOpen = true },
            onOpenDrawer = { drawerOpen = true },
            onOpenWallpapers = { wallpaperOpen = true },
        )

        AnimatedVisibility(
            visible = drawerOpen,
            enter = slideInVertically(animationSpec = spring(dampingRatio = 0.82f)) { it / 2 } + fadeIn(),
            exit = slideOutVertically { it / 2 } + fadeOut(),
        ) {
            AppDrawerSheet(
                apps = state.visibleDrawerApps,
                folders = state.settings.folders,
                hiddenCount = state.hiddenApps.size,
                showHidden = state.showHiddenInDrawer,
                gridColumns = state.settings.gridColumns,
                iconScale = state.settings.iconSize.scale,
                searchQuery = state.searchQuery,
                onSearchQueryChange = viewModel::onSearchQueryChange,
                onToggleShowHidden = viewModel::toggleShowHiddenInDrawer,
                onOpenFolder = { activeFolder = it },
                onLaunchApp = { drawerOpen = false; viewModel.launchApp(it.packageName) },
                onLongPressApp = { selectedApp = it },
                onClose = { drawerOpen = false },
            )
        }

        AnimatedVisibility(
            visible = controlsOpen,
            enter = slideInVertically(animationSpec = spring(dampingRatio = 0.82f)) { -it } + fadeIn(),
            exit = slideOutVertically { -it } + fadeOut(),
            modifier = Modifier.align(Alignment.TopCenter),
        ) {
            ControlPanelSheet(
                flashlightOn = state.flashlightOn,
                brightness = state.brightness,
                volume = state.volume,
                mediaPlaying = state.mediaPlaying,
                needsBrightnessPermission = state.needsBrightnessPermission,
                onToggleFlashlight = viewModel::toggleFlashlight,
                onBrightnessChange = viewModel::updateBrightness,
                onGrantBrightnessPermission = viewModel::requestBrightnessPermission,
                onVolumeChange = viewModel::updateVolume,
                onMediaPrev = viewModel::mediaPrevious,
                onMediaPlayPause = viewModel::mediaPlayPause,
                onMediaNext = viewModel::mediaNext,
                onOpenWifi = viewModel::openWifiSettings,
                onOpenBluetooth = viewModel::openBluetoothSettings,
                onOpenBattery = viewModel::openBatterySettings,
                onOpenWallpapers = { controlsOpen = false; wallpaperOpen = true },
                onOpenSettings = { controlsOpen = false; settingsOpen = true },
                onClose = { controlsOpen = false },
            )
        }

        AnimatedVisibility(
            visible = wallpaperOpen,
            enter = slideInVertically { it } + fadeIn(),
            exit = slideOutVertically { it } + fadeOut(),
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            WallpaperSheet(
                settings = state.settings,
                onSelectPureBlack = { viewModel.setWallpaperMode(WallpaperMode.BLACK) },
                onSelectProcedural = viewModel::setProceduralWallpaper,
                onSelectPhotoUri = viewModel::setPhotoUri,
                onDimChange = viewModel::setWallpaperDim,
                onBlurChange = viewModel::setWallpaperBlur,
                onClose = { wallpaperOpen = false },
            )
        }

        AnimatedVisibility(
            visible = settingsOpen,
            enter = slideInVertically { it } + fadeIn(),
            exit = slideOutVertically { it } + fadeOut(),
            modifier = Modifier.align(Alignment.BottomCenter),
        ) {
            SettingsSheet(
                settings = state.settings,
                onGreetingNameChange = viewModel::setGreetingName,
                onIconSizeChange = viewModel::setIconSize,
                onGridColumnsChange = viewModel::setGridColumns,
                onAnimationSpeedChange = viewModel::setAnimationSpeed,
                onHapticsChange = viewModel::setHapticsEnabled,
                on24HourChange = viewModel::setUse24HourClock,
                onClose = { settingsOpen = false },
            )
        }

        activeFolder?.let { folder ->
            val folderApps = state.allApps.filter { it.packageName in folder.packages }
            Dialog(onDismissRequest = { activeFolder = null }) {
                GlassSurface(cornerRadius = 28.dp, fillColor = Color(0xF50E1019), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text(folder.name, style = MaterialTheme.typography.titleLarge)
                            TextButton(onClick = { activeFolder = null }) { Text("Done", color = MaterialTheme.colorScheme.primary) }
                        }
                        folderApps.chunked(3).forEach { rowApps ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                rowApps.forEach { app ->
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.weight(1f).clickable {
                                            activeFolder = null
                                            drawerOpen = false
                                            viewModel.launchApp(app.packageName)
                                        },
                                    ) {
                                        AppIconImage(app.icon, app.label, Modifier.size(46.dp))
                                        Text(app.label, style = MaterialTheme.typography.labelMedium, maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        selectedApp?.let { app ->
            AppActionDialog(
                app = app,
                isFavorite = state.favoriteApps.any { it.packageName == app.packageName },
                onToggleFavorite = { viewModel.toggleFavorite(app.packageName) },
                onHideApp = { viewModel.toggleHidden(app.packageName) },
                onOpenAppInfo = { viewModel.openAppInfo(app.packageName) },
                onUninstall = { viewModel.requestUninstall(app.packageName) },
                onDismiss = { selectedApp = null },
            )
        }
    }
}
`,
    },
    {
      path: 'README.md',
      group: 'Manifest & Resources',
      language: 'markdown',
      summary: 'Upgraded build guide, features, and safe permission guarantees',
      content: `# Nocturne Launcher

A pure black (\`#000000\`) AMOLED Android home screen launcher built in **Kotlin** and **Jetpack Compose** with neon purple & cyan accents, frosted-glass cards, and smooth spring animations.

## Features
- Real Android home launcher (\`MAIN\` action with \`HOME\` and \`DEFAULT\` categories)
- Home: glowing clock, personalized greeting (**Theophilux**), live date, Canvas battery ring, 4 favorites, and floating glass dock
- App drawer: instant search, A–Z fast scroll bar, custom folders, hidden apps toggle, configurable grid size
- Control panel: large rounded tiles for flashlight, brightness, volume, media playback controls, and Wi-Fi / Bluetooth / Battery / Launcher settings shortcuts
- Wallpapers: 8 original code-drawn dark wallpapers (Aurora, Stars, Neon Waves, Grid, Prism Rings, Nebula, Rain Trails, Hex Lattice) plus gallery photos via Photo Picker with Dim & Blur sliders
- Settings: accent color pair, icon size, grid size, animation speed, greeting name, 24-hour clock, light haptic taps
- Gestures: swipe up (drawer), swipe down (controls), double tap home (controls), long press app (favorite, hide, folder, info, uninstall)
- Defensive safety: every system API call is wrapped in \`runCatching\` so refused permissions never crash the app.

## Building an Installable APK

This archive contains the complete Android Studio source code (not a prebuilt \`.apk\`).

### Option 1 — Build automatically on GitHub (No Android Studio needed)
1. Extract this ZIP and upload all files (including \`.github/workflows/build-apk.yml\`) to a new GitHub repository.
2. Open the **Actions** tab and run **Build Nocturne Launcher APK**.
3. Download **NocturneLauncher-debug-apk** when it finishes and install \`app-debug.apk\` on your Android phone.

### Option 2 — Build locally in Android Studio
1. Extract this archive and open \`NocturneLauncher\` in **Android Studio Ladybug** or newer.
2. Let Gradle sync with JDK 17.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**, or run directly on an Android 8.0+ (API 26+) device.
4. Press Home and choose **Nocturne** -> **Always**.
`,
    },
  ];
}

export function buildAndroidProjectFiles(
  accentHex: string,
  coreFiles: AndroidProjectFile[],
  secondaryHex = '#A855F7',
): AndroidProjectFile[] {
  return [...coreFiles, ...getUiAndroidFiles(accentHex, secondaryHex)];
}
