/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'virtual:pwa-register/vue' {
  import type { Ref } from 'vue'
  export interface UseRegisterSWReturn {
    needRefresh: Ref<boolean>
    offlineReady: Ref<boolean>
    updateServiceWorker: (reloadPage?: boolean) => Promise<void>
  }
  export function useRegisterSW(options?: { immediate?: boolean }): UseRegisterSWReturn
}
