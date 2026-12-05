import { h, render } from 'preact';
import GlassFolder from 'pixlify:glass-folder';

const colors = ['rgba(71, 190, 191, .26)', 'rgba(233, 142, 133, .28)', 'rgba(168, 130, 211, .25)'];
const fileForms = new Intl.PluralRules('ru');
const suffixes = {one:'файл', few:'файла', many:'файлов'};

let nextFolderId = 0;
class FamilyFolder extends HTMLElement {
  connectedCallback() {
    const svgId = 'family-folder-' + ++nextFolderId;
    this.update = () => {
      const count = Number(this.dataset.count);
      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const items = this.dataset.previews.split(' ').filter(Boolean).map(type => ({
        image: type === 'document' ? './assets/medcard-document.webp' : './assets/folder-files/' + type + '.webp'
      }));
      render(h(GlassFolder, {
        mode: 'peek', svgId, theme, title:this.dataset.name, count, suffix:suffixes[fileForms.select(count)] || 'файлов', items,
        folder:{scale:1.02, radius:28, blur:6, cardRatio:.79, spread:1.3, tint:colors[Number(this.dataset.tone)]},
        font:{fontFamily:'Montserrat, system-ui, sans-serif'}
      }),this);
    };
    this.update();
    this.themeObserver = new MutationObserver(this.update);
    this.themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  }
  disconnectedCallback() {
    this.themeObserver.disconnect();
    render(null,this);
  }
}
customElements.define('family-glass-folder', FamilyFolder);
