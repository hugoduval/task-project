import { createApp } from 'vue'
import { createPinia } from 'pinia'

import './main.css'
import App from './App.vue'
import router from './router'
import { useI18n } from '@/i18n'
import { getStoredLocale } from '@/i18n/locales'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)

const { setLocale } = useI18n()
setLocale(getStoredLocale())

app.mount('#app')
