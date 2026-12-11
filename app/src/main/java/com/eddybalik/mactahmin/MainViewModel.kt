package com.eddybalik.mactahmin

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

data class UiState(
    val data: AppData? = null,
    val loading: Boolean = true,
    val error: String? = null,
)

class MainViewModel(app: Application) : AndroidViewModel(app) {
    private val cache = File(app.filesDir, "app.json")
    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state

    init {
        viewModelScope.launch {
            val cached = withContext(Dispatchers.IO) {
                runCatching { if (cache.exists()) parseAppData(cache.readText()) else null }.getOrNull()
            }
            if (cached != null) _state.value = UiState(cached, loading = true)
            refresh()
        }
    }

    fun refresh() {
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            val result = withContext(Dispatchers.IO) {
                runCatching {
                    val url = BuildConfig.DATA_URL + "?t=" + (System.currentTimeMillis() / 600_000)
                    val conn = URL(url).openConnection() as HttpURLConnection
                    conn.connectTimeout = 15_000
                    conn.readTimeout = 20_000
                    try {
                        val text = conn.inputStream.bufferedReader().use { it.readText() }
                        val parsed = parseAppData(text)
                        cache.writeText(text)
                        parsed
                    } finally {
                        conn.disconnect()
                    }
                }
            }
            _state.value = result.fold(
                onSuccess = { UiState(it, loading = false) },
                onFailure = {
                    _state.value.copy(
                        loading = false,
                        error = "Güncel veriler alınamadı. İnternet bağlantınızı kontrol edin.",
                    )
                },
            )
        }
    }
}
