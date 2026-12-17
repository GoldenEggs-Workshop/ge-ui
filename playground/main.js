import { createApp } from 'vue'
import '../styles/index.css'
import './iconfont.css'
import './docs-style.css'
import GeUI from '../index.js'
import App from './App.vue'

createApp(App).use(GeUI).mount('#app')
