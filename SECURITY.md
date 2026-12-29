# Security

Please don't open a public issue for a security problem. Use **Report a vulnerability** on the
[Security page](https://github.com/cristiancibu/lightspeed/security/advisories/new), which only the maintainers see.

Say what happens, how to repeat it, and which version you have: `bun run lightspeed version`.
Fixes go into the newest version.

What Lightspeed does on your computer: the command writes only in the app's folder you run it in. The server for coding
agents reads only its own files, changes nothing and doesn't use the network.
