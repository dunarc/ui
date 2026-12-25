<?php

namespace App\Actions\Settings;

use App\Models\User;
use BaconQrCode\Writer;
use Illuminate\Http\Request;
use Laravel\Fortify\Fortify;
use BaconQrCode\Renderer\Color\Rgb;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\Fill;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use Laravel\Fortify\Contracts\TwoFactorAuthenticationProvider;

/**
 * Makes a new secret for "Replace" in Settings › Security, without touching the one in use.
 * Fortify swaps the secret at once, which would lock someone out if they stopped before scanning the new one.
 * This one waits in the session until FinishAuthenticatorReplacement checks a code from it.
 */
class StartAuthenticatorReplacement
{
    public function __construct(private TwoFactorAuthenticationProvider $provider) {}

    /**
     * @return array{svg: string, secretKey: string}
     */
    public function handle(Request $request, User $user): array
    {
        $secret = $this->provider->generateSecretKey();

        $request->session()
            ->put('two_factor.replacing', Fortify::currentEncrypter()->encrypt($secret));

        return [
            'svg'       => $this->qrCode($this->provider->qrCodeUrl(config('app.name'), $user->{Fortify::username()}, $secret)),
            'secretKey' => $secret,
        ];
    }

    /**
     * The same QR code Fortify draws for the first setup.
     */
    private function qrCode(string $url): string
    {
        $svg = (new Writer(
            new ImageRenderer(
                new RendererStyle(192, 0, null, null, Fill::uniformColor(new Rgb(255, 255, 255), new Rgb(45, 55, 72))),
                new SvgImageBackEnd
            )
        ))->writeString($url);

        return trim(substr($svg, strpos($svg, "\n") + 1));
    }
}
