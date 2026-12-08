# Security policy

If you find a security problem in DunarcUI, please tell us privately. Do not open a public issue.

## Report a problem

Open the [Security tab](https://github.com/dunarc/ui/security) of this repository and select [Report a vulnerability](https://github.com/dunarc/ui/security/advisories/new). Only the maintainers can see your report.

Please include the component or command, its version, the steps to repeat the problem and what an attacker could do with it.

We look into every report and keep you updated while we work on it. When a fix is released, we publish an advisory and credit you if you want.

## Supported versions

Security fixes go into the latest version of the [`dunarc`](https://www.npmjs.com/package/dunarc) package.

Components are copied into your project, so a fix does not reach it by itself. Run this to get it:

```bash
npx dunarc@latest update
```
