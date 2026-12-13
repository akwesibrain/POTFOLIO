import js from '@eslint/js'
import globals from 'globals'
export default [js.configs.recommended,{files:['preview/*.js'],languageOptions:{globals:globals.browser}},{files:['*.mjs'],languageOptions:{globals:globals.node}}]
