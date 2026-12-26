// Colours for Contract code: strings, comments, keywords, names and numbers.
export const escape = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
export const paint = (code: string) =>
  escape(code).replace(/(\/\/[^\n]*)|(&quot;.*?&quot;|`[^`]*`)|\b(use|from|component|state|action|view|if|else|for|in|type|resource|provide|inject|task|when|every|as|shape|true|false)\b|\b([A-Z]\w*)\b|\b(\d+)\b/g,
    (all, comment, text, word, name, number) => {
      const kind = comment ? "c" : text ? "s" : word ? "k" : name ? "n" : number ? "d" : ""
      return `<i class="${kind}">${all}</i>`
    })
