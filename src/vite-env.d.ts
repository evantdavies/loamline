/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional relay address baked in at build time, e.g. wss://relay.example.com. */
  readonly VITE_RELAY_URL?: string;
}
