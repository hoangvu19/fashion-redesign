/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WEATHER_API_KEY?: string;
  readonly VITE_WEATHER_API_BASE?: string;
  readonly VITE_SITE_LOGO_URL?: string;
  readonly VITE_HOME_BANNER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
