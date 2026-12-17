plugins { id("com.android.application") }

fun env(n: String, d: String = "") = System.getenv(n)?.takeIf { it.isNotBlank() } ?: d
val surum = env("VERSION_CODE", "1").toInt()

android {
    namespace = "com.turkunyolu.app"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.turkunyolu.app"
        minSdk = 26
        targetSdk = 36
        versionCode = surum
        versionName = "1.0.$surum"
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
