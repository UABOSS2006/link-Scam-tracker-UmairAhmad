// Small DOM helpers shared by every feature.
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), {textContent: text ?? "", className: cls || ""});
