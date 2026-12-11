package com.eddybalik.mactahmin

import android.app.Activity
import android.content.Context
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.viewinterop.AndroidView
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
import com.google.android.gms.ads.interstitial.InterstitialAd
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback
import com.google.android.ump.ConsentRequestParameters
import com.google.android.ump.UserMessagingPlatform
import java.util.concurrent.atomic.AtomicBoolean

object Ads {
    private val initialized = AtomicBoolean(false)
    private var interstitial: InterstitialAd? = null
    private var detailOpens = 0
    var ready by mutableStateOf(false)
        private set

    /** Önce kullanıcı onayı (GDPR/KVKK) alınır, sonra reklamlar başlatılır. */
    fun start(activity: Activity, onReady: () -> Unit) {
        val consent = UserMessagingPlatform.getConsentInformation(activity)
        val params = ConsentRequestParameters.Builder().build()
        consent.requestConsentInfoUpdate(activity, params, {
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity) {
                if (consent.canRequestAds()) init(activity, onReady)
            }
        }, {
            if (consent.canRequestAds()) init(activity, onReady)
        })
        if (consent.canRequestAds()) init(activity, onReady)
    }

    private fun init(activity: Activity, onReady: () -> Unit) {
        if (!initialized.compareAndSet(false, true)) return
        MobileAds.initialize(activity) {
            ready = true
            loadInterstitial(activity.applicationContext)
            activity.runOnUiThread(onReady)
        }
    }

    private fun loadInterstitial(context: Context) {
        InterstitialAd.load(
            context, BuildConfig.INTERSTITIAL_ID, AdRequest.Builder().build(),
            object : InterstitialAdLoadCallback() {
                override fun onAdLoaded(ad: InterstitialAd) {
                    interstitial = ad
                }
                override fun onAdFailedToLoad(error: LoadAdError) {
                    interstitial = null
                }
            },
        )
    }

    /** Her 3 maç detayından birinde tam ekran reklam gösterir. */
    fun onDetailOpened(activity: Activity) {
        if (!ready) return
        detailOpens++
        val ad = interstitial ?: return
        if (detailOpens % 3 == 0) {
            interstitial = null
            ad.show(activity)
            loadInterstitial(activity.applicationContext)
        }
    }
}

@Composable
fun BannerAd(modifier: Modifier = Modifier) {
    if (!Ads.ready) return
    val width = LocalConfiguration.current.screenWidthDp
    AndroidView(
        modifier = modifier.fillMaxWidth(),
        factory = { ctx ->
            AdView(ctx).apply {
                setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(ctx, width))
                adUnitId = BuildConfig.BANNER_ID
                loadAd(AdRequest.Builder().build())
            }
        },
    )
}
