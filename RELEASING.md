# Releasing

For maintainers. GitHub publishes each version to npm after a maintainer approves it.

1. Change the version. Use `patch` for fixes, and `minor` for new components and features:

    ```bash
    npm version patch -w dunarc --no-git-tag-version
    ```

2. Add the version to the top of `CHANGELOG.md`. Say what changed for people who use the components.

3. Commit both and push to `main`. The [Release action](https://github.com/dunarc/ui/actions/workflows/release.yml) checks and packages the new version.

4. Wait until Check, Browser tests and Templates have passed. Then open the release run, choose **Review deployments**, select **npm** and choose **Approve and deploy**.

The action publishes the package to npm, updates the site at ui.dunarc.com, then creates the tag and the GitHub release with the notes from the changelog.

## Releasing the icon pack

The icons are their own package, `@dunarc/icons`, in `packages/icons`. Change its version the same way, and the same action publishes it before `dunarc`:

```bash
npm version minor -w @dunarc/icons --no-git-tag-version
```

When a new version of `dunarc` needs new icons, raise both versions in the same commit, and raise the `@dunarc/icons` range for `core` in `registry/registry.json`.

## Updating the site

Pushing to `main` does not change ui.dunarc.com. Cloudflare Pages builds the site from `main` only when its deploy hook is called, and only the `npm` environment holds that hook, as the secret `CLOUDFLARE_DEPLOY_HOOK`. A release calls it once npm has the new packages, so the site never shows a version people cannot install yet.

To put a fix to the site live without a release, wait until Check and Browser tests have passed on `main`, then run [Update the site](https://github.com/dunarc/ui/actions/workflows/site.yml) from the Actions tab and approve it the same way.

The hook builds the newest commit on `main`, so anything pushed after the release goes live with it.

## The Pro list

The form on the pricing page saves email addresses in a Cloudflare D1 database. `apps/docs/public/_worker.js` does the work, and `_routes.json` makes Cloudflare call it for `/api/` only. Set it up once, before the page goes live:

1. In the Cloudflare dashboard, create a D1 database called `dunarc-leads`.
2. Open its console and run `apps/docs/database/pro-list.sql`.
3. In the Pages project, open Settings, then Bindings, and add a D1 database with the variable name `LEADS`. Do this for Production.
4. Run Update the site, because a binding only starts to work with a new build.

To see the list, run `SELECT * FROM pro_list ORDER BY created_at DESC` in the console. To remove someone, run `DELETE FROM pro_list WHERE email = 'you@example.com'`.

## How npm trusts GitHub

No npm password or token is stored on GitHub. On npm, the package's trusted publisher is this repository, with the workflow `release.yml` and the environment `npm`. If one of those names changes, change it on npm too.

`@dunarc/icons` lives in the `dunarc` organisation on npm and has the same trusted publisher. npm only lets you add a trusted publisher to a package that already exists, so its first version was published by hand with `npm publish --access public` from `packages/icons`.
