# Releasing

For maintainers. GitHub publishes each version to npm after a maintainer approves it.

1. Change the version. Use `patch` for fixes, and `minor` for new components and features:

    ```bash
    npm version patch -w dunarc --no-git-tag-version
    ```

2. Add the version to the top of `CHANGELOG.md`. Say what changed for people who use the components.

3. Commit both and push to `main`. The [Release action](https://github.com/dunarc/ui/actions/workflows/release.yml) checks and packages the new version.

4. Wait until Check, Browser tests and Templates have passed. Then open the release run, choose **Review deployments**, select **npm** and choose **Approve and deploy**.

The action publishes the package to npm, then creates the tag and the GitHub release with the notes from the changelog.

## How npm trusts GitHub

No npm password or token is stored on GitHub. On npm, the package's trusted publisher is this repository, with the workflow `release.yml` and the environment `npm`. If one of those names changes, change it on npm too.
