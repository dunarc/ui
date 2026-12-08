# Releasing

For maintainers. Every version on npm has a matching release on GitHub.

1. Change the version, where `patch` is for fixes and `minor` is for new components and features:

    ```bash
    npm version patch -w dunarc --no-git-tag-version
    ```

2. Run `npm run check`, then commit and push the new version to `main`.

3. Publish it to npm:

    ```bash
    npm publish -w dunarc
    ```

4. Create the release, which also adds the tag:

    ```bash
    gh release create v0.1.1 --title v0.1.1 --generate-notes
    ```

Read the notes before you share them. They should say what changed for people who use the components.
