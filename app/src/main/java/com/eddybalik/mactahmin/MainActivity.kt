package com.eddybalik.mactahmin

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SportsSoccer
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.eddybalik.mactahmin.ui.AboutScreen
import com.eddybalik.mactahmin.ui.AccuracyScreen
import com.eddybalik.mactahmin.ui.AppTheme
import com.eddybalik.mactahmin.ui.DetailScreen
import com.eddybalik.mactahmin.ui.MatchesScreen
import com.eddybalik.mactahmin.ui.StandingsScreen

private enum class Tab(val title: String, val icon: ImageVector) {
    Matches("Tahminler", Icons.Filled.SportsSoccer),
    Table("Puan Durumu", Icons.Filled.TableChart),
    Accuracy("Başarı", Icons.Filled.EmojiEvents),
    About("Hakkında", Icons.Filled.Info),
}

class MainActivity : ComponentActivity() {
    private val vm: MainViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        Ads.start(this) {}
        setContent { AppTheme { App(vm, this) } }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun App(vm: MainViewModel, activity: ComponentActivity) {
    val state by vm.state.collectAsStateWithLifecycle()
    var tab by rememberSaveable { mutableStateOf(Tab.Matches) }
    var openId by rememberSaveable { mutableStateOf<String?>(null) }
    val data = state.data
    val open = data?.matches?.firstOrNull { it.id == openId }

    BackHandler(enabled = openId != null) { openId = null }
    LaunchedEffect(openId) { if (openId != null) Ads.onDetailOpened(activity) }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = {
                    Text(if (open != null) "${open.home} – ${open.away}" else tab.title,
                        fontWeight = FontWeight.Bold, maxLines = 1)
                },
                navigationIcon = {
                    if (open != null) {
                        IconButton(onClick = { openId = null }) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Geri")
                        }
                    }
                },
                actions = {
                    if (open == null) {
                        IconButton(onClick = { vm.refresh() }) {
                            Icon(Icons.Filled.Refresh, contentDescription = "Yenile")
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background),
            )
        },
        bottomBar = {
            Column {
                BannerAd()
                if (open == null) {
                    NavigationBar(containerColor = MaterialTheme.colorScheme.surfaceContainer) {
                        Tab.entries.forEach { t ->
                            NavigationBarItem(
                                selected = tab == t,
                                onClick = { tab = t },
                                icon = { Icon(t.icon, contentDescription = t.title) },
                                label = { Text(t.title) },
                            )
                        }
                    }
                }
            }
        },
    ) { pad ->
        Box(Modifier.fillMaxSize().padding(pad)) {
            when {
                data == null && state.loading -> CircularProgressIndicator(Modifier.align(Alignment.Center))
                data == null -> ErrorView(state.error ?: "Bir hata oluştu.") { vm.refresh() }
                open != null -> DetailScreen(open, data)
                else -> when (tab) {
                    Tab.Matches -> MatchesScreen(data) { openId = it.id }
                    Tab.Table -> StandingsScreen(data)
                    Tab.Accuracy -> AccuracyScreen(data)
                    Tab.About -> AboutScreen(data)
                }
            }
            if (data != null && state.loading) {
                LinearProgressIndicator(Modifier.fillMaxWidth().align(Alignment.TopCenter))
            }
        }
    }
}

@Composable
private fun ErrorView(message: String, onRetry: () -> Unit) {
    Column(
        Modifier.fillMaxSize().padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = androidx.compose.foundation.layout.Arrangement.Center,
    ) {
        Text(message, textAlign = TextAlign.Center)
        Button(onClick = onRetry, modifier = Modifier.padding(top = 16.dp)) { Text("Tekrar dene") }
    }
}
