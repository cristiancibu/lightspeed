// The version, and the Releases page, which is made from CHANGELOG.md.
import { join } from "node:path"
import { root } from "./source.ts"

const settings = await Bun.file(join(root, "packages/ui/package.json")).json()
export const version: string = settings.version
/** What `bun add` takes: the package as it is attached to its release on GitHub. scripts/release.sh puts it there. */
export const tarball = `https://github.com/cristiancibu/lightspeed/releases/download/v${version}/lightspeed-ui-${version}.tgz`
const text = await Bun.file(join(root, "CHANGELOG.md")).text()

export const releases = (code: (text: string, plain?: boolean) => string, prose: (s: string) => string) => {
  const parts = text.split(/^## /m).slice(1).map(part => {
    const [name, ...rest] = part.split("\n")
    const body = rest.join("\n").trim().split(/\n{2,}/).map(block =>
      block.startsWith("### ") ? `<h4>${prose(block.slice(4))}</h4>` : block.startsWith("- ") ? `<ul>${block.split(/\n?^- /m).filter(Boolean).map(l => `<li>${prose(l)}</li>`).join("")}</ul>` : `<p>${prose(block)}</p>`).join("")
    return `<h3 id="v${name.trim()}">${name.trim()}</h3>${body}`
  })
  return `<h1>Releases</h1><p class="lead">The newest version is ${version}, tested with Exact ${settings.exact.version} at <a href="https://github.com/expo/exact/commit/${settings.exact.commit}"><code>${settings.exact.commit}</code></a>.</p>
<h2 id="versions">What the numbers mean</h2><p>Lightspeed has one version for all of it: components, blocks, theme and command. It follows <a href="https://semver.org">semantic versioning</a>.</p>
<ul><li><strong>0.1.1</strong>, the last number: fixes. Your code keeps working.</li><li><strong>0.2.0</strong>, the middle number: new things, and possibly changes to your code. The notes say what to change and how.</li><li><strong>1.0.0</strong>: from then on, only the first number may break your code.</li></ul>
<h2 id="one">What 1.0 needs</h2><p>Exact at a version that keeps its promises between updates, an app in the stores that is made with Lightspeed, and tests on real phones as well as simulators. The <a href="roadmap">Roadmap</a> shows the way there.</p>
<h2 id="exact">Lightspeed and Exact</h2><p>Exact is young and changes often. Each version of Lightspeed says which Exact it was tested with, and a newer Exact may need a newer Lightspeed. <code>bun run lightspeed version</code> shows yours.</p>
<h2 id="update">Update</h2>${code(`bun add ${tarball}`, true)}<p>Your theme goes back in by itself. To leave the reading to your agent, use the prompt to <a href="ai#update-lightspeed">update Lightspeed</a>.</p>
<h2 id="changes">What changed</h2>
${parts.join("\n")}`
}
