import { learnHref } from './learn-links.mjs';

const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const words = (node) => node.value ?? (node.children || []).map(words).join('');

/** Only Learn content gets the article presentation and link policy. */
export default function learnMarkdown() {
  return { name: 'learn-article', before(root, context) {
    const data = context.data.astro?.frontmatter;
    if (!data?.cover?.startsWith('/learn/')) return;
    const tree = JSON.parse(JSON.stringify(root));
    tree.children = tree.children.filter((node) => node.tagName !== 'h1');
    const start = tree.children.findIndex((node) => node.tagName === 'h2' && words(node) === 'Try this yourself');
    if (start !== -1) {
      let end = start + 1;
      while (end < tree.children.length && tree.children[end].tagName !== 'h2') end++;
      const section = tree.children.slice(start, end);
      section[0].properties.id = 'try-this-yourself';
      // Keep the source sentence intact; the button is the sole course link.
      const unlink = (node) => {
        if (node.tagName === 'a') { node.tagName = 'span'; node.properties = {}; }
        node.children?.forEach(unlink);
      };
      section.forEach(unlink);
      section.push(element('a', {
        href: data.course.url, className: ['rsa-btn', 'learn-practice'],
      }, [text('Practice it free')]));
      tree.children.splice(start, end - start, element('aside', {
        className: ['learn-try'], ariaLabelledBy: section[0].properties.id,
      }, section));
    }
    const decorate = (node) => {
      if (node.tagName === 'a' && node.properties.href) {
        node.properties.href = learnHref(node.properties.href, data.slug);
      }
      if (node.tagName === 'pre') {
        node.properties = { className: ['rsa-console'], tabIndex: 0, ariaLabel: 'Code example' };
        return;
      }
      node.children?.forEach(decorate);
      if (node.children) node.children = node.children.map((child) => {
        if (child.tagName === 'table') return element('div', {
          className: ['learn-table'], tabIndex: 0, role: 'region', ariaLabel: 'Example results',
        }, [child]);
        if (child.tagName !== 'pre') return child;
        return element('div', { className: ['learn-code'] }, [
          element('button', { type: 'button', className: ['learn-copy'], hidden: true, ariaLabel: 'Copy code' }, [text('Copy')]),
          child,
        ]);
      });
    };
    decorate(tree);
    context.replaceNode(root, tree);
  } };
}
