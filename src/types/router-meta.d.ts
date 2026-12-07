import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    permissions?: string[]
    roles?: string[]
  }
}
