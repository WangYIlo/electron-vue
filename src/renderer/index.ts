import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import "@renderer/styles/index.scss";
import 'element-plus/dist/index.css'

const app = createApp(App)
app.use(router)  
app.use(ElementPlus)
app.mount("body")