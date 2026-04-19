/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_CDN_PROVIDER?: string;
  readonly VITE_CLOUDINARY_CLOUD_NAME?: string;
  readonly VITE_CLOUDINARY_UPLOAD_PRESET?: string;
  readonly VITE_CLOUDINARY_FOLDER?: string;
  readonly VITE_IMGIX_SOURCE?: string;
  readonly VITE_CUSTOM_CDN_URL?: string;
  readonly VITE_SENTRY_DSN?: string;
  readonly VITE_THEME_COLOR?: string;
  readonly VITE_BACKGROUND_COLOR?: string;
  readonly MODE: 'development' | 'production';
  readonly DEV: boolean;
  readonly PROD: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
