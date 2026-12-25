import { defineConfig } from 'astro/config';
// CSS ditanam di HTML supaya tampilan pertama tidak menunggu file terpisah
export default defineConfig({
  site: 'https://daffasuha.cv',
  build: { inlineStylesheets: 'always' },
});
