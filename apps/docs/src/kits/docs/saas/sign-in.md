# Sign-in

Sign-up, sign-in and account security in the SaaS starter kit. It is built on Laravel Fortify, with pages you can change.

## What every app has

- Sign-up with an email that has to be confirmed.
- Password resets by email.
- Two-factor sign-in with an authenticator app and recovery codes.
- A list of the devices an account is signed in on, with a button to sign out one or all of them.
- Changing the email address, which waits until the new one is confirmed.
- Deleting the account.

The pages are in `resources/js/pages/auth`, and what Fortify does is in `app/Actions/Fortify` and `config/fortify.php`.

On your own computer a password needs 8 characters. With `APP_ENV=production` it needs 12, with small and capital letters, a number and a symbol, and it can't be one from a known leak. Both rules are in `app/Providers/AppServiceProvider.php`, and the sign-up form lists them as people type.

## The layout

You choose one of four layouts when you create the app:

| Layout | How it looks |
| --- | --- |
| `split` | The form on one side, artwork on the other |
| `centered` | The form alone in the middle |
| `card` | The form on a card |
| `cover` | Artwork fills the screen, with the form on a panel |

Your app has the one you picked, in `resources/js/layouts/AuthLayout.vue`.

## Google and GitHub

Create the app with `--with social` to add these two buttons. Make an OAuth app with each service, and give it your app's address with this path as the callback URL:

| Service | Callback path |
| --- | --- |
| Google | `/auth/google/callback` |
| GitHub | `/auth/github/callback` |

Then add the keys to `.env`:

```ini
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

Someone new gets an account straight away. If their email already has an account, they type its password once to connect the two, so nobody gets into an account just by having its email at Google or GitHub. An account with two-factor sign-in still asks for the code.

People can disconnect a service in Settings, under Security. If it is their only way in, they set a password first.

## Add another service

Any service that Laravel Socialite supports works the same way. Add a case for it in `app/Enums/SocialProvider.php` and its keys in `config/services.php`. Then add its button to `resources/js/components/auth/SocialButtons.vue` and its logo to `resources/js/components/auth/ProviderIcon.vue`.
