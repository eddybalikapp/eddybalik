package com.eddybalik.mactahmin.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Green = Color(0xFF3DDC84)
val GreenDark = Color(0xFF0F3D2E)
val Gold = Color(0xFFFFC43D)
val Red = Color(0xFFFF5C5C)
val Gray = Color(0xFF8A9A93)
val HomeColor = Color(0xFF3DDC84)
val DrawColor = Color(0xFF9AA5A0)
val AwayColor = Color(0xFF5CA8FF)

private val Scheme = darkColorScheme(
    primary = Green,
    onPrimary = Color(0xFF00210F),
    secondary = Gold,
    background = Color(0xFF0E1512),
    surface = Color(0xFF0E1512),
    surfaceVariant = Color(0xFF18221E),
    surfaceContainer = Color(0xFF151E1A),
    surfaceContainerHigh = Color(0xFF1B2621),
    onBackground = Color(0xFFE6EDE9),
    onSurface = Color(0xFFE6EDE9),
    onSurfaceVariant = Color(0xFFA9B6B0),
    outline = Color(0xFF34423C),
)

@Composable
fun AppTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = Scheme, content = content)
}
