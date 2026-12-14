import {build} from 'vite'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
await build({base:'./',build:{assetsInlineLimit:1000000,rollupOptions:{output:{inlineDynamicImports:true}}}})
const asset=ext=>readFileSync('dist/assets/'+readdirSync('dist/assets').find(f=>f.endsWith(ext)),'utf8')
writeFileSync('BarghYar.html',readFileSync('index.html','utf8').replace('<script type=module src="/main.js"></script>',()=>'<style>'+asset('.css')+'</style><script type=module>'+asset('.js').replaceAll('</script','<\\/script')+'</script>'))
import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('docs',{recursive:true})
copyFileSync('BarghYar.html','docs/index.html')
